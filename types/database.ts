// Database types based on Supabase schema

export type UserRole = 'ADMIN' | 'HR' | 'EMPLOYEE';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type LeaveType = 'PAID_LEAVE' | 'SICK_LEAVE' | 'CASUAL_LEAVE' | 'UNPAID_LEAVE';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type HolidayType = 'MANDATORY' | 'OPTIONAL';

export interface User {
  id: string;
  employee_id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  department_id: string | null;
  designation_id: string | null;
  date_of_joining: string;
  date_of_birth: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  profile_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Designation {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeaveBalance {
  id: string;
  user_id: string;
  year: number;
  paid_leaves_allocated: number;
  paid_leaves_used: number;
  sick_leaves_allocated: number;
  sick_leaves_used: number;
  casual_leaves_allocated: number;
  casual_leaves_used: number;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: string;
  user_id: string;
  date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  work_hours: number | null;
  is_late: boolean;
  is_present: boolean;
  location_lat: number | null;
  location_lng: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeaveRequest {
  id: string;
  user_id: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  total_days: number;
  reason: string;
  status: LeaveStatus;
  approved_by: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  is_sandwich_leave: boolean;
  sandwich_days: number;
  created_at: string;
  updated_at: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  type: HolidayType;
  description: string | null;
  year: number;
  created_at: string;
  updated_at: string;
}

export interface CompanySetting {
  id: string;
  setting_key: string;
  setting_value: any; // JSONB type
  description: string | null;
  created_at: string;
  updated_at: string;
}
