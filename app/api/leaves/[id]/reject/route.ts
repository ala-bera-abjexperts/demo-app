import { NextRequest } from 'next/server';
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
      return validationErrorResponse('Validation failed', validation.error.issues);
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
