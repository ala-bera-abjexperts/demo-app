import type { User, Attendance, LeaveRequest, LeaveBalance, Holiday, CompanySetting } from './database';

export type { User, Attendance, LeaveRequest, LeaveBalance, Holiday, CompanySetting };

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface UserWithRelations extends User {
  attendances?: Attendance[];
  leaveRequests?: LeaveRequest[];
  leaveBalance?: LeaveBalance | null;
}

export interface LeaveRequestWithUser extends LeaveRequest {
  user: {
    id: string;
    name: string;
    employeeId: string;
    department: string | null;
  };
}

export interface AttendanceWithUser extends Attendance {
  user: {
    id: string;
    name: string;
    employeeId: string;
  };
}

export interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  onLeaveToday: number;
  absentToday: number;
  lateToday: number;
  avgWorkHours?: number;
}

export interface LeaveBalanceInfo {
  year: number;
  paidLeaves: {
    allocated: number;
    used: number;
    pending: number;
    available: number;
  };
  sickLeaves: {
    allocated: number;
    used: number;
    pending: number;
    available: number;
  };
  casualLeaves: {
    allocated: number;
    used: number;
    pending: number;
    available: number;
  };
}

export interface AttendanceStats {
  totalDays: number;
  present: number;
  absent: number;
  late: number;
  onLeave: number;
  halfDay: number;
  avgWorkHours: number;
  attendancePercentage: number;
}

export interface MonthlyAttendance {
  date: Date;
  checkIn?: Date;
  checkOut?: Date;
  status: string;
  workHours?: number;
  isWeekend: boolean;
  isHoliday: boolean;
}
