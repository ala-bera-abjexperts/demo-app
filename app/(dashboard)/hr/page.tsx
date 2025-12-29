import { StatsCard } from '@/components/shared/stats-card';
import { ChartContainer } from '@/components/charts/chart-container';
import { BarChart } from '@/components/charts/bar-chart';
import { LineChart } from '@/components/charts/line-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, UserCheck, UserX, FileText, Clock } from 'lucide-react';

export default function HRDashboard() {
  // Mock data
  const stats = {
    totalEmployees: 50,
    presentToday: 45,
    absentToday: 3,
    onLeave: 2,
    pendingLeaves: 5,
  };

  const departmentData = [
    { name: 'Engineering', count: 20 },
    { name: 'Marketing', count: 12 },
    { name: 'HR', count: 5 },
    { name: 'Sales', count: 10 },
    { name: 'Finance', count: 3 },
  ];

  const trendData = [
    { day: 'Mon', present: 48, absent: 2 },
    { day: 'Tue', present: 47, absent: 3 },
    { day: 'Wed', present: 49, absent: 1 },
    { day: 'Thu', present: 45, absent: 5 },
    { day: 'Fri', present: 46, absent: 4 },
  ];

  const pendingLeaves = [
    { employee: 'John Doe', type: 'Paid Leave', dates: 'Jan 15-17', days: 3 },
    { employee: 'Jane Smith', type: 'Sick Leave', dates: 'Jan 20-21', days: 2 },
    { employee: 'Mike Johnson', type: 'Casual Leave', dates: 'Jan 25', days: 1 },
  ];

  const recentActivity = [
    { employee: 'Sarah Lee', action: 'Checked in', time: '9:05 AM' },
    { employee: 'Tom Wilson', action: 'Checked out', time: '6:30 PM' },
    { employee: 'Emily Brown', action: 'Applied for leave', time: '10:15 AM' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">HR Dashboard</h1>
        <p className="text-muted-foreground">Manage your workforce effectively</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatsCard
          title="Total Employees"
          value={stats.totalEmployees}
          icon={Users}
          variant="default"
        />
        <StatsCard
          title="Present Today"
          value={stats.presentToday}
          icon={UserCheck}
          variant="success"
        />
        <StatsCard
          title="Absent Today"
          value={stats.absentToday}
          icon={UserX}
          variant="danger"
        />
        <StatsCard
          title="On Leave"
          value={stats.onLeave}
          icon={FileText}
          variant="info"
        />
        <StatsCard
          title="Pending Approvals"
          value={stats.pendingLeaves}
          icon={Clock}
          variant="warning"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Department-wise Attendance">
          <BarChart data={departmentData} xKey="name" yKey="count" />
        </ChartContainer>

        <ChartContainer title="Weekly Attendance Trend">
          <LineChart
            data={trendData}
            xKey="day"
            lines={[
              { key: 'present', color: '#10b981', name: 'Present' },
              { key: 'absent', color: '#ef4444', name: 'Absent' },
            ]}
          />
        </ChartContainer>
      </div>

      {/* Pending Leaves and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pending Leave Requests</CardTitle>
            <Badge variant="warning">{stats.pendingLeaves}</Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingLeaves.map((leave, index) => (
                <div key={index} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium">{leave.employee}</p>
                    <p className="text-sm text-muted-foreground">
                      {leave.type} • {leave.dates} ({leave.days} days)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="success">Approve</Button>
                    <Button size="sm" variant="outline">Reject</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/10 p-2">
                    <Clock className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.employee}</p>
                    <p className="text-sm text-muted-foreground">{activity.action}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
