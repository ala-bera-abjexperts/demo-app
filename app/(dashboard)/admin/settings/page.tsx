import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Save } from 'lucide-react';

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">System Settings</h1>
        <p className="text-muted-foreground">Configure company-wide settings and policies</p>
      </div>

      {/* Working Hours */}
      <Card>
        <CardHeader>
          <CardTitle>Working Hours Configuration</CardTitle>
          <CardDescription>Set default working hours and schedules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="checkInTime">Default Check-in Time</Label>
              <Input id="checkInTime" type="time" defaultValue="09:00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="checkOutTime">Default Check-out Time</Label>
              <Input id="checkOutTime" type="time" defaultValue="18:00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="workingHours">Working Hours Per Day</Label>
              <Input id="workingHours" type="number" defaultValue="8" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lateThreshold">Late Threshold (minutes)</Label>
              <Input id="lateThreshold" type="number" defaultValue="15" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Weekly Off Days</Label>
            <div className="flex flex-wrap gap-4">
              <Checkbox label="Saturday" defaultChecked />
              <Checkbox label="Sunday" defaultChecked />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leave Policy */}
      <Card>
        <CardHeader>
          <CardTitle>Leave Policy Settings</CardTitle>
          <CardDescription>Configure leave allocations and rules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="paidLeaves">Paid Leaves (Annual)</Label>
              <Input id="paidLeaves" type="number" defaultValue="12" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sickLeaves">Sick Leaves (Annual)</Label>
              <Input id="sickLeaves" type="number" defaultValue="10" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="casualLeaves">Casual Leaves (Annual)</Label>
              <Input id="casualLeaves" type="number" defaultValue="8" />
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <h4 className="font-medium">Additional Settings</h4>
            <Checkbox label="Allow carry forward of unused leaves" defaultChecked />
            <Checkbox label="Enable sandwich leave auto-deduction" defaultChecked />
            <Checkbox label="Require approval for same-day leave" defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Attendance Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Settings</CardTitle>
          <CardDescription>Configure attendance tracking preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Checkbox label="Enable location tracking for check-in" />
            <Checkbox label="Send late arrival notifications to HR" defaultChecked />
            <Checkbox label="Auto check-out at midnight" defaultChecked />
            <Checkbox label="Allow manual attendance correction by HR" defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-4">
        <Button variant="outline">Reset to Defaults</Button>
        <Button>
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}
