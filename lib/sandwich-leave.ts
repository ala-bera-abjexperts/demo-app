import { supabase } from './supabase';
import type { LeaveType, CompanySetting } from '@/types/database';

export interface SandwichDayInfo {
  date: Date;
  isSandwich: boolean;
  reason: 'holiday' | 'weekend' | 'leave' | null;
  holidayName?: string;
}

export interface SandwichAnalysis {
  totalDays: number;
  actualLeaveDays: number;
  sandwichDays: number;
  sandwichDates: Date[];
  breakdown: SandwichDayInfo[];
}

export interface LeaveCalculation {
  totalDays: number;
  actualLeaveDays: number;
  sandwichDays: number;
  isValid: boolean;
  errorMessage?: string;
}

/**
 * Check if a date is a weekend based on company settings
 */
function isDateWeekend(date: Date, weeklyOffDays: string[]): boolean {
  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
  return weeklyOffDays.includes(dayName);
}

/**
 * Check if a date is a holiday
 */
function isDateHoliday(
  date: Date,
  holidays: { date: Date | string; name: string }[]
): { isHoliday: boolean; holidayName?: string } {
  const dateStr = date.toISOString().split('T')[0];

  for (const holiday of holidays) {
    const holidayDateStr = new Date(holiday.date).toISOString().split('T')[0];
    if (dateStr === holidayDateStr) {
      return { isHoliday: true, holidayName: holiday.name };
    }
  }

  return { isHoliday: false };
}

/**
 * Identify sandwich days in a leave request
 * A sandwich day is a holiday or weekend that falls between leave days
 */
export async function identifySandwichDays(
  startDate: Date,
  endDate: Date,
  weeklyOffDays: string[],
  holidays: { date: Date | string; name: string }[],
  leaveType: LeaveType,
  settings: {
    enableSandwichLeaves?: boolean;
    sandwichPaidLeaves?: boolean;
    sandwichSickLeaves?: boolean;
    sandwichCasualLeaves?: boolean;
  }
): Promise<SandwichAnalysis> {
  // Check if sandwich leaves are enabled for this leave type
  const isSandwichEnabled =
    settings.enableSandwichLeaves &&
    ((leaveType === 'PAID_LEAVE' && settings.sandwichPaidLeaves) ||
     (leaveType === 'SICK_LEAVE' && settings.sandwichSickLeaves) ||
     (leaveType === 'CASUAL_LEAVE' && settings.sandwichCasualLeaves));

  const breakdown: SandwichDayInfo[] = [];
  const sandwichDates: Date[] = [];
  let actualLeaveDays = 0;
  let sandwichDays = 0;

  const current = new Date(startDate);
  const end = new Date(endDate);

  // Build day-by-day breakdown
  while (current <= end) {
    const dateStr = current.toISOString().split('T')[0];
    const currentDate = new Date(dateStr); // Normalize to avoid time issues

    const isWeekend = isDateWeekend(currentDate, weeklyOffDays);
    const holidayCheck = isDateHoliday(currentDate, holidays);

    if (isWeekend) {
      // Weekends are not counted as leave days
      breakdown.push({
        date: new Date(currentDate),
        isSandwich: false,
        reason: 'weekend',
      });
    } else if (holidayCheck.isHoliday) {
      // Holidays can be sandwich days if enabled and surrounded by leave
      if (isSandwichEnabled) {
        // This is a potential sandwich day (holiday between leave days)
        sandwichDates.push(new Date(currentDate));
        sandwichDays++;
        breakdown.push({
          date: new Date(currentDate),
          isSandwich: true,
          reason: 'holiday',
          holidayName: holidayCheck.holidayName,
        });
      } else {
        // Sandwich not enabled, treat as regular holiday (not counted)
        breakdown.push({
          date: new Date(currentDate),
          isSandwich: false,
          reason: 'holiday',
          holidayName: holidayCheck.holidayName,
        });
      }
    } else {
      // Regular working day - counts as actual leave
      actualLeaveDays++;
      breakdown.push({
        date: new Date(currentDate),
        isSandwich: false,
        reason: 'leave',
      });
    }

    current.setDate(current.getDate() + 1);
  }

  const totalDays = actualLeaveDays + sandwichDays;

  return {
    totalDays,
    actualLeaveDays,
    sandwichDays,
    sandwichDates,
    breakdown,
  };
}

/**
 * Calculate leave days with sandwich logic
 * This is the main function to be used in API routes
 */
export async function calculateLeaveDaysWithSandwich(
  startDate: Date,
  endDate: Date,
  leaveType: LeaveType,
  userId?: string
): Promise<LeaveCalculation> {
  try {
    // Validate dates
    if (startDate > endDate) {
      return {
        totalDays: 0,
        actualLeaveDays: 0,
        sandwichDays: 0,
        isValid: false,
        errorMessage: 'Start date cannot be after end date',
      };
    }

    // Fetch company settings
    const { data: settings, error: settingsError } = await supabase
      .from('company_settings')
      .select('*')
      .eq('setting_key', 'sandwich_leave_config')
      .single();

    if (settingsError || !settings) {
      return {
        totalDays: 0,
        actualLeaveDays: 0,
        sandwichDays: 0,
        isValid: false,
        errorMessage: 'Company settings not found',
      };
    }

    // Extract settings from JSONB field
    const settingsConfig = settings.setting_value as {
      enableSandwichLeaves?: boolean;
      sandwichPaidLeaves?: boolean;
      sandwichSickLeaves?: boolean;
      sandwichCasualLeaves?: boolean;
      weeklyOffDays?: string[];
    };

    // Fetch holidays in the date range
    const { data: holidays, error: holidaysError } = await supabase
      .from('holidays')
      .select('date, name')
      .gte('date', startDate.toISOString())
      .lte('date', endDate.toISOString());

    if (holidaysError) {
      console.error('Error fetching holidays:', holidaysError);
      return {
        totalDays: 0,
        actualLeaveDays: 0,
        sandwichDays: 0,
        isValid: false,
        errorMessage: 'Failed to fetch holidays',
      };
    }

    // Calculate sandwich days
    const analysis = await identifySandwichDays(
      startDate,
      endDate,
      settingsConfig.weeklyOffDays || ['Saturday', 'Sunday'],
      holidays || [],
      leaveType,
      settingsConfig
    );

    return {
      totalDays: analysis.totalDays,
      actualLeaveDays: analysis.actualLeaveDays,
      sandwichDays: analysis.sandwichDays,
      isValid: true,
    };
  } catch (error) {
    console.error('Error calculating leave days with sandwich:', error);
    return {
      totalDays: 0,
      actualLeaveDays: 0,
      sandwichDays: 0,
      isValid: false,
      errorMessage: 'Failed to calculate leave days',
    };
  }
}

/**
 * Get detailed sandwich analysis for display purposes
 * Useful for showing breakdown to users before submission
 */
export async function getSandwichAnalysis(
  startDate: Date,
  endDate: Date,
  leaveType: LeaveType
): Promise<SandwichAnalysis | null> {
  try {
    const { data: settings, error: settingsError } = await supabase
      .from('company_settings')
      .select('*')
      .eq('setting_key', 'sandwich_leave_config')
      .single();

    if (settingsError || !settings) {
      return null;
    }

    // Extract settings from JSONB field
    const settingsConfig = settings.setting_value as {
      enableSandwichLeaves?: boolean;
      sandwichPaidLeaves?: boolean;
      sandwichSickLeaves?: boolean;
      sandwichCasualLeaves?: boolean;
      weeklyOffDays?: string[];
    };

    const { data: holidays, error: holidaysError } = await supabase
      .from('holidays')
      .select('date, name')
      .gte('date', startDate.toISOString())
      .lte('date', endDate.toISOString());

    if (holidaysError) {
      console.error('Error fetching holidays:', holidaysError);
      return null;
    }

    return await identifySandwichDays(
      startDate,
      endDate,
      settingsConfig.weeklyOffDays || ['Saturday', 'Sunday'],
      holidays || [],
      leaveType,
      settingsConfig
    );
  } catch (error) {
    console.error('Error getting sandwich analysis:', error);
    return null;
  }
}
