'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { useToast } from '@/components/ui/toaster';
import { checkIn, checkOut } from '@/lib/api-client';
import { Clock, LogIn, LogOut } from 'lucide-react';

interface CheckInButtonProps {
  initialStatus?: {
    isCheckedIn: boolean;
    checkInTime?: string;
  };
}

export function CheckInButton({ initialStatus }: CheckInButtonProps) {
  const { addToast } = useToast();
  const [isCheckedIn, setIsCheckedIn] = useState(initialStatus?.isCheckedIn || false);
  const [checkInTime, setCheckInTime] = useState(initialStatus?.checkInTime);
  const [workHours, setWorkHours] = useState('0:00:00');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isCheckedIn && checkInTime) {
      const interval = setInterval(() => {
        const start = new Date(checkInTime);
        const now = new Date();
        const diff = now.getTime() - start.getTime();

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setWorkHours(`${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isCheckedIn, checkInTime]);

  const handleCheckIn = async () => {
    setIsLoading(true);
    try {
      const result = await checkIn();
      if (result.success) {
        setIsCheckedIn(true);
        setCheckInTime(result.data.checkIn);
        addToast({
          title: 'Success',
          description: 'Checked in successfully!',
          variant: 'success',
        });
      } else {
        addToast({
          title: 'Error',
          description: result.error?.message || 'Failed to check in',
          variant: 'destructive',
        });
      }
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setIsLoading(true);
    try {
      const result = await checkOut();
      if (result.success) {
        setIsCheckedIn(false);
        addToast({
          title: 'Success',
          description: `Checked out successfully! Total hours: ${result.data.workHours?.toFixed(2) || 0}`,
          variant: 'success',
        });
      } else {
        addToast({
          title: 'Error',
          description: result.error?.message || 'Failed to check out',
          variant: 'destructive',
        });
      }
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
      <CardContent className="p-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="rounded-full bg-primary/10 p-4">
            <Clock className="h-8 w-8 text-primary" />
          </div>

          {isCheckedIn ? (
            <>
              <div>
                <p className="text-sm text-muted-foreground">Work Hours Today</p>
                <p className="text-4xl font-bold text-primary mt-2">{workHours}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Checked in at {checkInTime ? new Date(checkInTime).toLocaleTimeString() : ''}
                </p>
              </div>
              <Button
                onClick={handleCheckOut}
                disabled={isLoading}
                variant="destructive"
                size="lg"
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Checking out...
                  </>
                ) : (
                  <>
                    <LogOut className="mr-2 h-5 w-5" />
                    Check Out
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <div>
                <p className="text-lg font-semibold">Ready to start your day?</p>
                <p className="text-sm text-muted-foreground">Click below to check in</p>
              </div>
              <Button
                onClick={handleCheckIn}
                disabled={isLoading}
                size="lg"
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Checking in...
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 h-5 w-5" />
                    Check In
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
