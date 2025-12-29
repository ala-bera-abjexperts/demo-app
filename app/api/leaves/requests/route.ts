import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
} from '@/lib/api-response';

// GET /api/leaves/requests - Get leave requests
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const userId = searchParams.get('userId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let query = supabase
      .from('leave_requests')
      .select(`
        *,
        user:users!leave_requests_user_id_fkey (
          id,
          name,
          employee_id,
          department
        )
      `)
      .order('created_at', { ascending: false });

    // Regular employees can only see their own leave requests
    if (session.user.role === 'EMPLOYEE') {
      query = query.eq('user_id', session.user.id);
    } else if (userId) {
      // Admin/HR can filter by userId
      query = query.eq('user_id', userId);
    }

    if (status) {
      query = query.eq('status', status);
    }

    if (startDate && endDate) {
      query = query
        .gte('start_date', new Date(startDate).toISOString())
        .lte('start_date', new Date(endDate).toISOString());
    }

    const { data: requests, error: fetchError } = await query;

    if (fetchError) {
      console.error('Error fetching leave requests:', fetchError);
      return errorResponse('Failed to fetch leave requests', 'FETCH_ERROR', 500);
    }

    return successResponse({ requests: requests || [] });
  } catch (error) {
    console.error('Error fetching leave requests:', error);
    return errorResponse('Failed to fetch leave requests', 'FETCH_ERROR', 500);
  }
}
