import { auth } from '@/lib/auth';
import { StatsCard } from '@/components/shared/stats-card';
import { CheckInButton } from '@/components/attendance/check-in-button';
import { LeaveBalanceCard } from '@/components/leaves/leave-balance-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Clock, Calendar, TrendingUp, FileText } from 'lucide-react';

export default async function EmployeeDashboard() {
  const session = await auth();

  // Mock data - in production, fetch from APIs
  const attendanceStats = {
    present: 18,
    absent: 2,
    late: 1,
    totalDays: 21,
  };

  const leaveBalance = {
    paidLeaves: { allocated: 12, used: 5, available: 7, pending: 2 },
    sickLeaves: { allocated: 10, used: 3, available: 7, pending: 0 },
    casualLeaves: { allocated: 8, used: 2, available: 6, pending: 1 },
  };

  const upcomingHolidays = [
    { name: "New Year's Day", date: 'Jan 1, 2025' },
    { name: 'Republic Day', date: 'Jan 26, 2025' },
    { name: 'Holi', date: 'Mar 14, 2025' },
  ];

  const recentAttendance = [
    { date: 'Dec 29, 2024', checkIn: '09:05 AM', checkOut: '06:30 PM', hours: 9.4, status: 'PRESENT' },
    { date: 'Dec 28, 2024', checkIn: '09:15 AM', checkOut: '06:25 PM', hours: 9.2, status: 'LATE' },
    { date: 'Dec 27, 2024', checkIn: '09:00 AM', checkOut: '06:15 PM', hours: 9.3, status: 'PRESENT' },
    { date: 'Dec 26, 2024', checkIn: '-', checkOut: '-', hours: 0, status: 'ON_LEAVE' },
    { date: 'Dec 25, 2024', checkIn: '-', checkOut: '-', hours: 0, status: 'ABSENT' },
  ];

  const attendancePercentage = ((attendanceStats.present / attendanceStats.totalDays) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {session?.user.name}!</p>
      </div>

      {/* Check-in Button */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CheckInButton />
        </div>

        <div>
          <StatsCard
            title="Attendance This Month"
            value={`${attendancePercentage}%`}
            icon={TrendingUp}
            variant="success"
            trend={{ value: 5.2, label: 'from last month' }}
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Present Days"
          value={attendanceStats.present}
          icon={Clock}
          variant="success"
        />
        <StatsCard
          title="Absent Days"
          value={attendanceStats.absent}
          icon={Clock}
          variant="danger"
        />
        <StatsCard
          title="Late Days"
          value={attendanceStats.late}
          icon={Clock}
          variant="warning"
        />
        <StatsCard
          title="Total Days"
          value={attendanceStats.totalDays}
          icon={Calendar}
          variant="default"
        />
      </div>

      {/* Leave Balance and Holidays */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LeaveBalanceCard balance={leaveBalance} />

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Holidays</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingHolidays.map((holiday, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{holiday.name}</p>
                    <p className="text-sm text-muted-foreground">{holiday.date}</p>
                  </div>
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Attendance */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
                <TableHead>Hours</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentAttendance.map((record, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{record.date}</TableCell>
                  <TableCell>{record.checkIn}</TableCell>
                  <TableCell>{record.checkOut}</TableCell>
                  <TableCell>{record.hours || '-'}</TableCell>
                  <TableCell>
                    <Badge variant={record.status.toLowerCase() as any}>
                      {record.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
