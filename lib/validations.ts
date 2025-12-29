import { z } from 'zod';

// Authentication
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Employee Management
export const createEmployeeSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  employeeId: z.string().min(3, 'Employee ID must be at least 3 characters'),
  department: z.string().optional(),
  designation: z.string().optional(),
  joiningDate: z.string().datetime(),
  role: z.enum(['ADMIN', 'HR', 'EMPLOYEE']),
});

export const updateEmployeeSchema = z.object({
  name: z.string().min(2).optional(),
  department: z.string().optional(),
  designation: z.string().optional(),
  isActive: z.boolean().optional(),
});

// Leave Management
export const createLeaveRequestSchema = z.object({
  leaveType: z.enum(['PAID_LEAVE', 'SICK_LEAVE', 'CASUAL_LEAVE']),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  reason: z.string().min(10, 'Reason must be at least 10 characters'),
});

export const approveLeaveSchema = z.object({
  notes: z.string().optional(),
});

export const rejectLeaveSchema = z.object({
  reason: z.string().min(10, 'Rejection reason must be at least 10 characters'),
});

// Attendance
export const checkInSchema = z.object({
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  notes: z.string().optional(),
});

export const checkOutSchema = z.object({
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  notes: z.string().optional(),
});

// Holiday Management
export const createHolidaySchema = z.object({
  name: z.string().min(3, 'Holiday name must be at least 3 characters'),
  date: z.string().datetime(),
  isOptional: z.boolean().default(false),
  description: z.string().optional(),
});

export const updateHolidaySchema = z.object({
  name: z.string().min(3).optional(),
  date: z.string().datetime().optional(),
  isOptional: z.boolean().optional(),
  description: z.string().optional(),
});

// Company Settings
export const updateSettingsSchema = z.object({
  workingHoursPerDay: z.number().min(1).max(24).optional(),
  weeklyOffDays: z.array(z.string()).optional(),
  lateThresholdMinutes: z.number().min(0).optional(),
  enableSandwichLeaves: z.boolean().optional(),
  sandwichPaidLeaves: z.boolean().optional(),
  sandwichSickLeaves: z.boolean().optional(),
  sandwichCasualLeaves: z.boolean().optional(),
});
