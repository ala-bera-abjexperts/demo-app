import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Calendar } from 'lucide-react';

export default function HRHolidaysPage() {
  const holidays = [
    { id: 1, name: "New Year's Day", date: 'Jan 1, 2025', type: 'Mandatory' },
    { id: 2, name: 'Republic Day', date: 'Jan 26, 2025', type: 'Mandatory' },
    { id: 3, name: 'Holi', date: 'Mar 14, 2025', type: 'Mandatory' },
    { id: 4, name: 'Good Friday', date: 'Apr 18, 2025', type: 'Optional' },
    { id: 5, name: 'Independence Day', date: 'Aug 15, 2025', type: 'Mandatory' },
    { id: 6, name: 'Gandhi Jayanti', date: 'Oct 2, 2025', type: 'Mandatory' },
    { id: 7, name: 'Diwali', date: 'Oct 20, 2025', type: 'Mandatory' },
    { id: 8, name: 'Christmas', date: 'Dec 25, 2025', type: 'Mandatory' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Holiday Management</h1>
          <p className="text-muted-foreground">Manage company holidays and observances</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Holiday
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Holidays</p>
                <p className="text-3xl font-bold mt-1">{holidays.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Mandatory</p>
            <p className="text-3xl font-bold mt-1">{holidays.filter(h => h.type === 'Mandatory').length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Optional</p>
            <p className="text-3xl font-bold mt-1">{holidays.filter(h => h.type === 'Optional').length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Holidays Table */}
      <Card>
        <CardHeader>
          <CardTitle>Holiday List 2025</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Holiday Name</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {holidays.map((holiday) => (
                <TableRow key={holiday.id}>
                  <TableCell className="font-medium">{holiday.name}</TableCell>
                  <TableCell>{holiday.date}</TableCell>
                  <TableCell>
                    <Badge variant={holiday.type === 'Mandatory' ? 'default' : 'secondary'}>
                      {holiday.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost">Edit</Button>
                      <Button size="sm" variant="ghost">Delete</Button>
                    </div>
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
