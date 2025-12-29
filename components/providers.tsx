'use client';

import { SessionProvider } from 'next-auth/react';
import { ReactNode } from 'react';
import { ToasterProvider } from './ui/toaster';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <ToasterProvider>{children}</ToasterProvider>
    </SessionProvider>
  );
}
