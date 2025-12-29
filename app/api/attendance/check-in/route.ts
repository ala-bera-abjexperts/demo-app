import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from '@/lib/api-response';
import { startOfDay, endOfDay } from 'date-fns';

// POST /api/attendance/check-in - Employee check-in
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    const today = new Date();
    const startDate = startOfDay(today);
    const endDate = endOfDay(today);

    // Check if already checked in today
    const { data: existingAttendance, error: checkError } = await supabase
      .from('attendance')
      .select('*')
      .eq('user_id', session.user.id)
      .gte('date', startDate.toISOString())
      .lte('date', endDate.toISOString())
      .limit(1)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking attendance:', checkError);
      return errorResponse('Failed to check attendance', 'CHECK_ERROR', 500);
    }

    if (existingAttendance) {
      return errorResponse('Already checked in today', 'ALREADY_CHECKED_IN', 400);
    }

    // Get company settings to check late threshold
    const { data: settings, error: settingsError } = await supabase
      .from('company_settings')
      .select('*')
      .eq('id', 'default')
      .single();

    if (settingsError && settingsError.code !== 'PGRST116') {
      console.error('Error fetching settings:', settingsError);
    }

    const checkInTime = new Date();
    let status: 'PRESENT' | 'LATE' = 'PRESENT';

    if (settings) {
      const [hours, minutes] = settings.check_in_time.split(':');
      const expectedCheckIn = new Date(today);
      expectedCheckIn.setHours(parseInt(hours), parseInt(minutes), 0);

      const lateBy = (checkInTime.getTime() - expectedCheckIn.getTime()) / (1000 * 60);

      if (lateBy > settings.late_threshold) {
        status = 'LATE';
      }
    }

    // Create attendance record
    const { data: attendance, error: createError } = await supabase
      .from('attendance')
      .insert({
        user_id: session.user.id,
        check_in: checkInTime.toISOString(),
        status,
        date: today.toISOString(),
      })
      .select('id, check_in, status, date')
      .single();

    if (createError) {
      console.error('Error creating attendance:', createError);
      return errorResponse('Failed to create attendance record', 'CREATE_ERROR', 500);
    }

    return successResponse({
      ...attendance,
      message: status === 'LATE' ? 'Checked in late' : 'Checked in successfully',
    }, 201);
  } catch (error) {
    console.error('Error checking in:', error);
    return errorResponse('Failed to check in', 'CHECKIN_ERROR', 500);
  }
}
