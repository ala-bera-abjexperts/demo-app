import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const token = req.auth;
  const path = req.nextUrl.pathname;

  // Public paths that don't require authentication
  if (path.startsWith('/login') || path.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // Redirect to login if not authenticated
  if (!token) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Check role-based access
  if (path.startsWith('/admin') && token.user?.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/employee', req.url));
  }

  if (path.startsWith('/hr') && token.user?.role !== 'HR' && token.user?.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/employee', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
