import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar } from 'lucide-react';

export default function EmployeeHolidaysPage() {
  const holidays = [
    { name: "New Year's Day", date: 'Jan 1, 2025', type: 'Mandatory' },
    { name: 'Republic Day', date: 'Jan 26, 2025', type: 'Mandatory' },
    { name: 'Holi', date: 'Mar 14, 2025', type: 'Mandatory' },
    { name: 'Good Friday', date: 'Apr 18, 2025', type: 'Optional' },
    { name: 'Independence Day', date: 'Aug 15, 2025', type: 'Mandatory' },
    { name: 'Gandhi Jayanti', date: 'Oct 2, 2025', type: 'Mandatory' },
    { name: 'Diwali', date: 'Oct 20, 2025', type: 'Mandatory' },
    { name: 'Christmas', date: 'Dec 25, 2025', type: 'Mandatory' },
  ];

  const summary = {
    total: holidays.length,
    mandatory: holidays.filter(h => h.type === 'Mandatory').length,
    optional: holidays.filter(h => h.type === 'Optional').length,
    remaining: holidays.filter(h => new Date(h.date) > new Date()).length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Company Holidays</h1>
        <p className="text-muted-foreground">View all company holidays for 2025</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Holidays</p>
                <p className="text-3xl font-bold mt-1">{summary.total}</p>
              </div>
              <Calendar className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Mandatory</p>
            <p className="text-3xl font-bold mt-1">{summary.mandatory}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Optional</p>
            <p className="text-3xl font-bold mt-1">{summary.optional}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Remaining</p>
            <p className="text-3xl font-bold mt-1">{summary.remaining}</p>
          </CardContent>
        </Card>
      </div>

      {/* Holidays List */}
      <Card>
        <CardHeader>
          <CardTitle>Holiday Calendar 2025</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {holidays.map((holiday, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-primary/10 p-3">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{holiday.name}</p>
                    <p className="text-sm text-muted-foreground">{holiday.date}</p>
                  </div>
                </div>
                <Badge variant={holiday.type === 'Mandatory' ? 'default' : 'secondary'}>
                  {holiday.type}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
