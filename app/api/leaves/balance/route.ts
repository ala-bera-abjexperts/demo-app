import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
} from '@/lib/api-response';

// GET /api/leaves/balance - Get leave balance
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || session.user.id;

    // Users can only view their own balance unless they're Admin/HR
    if (
      userId !== session.user.id &&
      session.user.role !== 'ADMIN' &&
      session.user.role !== 'HR'
    ) {
      return unauthorizedResponse();
    }

    const currentYear = new Date().getFullYear();

    const { data: leaveBalance, error: balanceError } = await supabase
      .from('leave_balances')
      .select('*')
      .eq('user_id', userId)
      .eq('year', currentYear)
      .single();

    if (balanceError || !leaveBalance) {
      console.error('Error fetching leave balance:', balanceError);
      return notFoundResponse('Leave balance not found');
    }

    // Get pending leaves
    const { data: pendingLeaves, error: pendingError } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'PENDING');

    if (pendingError) {
      console.error('Error fetching pending leaves:', pendingError);
      return errorResponse('Failed to fetch pending leaves', 'FETCH_ERROR', 500);
    }

    const pendingPaid = (pendingLeaves || [])
      .filter((l) => l.leave_type === 'PAID')
      .reduce((sum, l) => sum + l.total_days, 0);
    const pendingSick = (pendingLeaves || [])
      .filter((l) => l.leave_type === 'SICK')
      .reduce((sum, l) => sum + l.total_days, 0);
    const pendingCasual = (pendingLeaves || [])
      .filter((l) => l.leave_type === 'CASUAL')
      .reduce((sum, l) => sum + l.total_days, 0);

    return successResponse({
      year: currentYear,
      paidLeaves: {
        allocated: leaveBalance.paid_leaves,
        used: leaveBalance.used_paid_leaves,
        pending: pendingPaid,
        available: leaveBalance.paid_leaves - leaveBalance.used_paid_leaves - pendingPaid,
      },
      sickLeaves: {
        allocated: leaveBalance.sick_leaves,
        used: leaveBalance.used_sick_leaves,
        pending: pendingSick,
        available: leaveBalance.sick_leaves - leaveBalance.used_sick_leaves - pendingSick,
      },
      casualLeaves: {
        allocated: leaveBalance.casual_leaves,
        used: leaveBalance.used_casual_leaves,
        pending: pendingCasual,
        available: leaveBalance.casual_leaves - leaveBalance.used_casual_leaves - pendingCasual,
      },
    });
  } catch (error) {
    console.error('Error fetching leave balance:', error);
    return errorResponse('Failed to fetch leave balance', 'FETCH_ERROR', 500);
  }
}
