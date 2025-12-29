import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from '@/lib/api-response';
import { startOfDay, endOfDay, eachDayOfInterval } from 'date-fns';

// PUT /api/leaves/[id]/approve - Approve leave request
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin and HR can approve leaves
    if (session.user.role !== 'ADMIN' && session.user.role !== 'HR') {
      return forbiddenResponse('Only Admin and HR can approve leave requests');
    }

    const { id } = await params;

    const { data: leaveRequest, error: fetchError } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !leaveRequest) {
      console.error('Error fetching leave request:', fetchError);
      return notFoundResponse('Leave request not found');
    }

    if (leaveRequest.status !== 'PENDING') {
      return errorResponse('Leave request already processed', 'ALREADY_PROCESSED', 400);
    }

    // Update leave request
    const { error: updateRequestError } = await supabase
      .from('leave_requests')
      .update({
        status: 'APPROVED',
        approved_by: session.user.id,
        approved_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (updateRequestError) {
      console.error('Error approving leave request:', updateRequestError);
      return errorResponse('Failed to approve leave request', 'APPROVE_ERROR', 500);
    }

    // Update leave balance
    const currentYear = new Date().getFullYear();
    const leaveType = leaveRequest.leave_type;
    const usedKey = `used_${leaveType.toLowerCase()}_leaves`;

    // First get current balance
    const { data: currentBalance, error: balanceError } = await supabase
      .from('leave_balances')
      .select(usedKey)
      .eq('user_id', leaveRequest.user_id)
      .eq('year', currentYear)
      .single();

    if (balanceError) {
      console.error('Error fetching leave balance:', balanceError);
      return errorResponse('Failed to update leave balance', 'BALANCE_ERROR', 500);
    }

    // Update with incremented value
    const { error: updateBalanceError } = await supabase
      .from('leave_balances')
      .update({
        [usedKey]: (currentBalance[usedKey as keyof typeof currentBalance] || 0) + leaveRequest.total_days,
      })
      .eq('user_id', leaveRequest.user_id)
      .eq('year', currentYear);

    if (updateBalanceError) {
      console.error('Error updating leave balance:', updateBalanceError);
      return errorResponse('Failed to update leave balance', 'BALANCE_ERROR', 500);
    }

    // Mark attendance as ON_LEAVE for all days in the range
    const days = eachDayOfInterval({
      start: new Date(leaveRequest.start_date),
      end: new Date(leaveRequest.end_date),
    });

    for (const day of days) {
      const start = startOfDay(day);
      const end = endOfDay(day);

      // Check if attendance already exists
      const { data: existing, error: existingError } = await supabase
        .from('attendance')
        .select('*')
        .eq('user_id', leaveRequest.user_id)
        .gte('date', start.toISOString())
        .lte('date', end.toISOString())
        .limit(1)
        .single();

      if (existingError && existingError.code !== 'PGRST116') {
        console.error('Error checking existing attendance:', existingError);
      }

      if (!existing) {
        const { error: createAttendanceError } = await supabase
          .from('attendance')
          .insert({
            user_id: leaveRequest.user_id,
            check_in: start.toISOString(),
            status: 'ON_LEAVE',
            date: day.toISOString(),
            notes: `On ${leaveType} leave`,
          });

        if (createAttendanceError) {
          console.error('Error creating attendance record:', createAttendanceError);
        }
      }
    }

    return successResponse({
      message: 'Leave request approved successfully',
    });
  } catch (error) {
    console.error('Error approving leave:', error);
    return errorResponse('Failed to approve leave request', 'APPROVE_ERROR', 500);
  }
}
