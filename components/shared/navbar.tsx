'use client';

import { UserMenu } from './user-menu';

interface NavbarProps {
  user: {
    name: string;
    email: string;
    role: 'ADMIN' | 'HR' | 'EMPLOYEE';
    avatar?: string;
  };
}

export function Navbar({ user }: NavbarProps) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-card px-6">
      <div className="flex flex-1 items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            {getGreeting()}, {user.name.split(' ')[0]}!
          </h2>
          <p className="text-sm text-muted-foreground">
            {user.role === 'ADMIN' ? 'Administrator' : user.role === 'HR' ? 'Human Resources' : 'Employee'}
          </p>
        </div>

        <UserMenu user={user} />
      </div>
    </header>
  );
}
