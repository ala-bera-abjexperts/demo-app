/**
 * API Client - Centralized API functions for HRMS
 */

// Attendance APIs
export async function checkIn(location?: { latitude: number; longitude: number }) {
  const res = await fetch('/api/attendance/check-in', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ location }),
  });
  return res.json();
}

export async function checkOut() {
  const res = await fetch('/api/attendance/check-out', {
    method: 'PUT',
  });
  return res.json();
}

export async function getAttendanceHistory(params?: {
  startDate?: string;
  endDate?: string;
  userId?: string;
  status?: string;
  limit?: number;
}) {
  const query = new URLSearchParams(params as any);
  const res = await fetch(`/api/attendance/history?${query}`);
  return res.json();
}

export async function getAttendanceStatus() {
  const res = await fetch('/api/attendance/status');
  return res.json();
}

// Leave APIs
export async function submitLeaveRequest(data: {
  leaveType: 'PAID' | 'SICK' | 'CASUAL';
  startDate: string;
  endDate: string;
  reason: string;
}) {
  const res = await fetch('/api/leaves/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getLeaveRequests(params?: {
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  userId?: string;
  startDate?: string;
  endDate?: string;
}) {
  const query = new URLSearchParams(params as any);
  const res = await fetch(`/api/leaves/requests?${query}`);
  return res.json();
}

export async function approveLeave(leaveId: string, notes?: string) {
  const res = await fetch(`/api/leaves/${leaveId}/approve`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notes }),
  });
  return res.json();
}

export async function rejectLeave(leaveId: string, reason: string) {
  const res = await fetch(`/api/leaves/${leaveId}/reject`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
  return res.json();
}

export async function getLeaveBalance() {
  const res = await fetch('/api/leaves/balance');
  return res.json();
}

// Employee APIs
export async function getEmployees(params?: {
  page?: number;
  limit?: number;
  department?: string;
  status?: 'active' | 'inactive';
  search?: string;
}) {
  const query = new URLSearchParams(params as any);
  const res = await fetch(`/api/employees?${query}`);
  return res.json();
}

export async function getEmployee(id: string) {
  const res = await fetch(`/api/employees/${id}`);
  return res.json();
}

export async function createEmployee(data: {
  name: string;
  email: string;
  department?: string;
  designation?: string;
  joiningDate: string;
  role: 'ADMIN' | 'HR' | 'EMPLOYEE';
}) {
  const res = await fetch('/api/employees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateEmployee(id: string, data: Partial<{
  name: string;
  email: string;
  department: string;
  designation: string;
  role: 'ADMIN' | 'HR' | 'EMPLOYEE';
  isActive: boolean;
}>) {
  const res = await fetch(`/api/employees/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteEmployee(id: string) {
  const res = await fetch(`/api/employees/${id}`, {
    method: 'DELETE',
  });
  return res.json();
}

// Holiday APIs
export async function getHolidays(year?: number) {
  const query = year ? `?year=${year}` : '';
  const res = await fetch(`/api/holidays${query}`);
  return res.json();
}

export async function createHoliday(data: {
  name: string;
  date: string;
  description?: string;
  isOptional: boolean;
}) {
  const res = await fetch('/api/holidays', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateHoliday(id: string, data: Partial<{
  name: string;
  date: string;
  description: string;
  isOptional: boolean;
}>) {
  const res = await fetch(`/api/holidays/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteHoliday(id: string) {
  const res = await fetch(`/api/holidays/${id}`, {
    method: 'DELETE',
  });
  return res.json();
}

// Settings APIs
export async function getSettings() {
  const res = await fetch('/api/settings');
  return res.json();
}

export async function updateSettings(data: {
  workingHoursPerDay?: number;
  weeklyOffDays?: string[];
  checkInTime?: string;
  checkOutTime?: string;
  lateThreshold?: number;
}) {
  const res = await fetch('/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}
