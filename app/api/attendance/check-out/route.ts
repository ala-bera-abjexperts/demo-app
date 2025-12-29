import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from '@/lib/api-response';
import { calculateWorkHours } from '@/lib/utils';
import { startOfDay, endOfDay } from 'date-fns';

// PUT /api/attendance/check-out - Employee check-out
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    const today = new Date();
    const startDate = startOfDay(today);
    const endDate = endOfDay(today);

    // Find today's attendance record
    const { data: attendance, error: findError } = await supabase
      .from('attendance')
      .select('*')
      .eq('user_id', session.user.id)
      .gte('date', startDate.toISOString())
      .lte('date', endDate.toISOString())
      .limit(1)
      .single();

    if (findError || !attendance) {
      return errorResponse('No check-in found for today', 'NO_CHECKIN', 400);
    }

    if (attendance.check_out) {
      return errorResponse('Already checked out today', 'ALREADY_CHECKED_OUT', 400);
    }

    const checkOutTime = new Date();
    const workHours = calculateWorkHours(new Date(attendance.check_in), checkOutTime);

    // Get company settings to check full day threshold
    const { data: settings, error: settingsError } = await supabase
      .from('company_settings')
      .select('*')
      .eq('id', 'default')
      .single();

    if (settingsError && settingsError.code !== 'PGRST116') {
      console.error('Error fetching settings:', settingsError);
    }

    let finalStatus = attendance.status;

    if (settings && workHours < settings.working_hours_per_day / 2) {
      finalStatus = 'HALF_DAY';
    }

    // Update attendance record
    const { data: updatedAttendance, error: updateError } = await supabase
      .from('attendance')
      .update({
        check_out: checkOutTime.toISOString(),
        work_hours: workHours,
        status: finalStatus,
      })
      .eq('id', attendance.id)
      .select('id, check_in, check_out, work_hours, status, date')
      .single();

    if (updateError) {
      console.error('Error updating attendance:', updateError);
      return errorResponse('Failed to check out', 'UPDATE_ERROR', 500);
    }

    return successResponse({
      ...updatedAttendance,
      message: 'Checked out successfully',
    });
  } catch (error) {
    console.error('Error checking out:', error);
    return errorResponse('Failed to check out', 'CHECKOUT_ERROR', 500);
  }
}
