import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  validationErrorResponse,
} from '@/lib/api-response';
import { createLeaveRequestSchema } from '@/lib/validations';
import { calculateLeaveDaysWithSandwich } from '@/lib/sandwich-leave';

// POST /api/leaves/request - Submit leave request
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const validation = createLeaveRequestSchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse('Validation failed', validation.error.issues);
    }

    const { leaveType, startDate, endDate, reason } = validation.data;

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Validate dates
    if (start > end) {
      return errorResponse('Start date cannot be after end date', 'INVALID_DATES', 400);
    }

    // Check for past dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (start < today) {
      return errorResponse('Cannot apply for leave in the past', 'PAST_DATE', 400);
    }

    // Calculate leave days with sandwich logic
    const calculation = await calculateLeaveDaysWithSandwich(
      start,
      end,
      leaveType,
      session.user.id
    );

    if (!calculation.isValid) {
      return errorResponse(
        calculation.errorMessage || 'Invalid leave calculation',
        'CALCULATION_ERROR',
        400
      );
    }

    // Get leave balance
    const currentYear = new Date().getFullYear();
    const { data: leaveBalance, error: balanceError } = await supabase
      .from('leave_balances')
      .select('*')
      .eq('user_id', session.user.id)
      .eq('year', currentYear)
      .single();

    if (balanceError || !leaveBalance) {
      console.error('Error fetching leave balance:', balanceError);
      return errorResponse('Leave balance not found', 'NO_BALANCE', 404);
    }

    // Check available balance
    const leaveTypeKey = `${leaveType.toLowerCase()}_leaves`;
    const usedKey = `used_${leaveType.toLowerCase()}_leaves`;

    const allocated = leaveBalance[leaveTypeKey] as number;
    const used = leaveBalance[usedKey] as number;

    // Get pending leaves
    const { data: pendingLeaves, error: pendingError } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('user_id', session.user.id)
      .eq('leave_type', leaveType)
      .eq('status', 'PENDING');

    if (pendingError) {
      console.error('Error fetching pending leaves:', pendingError);
      return errorResponse('Failed to fetch pending leaves', 'FETCH_ERROR', 500);
    }

    const pendingDays = (pendingLeaves || []).reduce((sum, leave) => sum + leave.total_days, 0);

    const available = allocated - used - pendingDays;

    if (calculation.totalDays > available) {
      return errorResponse(
        `Insufficient ${leaveType.toLowerCase()} leave balance. Available: ${available}, Requested: ${calculation.totalDays}`,
        'INSUFFICIENT_BALANCE',
        400
      );
    }

    // Check for overlapping leaves
    const { data: overlappingLeaves, error: overlapError } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('user_id', session.user.id)
      .in('status', ['PENDING', 'APPROVED'])
      .lte('start_date', end.toISOString())
      .gte('end_date', start.toISOString());

    if (overlapError) {
      console.error('Error checking overlapping leaves:', overlapError);
      return errorResponse('Failed to check overlapping leaves', 'CHECK_ERROR', 500);
    }

    if (overlappingLeaves && overlappingLeaves.length > 0) {
      return errorResponse(
        'Leave request overlaps with existing leave',
        'OVERLAPPING_LEAVE',
        409
      );
    }

    // Create leave request
    const { data: leaveRequest, error: createError } = await supabase
      .from('leave_requests')
      .insert({
        user_id: session.user.id,
        leave_type: leaveType,
        start_date: start.toISOString(),
        end_date: end.toISOString(),
        total_days: calculation.totalDays,
        actual_leave_days: calculation.actualLeaveDays,
        sandwich_days: calculation.sandwichDays,
        reason,
        status: 'PENDING',
      })
      .select('id, leave_type, start_date, end_date, total_days, actual_leave_days, sandwich_days, reason, status, created_at')
      .single();

    if (createError) {
      console.error('Error creating leave request:', createError);
      return errorResponse('Failed to create leave request', 'CREATE_ERROR', 500);
    }

    return successResponse(
      {
        ...leaveRequest,
        message: calculation.sandwichDays > 0
          ? `Leave request submitted successfully. ${calculation.actualLeaveDays} leave days + ${calculation.sandwichDays} sandwich days = ${calculation.totalDays} total days`
          : `Leave request submitted successfully for ${calculation.totalDays} days`,
      },
      201
    );
  } catch (error) {
    console.error('Error creating leave request:', error);
    return errorResponse('Failed to create leave request', 'CREATE_ERROR', 500);
  }
}
