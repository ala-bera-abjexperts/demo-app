const fs = require('fs');
const path = require('path');

// Fix app/api/holidays/[id]/route.ts
const holidaysContent = `import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  validationErrorResponse,
} from '@/lib/api-response';
import { updateHolidaySchema } from '@/lib/validations';

// PUT /api/holidays/[id] - Update holiday
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin and HR can update holidays
    if (session.user.role !== 'ADMIN' && session.user.role !== 'HR') {
      return forbiddenResponse('Only Admin and HR can update holidays');
    }

    const { id } = await params;

    const body = await request.json();
    const validation = updateHolidaySchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse('Validation failed', validation.error.errors);
    }

    const updateData: any = {};

    if (validation.data.name) updateData.name = validation.data.name;
    if (validation.data.date) updateData.date = new Date(validation.data.date).toISOString();
    if (validation.data.description !== undefined) updateData.description = validation.data.description;
    if (validation.data.isOptional !== undefined) updateData.is_optional = validation.data.isOptional;

    const { data: holiday, error: updateError } = await supabase
      .from('holidays')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating holiday:', updateError);
      return errorResponse('Failed to update holiday', 'UPDATE_ERROR', 500);
    }

    return successResponse(holiday);
  } catch (error) {
    console.error('Error updating holiday:', error);
    return errorResponse('Failed to update holiday', 'UPDATE_ERROR', 500);
  }
}

// DELETE /api/holidays/[id] - Delete holiday
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin can delete holidays
    if (session.user.role !== 'ADMIN') {
      return forbiddenResponse('Only Admin can delete holidays');
    }

    const { id } = await params;

    const { error: deleteError } = await supabase
      .from('holidays')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Error deleting holiday:', deleteError);
      return errorResponse('Failed to delete holiday', 'DELETE_ERROR', 500);
    }

    return successResponse({ message: 'Holiday deleted successfully' });
  } catch (error) {
    console.error('Error deleting holiday:', error);
    return errorResponse('Failed to delete holiday', 'DELETE_ERROR', 500);
  }
}
`;

// Fix app/api/leaves/[id]/approve/route.ts
const approveContent = `import { NextRequest } from 'next/server';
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
    const usedKey = \`used_\${leaveType.toLowerCase()}_leaves\`;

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
        [usedKey]: (currentBalance[usedKey] || 0) + leaveRequest.total_days,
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
            notes: \`On \${leaveType} leave\`,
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
`;

// Fix app/api/leaves/[id]/reject/route.ts
const rejectContent = `import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  validationErrorResponse,
} from '@/lib/api-response';
import { rejectLeaveSchema } from '@/lib/validations';

// PUT /api/leaves/[id]/reject - Reject leave request
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin and HR can reject leaves
    if (session.user.role !== 'ADMIN' && session.user.role !== 'HR') {
      return forbiddenResponse('Only Admin and HR can reject leave requests');
    }

    const { id } = await params;

    const body = await request.json();
    const validation = rejectLeaveSchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse('Validation failed', validation.error.errors);
    }

    const { reason } = validation.data;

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

    const { error: updateError } = await supabase
      .from('leave_requests')
      .update({
        status: 'REJECTED',
        approved_by: session.user.id,
        approved_at: new Date().toISOString(),
        rejected_reason: reason,
      })
      .eq('id', id);

    if (updateError) {
      console.error('Error rejecting leave request:', updateError);
      return errorResponse('Failed to reject leave request', 'REJECT_ERROR', 500);
    }

    return successResponse({
      message: 'Leave request rejected successfully',
    });
  } catch (error) {
    console.error('Error rejecting leave:', error);
    return errorResponse('Failed to reject leave request', 'REJECT_ERROR', 500);
  }
}
`;

// Write the files
fs.writeFileSync(
  path.join(__dirname, 'app/api/holidays/[id]/route.ts'),
  holidaysContent
);
console.log('✅ Fixed app/api/holidays/[id]/route.ts');

fs.writeFileSync(
  path.join(__dirname, 'app/api/leaves/[id]/approve/route.ts'),
  approveContent
);
console.log('✅ Fixed app/api/leaves/[id]/approve/route.ts');

fs.writeFileSync(
  path.join(__dirname, 'app/api/leaves/[id]/reject/route.ts'),
  rejectContent
);
console.log('✅ Fixed app/api/leaves/[id]/reject/route.ts');

console.log('\n✨ All route files have been fixed for Next.js 16 async params!');
