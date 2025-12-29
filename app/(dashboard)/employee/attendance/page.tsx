import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Calendar, Download } from 'lucide-react';

export default function EmployeeAttendancePage() {
  const attendanceData = [
    { date: 'Dec 29, 2024', checkIn: '09:05 AM', checkOut: '06:30 PM', hours: 9.4, status: 'PRESENT' },
    { date: 'Dec 28, 2024', checkIn: '09:15 AM', checkOut: '06:25 PM', hours: 9.2, status: 'LATE' },
    { date: 'Dec 27, 2024', checkIn: '09:00 AM', checkOut: '06:15 PM', hours: 9.3, status: 'PRESENT' },
    { date: 'Dec 26, 2024', checkIn: '-', checkOut: '-', hours: 0, status: 'ON_LEAVE' },
    { date: 'Dec 25, 2024', checkIn: '-', checkOut: '-', hours: 0, status: 'ABSENT' },
  ];

  const summary = {
    totalDays: 21,
    present: 18,
    absent: 2,
    late: 1,
    avgHours: 9.2,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Attendance</h1>
          <p className="text-muted-foreground">View your attendance history and statistics</p>
        </div>
        <Button>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Days</p>
            <p className="text-2xl font-bold">{summary.totalDays}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Present</p>
            <p className="text-2xl font-bold text-success">{summary.present}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Absent</p>
            <p className="text-2xl font-bold text-danger">{summary.absent}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Late</p>
            <p className="text-2xl font-bold text-warning">{summary.late}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Avg Hours</p>
            <p className="text-2xl font-bold">{summary.avgHours}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Attendance History</CardTitle>
            <div className="flex gap-2">
              <Select>
                <option>December 2024</option>
                <option>November 2024</option>
                <option>October 2024</option>
              </Select>
            </div>
          </div>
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
              {attendanceData.map((record, index) => (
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
