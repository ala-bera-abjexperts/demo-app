'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, Users, Calendar, Clock, FileText, Settings, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  role: 'ADMIN' | 'HR' | 'EMPLOYEE';
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const employeeLinks = [
    { href: '/employee', label: 'Dashboard', icon: Home },
    { href: '/employee/attendance', label: 'My Attendance', icon: Clock },
    { href: '/employee/leaves', label: 'My Leaves', icon: FileText },
    { href: '/employee/holidays', label: 'Holidays', icon: Calendar },
  ];

  const hrLinks = [
    { href: '/hr', label: 'Dashboard', icon: Home },
    { href: '/hr/employees', label: 'Employees', icon: Users },
    { href: '/hr/leaves', label: 'Leave Requests', icon: FileText },
    { href: '/hr/holidays', label: 'Holidays', icon: Calendar },
  ];

  const adminLinks = [
    { href: '/admin', label: 'Dashboard', icon: Home },
    { href: '/admin/employees', label: 'Employees', icon: Users },
    { href: '/admin/leaves', label: 'Leave Requests', icon: FileText },
    { href: '/admin/holidays', label: 'Holidays', icon: Calendar },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const links = role === 'ADMIN' ? adminLinks : role === 'HR' ? hrLinks : employeeLinks;

  const sidebarContent = (
    <>
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-sm font-bold text-white">HR</span>
          </div>
          <span className="text-lg font-semibold">HRMS</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || pathname.startsWith(link.href + '/');

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="rounded-lg bg-muted p-4">
          <p className="text-sm font-medium">
            {role === 'ADMIN' ? 'Admin Portal' : role === 'HR' ? 'HR Portal' : 'Employee Portal'}
          </p>
          <p className="text-xs text-muted-foreground mt-1">v1.0.0</p>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden rounded-lg bg-card p-2 shadow-lg border border-border"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-card transition-transform lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
