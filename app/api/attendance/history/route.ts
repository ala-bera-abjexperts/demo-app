import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
} from '@/lib/api-response';

// GET /api/attendance/history - Get attendance history
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const userId = searchParams.get('userId') || session.user.id;
    const status = searchParams.get('status');

    // Users can only view their own attendance unless they're Admin/HR
    if (
      userId !== session.user.id &&
      session.user.role !== 'ADMIN' &&
      session.user.role !== 'HR'
    ) {
      return forbiddenResponse();
    }

    let query = supabase
      .from('attendance')
      .select('id, check_in, check_out, work_hours, status, date, notes')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (startDate && endDate) {
      query = query
        .gte('date', new Date(startDate).toISOString())
        .lte('date', new Date(endDate).toISOString());
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data: attendance, error: attendanceError } = await query;

    if (attendanceError) {
      console.error('Error fetching attendance history:', attendanceError);
      return errorResponse('Failed to fetch attendance history', 'FETCH_ERROR', 500);
    }

    // Calculate summary
    const summary = {
      totalDays: (attendance || []).length,
      present: (attendance || []).filter((a) => a.status === 'PRESENT').length,
      absent: (attendance || []).filter((a) => a.status === 'ABSENT').length,
      late: (attendance || []).filter((a) => a.status === 'LATE').length,
      onLeave: (attendance || []).filter((a) => a.status === 'ON_LEAVE').length,
      halfDay: (attendance || []).filter((a) => a.status === 'HALF_DAY').length,
      avgWorkHours:
        (attendance || []).reduce((sum, a) => sum + (a.work_hours || 0), 0) /
          ((attendance || []).filter((a) => a.work_hours).length || 1),
    };

    return successResponse({
      attendance,
      summary,
    });
  } catch (error) {
    console.error('Error fetching attendance history:', error);
    return errorResponse('Failed to fetch attendance history', 'FETCH_ERROR', 500);
  }
}
