import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Avatar } from '@/components/ui/avatar';

export default function HRLeavesPage() {
  const leaveRequests = [
    { id: 1, employee: 'John Doe', type: 'Paid Leave', startDate: 'Jan 15, 2025', endDate: 'Jan 17, 2025', days: 3, status: 'PENDING', reason: 'Family vacation' },
    { id: 2, employee: 'Jane Smith', type: 'Sick Leave', startDate: 'Jan 20, 2025', endDate: 'Jan 21, 2025', days: 2, status: 'PENDING', reason: 'Medical checkup' },
    { id: 3, employee: 'Mike Johnson', type: 'Casual Leave', startDate: 'Jan 25, 2025', endDate: 'Jan 25, 2025', days: 1, status: 'PENDING', reason: 'Personal work' },
    { id: 4, employee: 'Sarah Lee', type: 'Paid Leave', startDate: 'Dec 20, 2024', endDate: 'Dec 23, 2024', days: 4, status: 'APPROVED', reason: 'Christmas vacation' },
    { id: 5, employee: 'Tom Wilson', type: 'Sick Leave', startDate: 'Dec 15, 2024', endDate: 'Dec 16, 2024', days: 2, status: 'REJECTED', reason: 'Insufficient leave balance' },
  ];

  const stats = {
    pending: leaveRequests.filter(l => l.status === 'PENDING').length,
    approved: leaveRequests.filter(l => l.status === 'APPROVED').length,
    rejected: leaveRequests.filter(l => l.status === 'REJECTED').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leave Management</h1>
        <p className="text-muted-foreground">Review and manage employee leave requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Pending Requests</p>
            <p className="text-3xl font-bold text-warning">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Approved This Month</p>
            <p className="text-3xl font-bold text-success">{stats.approved}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Rejected</p>
            <p className="text-3xl font-bold text-danger">{stats.rejected}</p>
          </CardContent>
        </Card>
      </div>

      {/* Leave Requests Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Leave Requests</CardTitle>
            <Select>
              <option>All Requests</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaveRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar alt={request.employee} fallback={request.employee} />
                      <span className="font-medium">{request.employee}</span>
                    </div>
                  </TableCell>
                  <TableCell>{request.type}</TableCell>
                  <TableCell>{request.startDate}</TableCell>
                  <TableCell>{request.endDate}</TableCell>
                  <TableCell>{request.days}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        request.status === 'APPROVED'
                          ? 'success'
                          : request.status === 'REJECTED'
                          ? 'destructive'
                          : 'warning'
                      }
                    >
                      {request.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {request.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="success">Approve</Button>
                        <Button size="sm" variant="outline">Reject</Button>
                      </div>
                    )}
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
