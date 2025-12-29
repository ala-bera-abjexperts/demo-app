import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';

interface LeaveBalanceCardProps {
  balance: {
    paidLeaves: { allocated: number; used: number; available: number };
    sickLeaves: { allocated: number; used: number; available: number };
    casualLeaves: { allocated: number; used: number; available: number };
  };
  onApplyLeave?: () => void;
}

export function LeaveBalanceCard({ balance, onApplyLeave }: LeaveBalanceCardProps) {
  const leaveTypes = [
    { label: 'Paid Leave', data: balance.paidLeaves, color: 'bg-primary' },
    { label: 'Sick Leave', data: balance.sickLeaves, color: 'bg-success' },
    { label: 'Casual Leave', data: balance.casualLeaves, color: 'bg-warning' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Leave Balance</span>
          <FileText className="h-5 w-5 text-muted-foreground" />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {leaveTypes.map((type) => (
          <div key={type.label} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{type.label}</span>
              <span className="text-muted-foreground">
                {type.data.available}/{type.data.allocated}
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full ${type.color} transition-all`}
                style={{
                  width: `${(type.data.available / type.data.allocated) * 100}%`,
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {type.data.used} used • {type.data.available} available
            </p>
          </div>
        ))}

        {onApplyLeave && (
          <Button onClick={onApplyLeave} className="w-full mt-4">
            Apply for Leave
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
