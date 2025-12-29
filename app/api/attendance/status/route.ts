import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
} from '@/lib/api-response';
import { startOfDay, endOfDay } from 'date-fns';

// GET /api/attendance/status - Get real-time attendance status
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin and HR can view all attendance status
    if (session.user.role !== 'ADMIN' && session.user.role !== 'HR') {
      return forbiddenResponse('Only Admin and HR can view all attendance status');
    }

    const today = new Date();
    const startDate = startOfDay(today);
    const endDate = endOfDay(today);

    // Get all active employees
    const { count: totalEmployees, error: countError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'ACTIVE');

    if (countError) {
      console.error('Error counting employees:', countError);
      return errorResponse('Failed to count employees', 'COUNT_ERROR', 500);
    }

    // Get today's attendance with user information
    const { data: todayAttendance, error: attendanceError } = await supabase
      .from('attendance')
      .select(`
        *,
        user:users!attendance_user_id_fkey (
          id,
          name,
          employee_id,
          department
        )
      `)
      .gte('date', startDate.toISOString())
      .lte('date', endDate.toISOString())
      .order('check_in', { ascending: false });

    if (attendanceError) {
      console.error('Error fetching attendance:', attendanceError);
      return errorResponse('Failed to fetch attendance', 'FETCH_ERROR', 500);
    }

    const present = (todayAttendance || []).filter(
      (a) => a.status === 'PRESENT' || a.status === 'LATE'
    ).length;
    const onLeave = (todayAttendance || []).filter((a) => a.status === 'ON_LEAVE').length;
    const late = (todayAttendance || []).filter((a) => a.status === 'LATE').length;
    const absent = (totalEmployees || 0) - (todayAttendance || []).length;

    return successResponse({
      total: totalEmployees || 0,
      present,
      absent,
      onLeave,
      late,
      employees: (todayAttendance || []).map((a: any) => ({
        id: a.user.id,
        name: a.user.name,
        employeeId: a.user.employee_id,
        department: a.user.department,
        status: a.status,
        checkIn: a.check_in,
        checkOut: a.check_out,
        workHours: a.work_hours,
      })),
    });
  } catch (error) {
    console.error('Error fetching attendance status:', error);
    return errorResponse('Failed to fetch attendance status', 'FETCH_ERROR', 500);
  }
}
