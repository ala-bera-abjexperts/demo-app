import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function EmployeeLeavesPage() {
  const leaveRequests = [
    { id: 1, type: 'Paid Leave', startDate: 'Jan 15, 2025', endDate: 'Jan 17, 2025', days: 3, status: 'PENDING', reason: 'Family vacation' },
    { id: 2, type: 'Sick Leave', startDate: 'Dec 20, 2024', endDate: 'Dec 21, 2024', days: 2, status: 'APPROVED', reason: 'Flu' },
    { id: 3, type: 'Casual Leave', startDate: 'Dec 10, 2024', endDate: 'Dec 10, 2024', days: 1, status: 'APPROVED', reason: 'Personal work' },
    { id: 4, type: 'Paid Leave', startDate: 'Nov 25, 2024', endDate: 'Nov 26, 2024', days: 2, status: 'REJECTED', reason: 'Short notice' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Leaves</h1>
          <p className="text-muted-foreground">Manage your leave requests</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Apply for Leave
        </Button>
      </div>

      {/* Leave Balance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Paid Leave</p>
              <p className="text-3xl font-bold">7<span className="text-lg text-muted-foreground">/12</span></p>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[58%]"></div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Sick Leave</p>
              <p className="text-3xl font-bold">7<span className="text-lg text-muted-foreground">/10</span></p>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-success w-[70%]"></div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Casual Leave</p>
              <p className="text-3xl font-bold">6<span className="text-lg text-muted-foreground">/8</span></p>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-warning w-[75%]"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leave Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Leave Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaveRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.type}</TableCell>
                  <TableCell>{request.startDate}</TableCell>
                  <TableCell>{request.endDate}</TableCell>
                  <TableCell>{request.days}</TableCell>
                  <TableCell>{request.reason}</TableCell>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
