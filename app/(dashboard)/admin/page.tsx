import { StatsCard } from '@/components/shared/stats-card';
import { ChartContainer } from '@/components/charts/chart-container';
import { BarChart } from '@/components/charts/bar-chart';
import { LineChart } from '@/components/charts/line-chart';
import { PieChart } from '@/components/charts/pie-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, UserCheck, UserX, FileText, TrendingUp, Clock, Calendar, Settings } from 'lucide-react';

export default function AdminDashboard() {
  // Mock data
  const stats = {
    totalEmployees: 50,
    presentToday: 45,
    onLeaveToday: 2,
    absentToday: 3,
  };

  const departmentDistribution = [
    { name: 'Engineering', value: 20 },
    { name: 'Marketing', value: 12 },
    { name: 'Sales', value: 10 },
    { name: 'HR', value: 5 },
    { name: 'Finance', value: 3 },
  ];

  const weeklyTrend = [
    { day: 'Mon', present: 48, late: 2, absent: 0 },
    { day: 'Tue', present: 47, late: 1, absent: 2 },
    { day: 'Wed', present: 49, late: 0, absent: 1 },
    { day: 'Thu', present: 45, late: 3, absent: 2 },
    { day: 'Fri', present: 46, late: 1, absent: 3 },
    { day: 'Sat', present: 0, late: 0, absent: 0 },
    { day: 'Sun', present: 0, late: 0, absent: 0 },
  ];

  const recentActivities = [
    { user: 'John Doe', action: 'checked in', time: '5 min ago', type: 'attendance' },
    { user: 'Jane Smith', action: 'applied for leave', time: '15 min ago', type: 'leave' },
    { user: 'Mike Johnson', action: 'checked out', time: '1 hour ago', type: 'attendance' },
    { user: 'Sarah Lee', action: 'leave approved', time: '2 hours ago', type: 'approval' },
    { user: 'Tom Wilson', action: 'profile updated', time: '3 hours ago', type: 'profile' },
  ];

  const quickActions = [
    { label: 'Add Employee', icon: Users, href: '/admin/employees/new' },
    { label: 'Mark Holiday', icon: Calendar, href: '/admin/holidays' },
    { label: 'View Reports', icon: FileText, href: '/admin/reports' },
    { label: 'System Settings', icon: Settings, href: '/admin/settings' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Complete overview of your organization</p>
        </div>
        <Button>
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Employees"
          value={stats.totalEmployees}
          icon={Users}
          variant="default"
          trend={{ value: 8.2, label: 'from last month' }}
        />
        <StatsCard
          title="Present Today"
          value={stats.presentToday}
          icon={UserCheck}
          variant="success"
          trend={{ value: 2.1, label: 'from yesterday' }}
        />
        <StatsCard
          title="On Leave"
          value={stats.onLeaveToday}
          icon={FileText}
          variant="info"
        />
        <StatsCard
          title="Absent Today"
          value={stats.absentToday}
          icon={UserX}
          variant="danger"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Department Distribution">
          <PieChart data={departmentDistribution} nameKey="name" valueKey="value" />
        </ChartContainer>

        <ChartContainer title="Weekly Attendance Trend">
          <LineChart
            data={weeklyTrend}
            xKey="day"
            lines={[
              { key: 'present', color: '#10b981', name: 'Present' },
              { key: 'late', color: '#f59e0b', name: 'Late' },
              { key: 'absent', color: '#ef4444', name: 'Absent' },
            ]}
          />
        </ChartContainer>
      </div>

      {/* Activity and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start gap-3 border-b pb-3 last:border-0 last:pb-0">
                  <div className="rounded-full bg-primary/10 p-2">
                    <Clock className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{activity.user}</span> {activity.action}
                    </p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={index}
                    variant="outline"
                    className="h-24 flex-col gap-2"
                  >
                    <Icon className="h-6 w-6" />
                    <span className="text-xs">{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Items Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Leave Requests</p>
                <p className="text-2xl font-bold mt-1">5</p>
              </div>
              <FileText className="h-8 w-8 text-warning" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Approvals</p>
                <p className="text-2xl font-bold mt-1">3</p>
              </div>
              <Clock className="h-8 w-8 text-info" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">System Alerts</p>
                <p className="text-2xl font-bold mt-1">0</p>
              </div>
              <TrendingUp className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
