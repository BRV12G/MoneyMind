'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { MobileSidebar } from './mobile-sidebar';
import { LayoutProvider } from './layout-provider';

export function ProtectedShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
  <LayoutProvider>
    <div className="flex min-h-screen bg-background">

      <Sidebar />

      <MobileSidebar />

      <div className="flex flex-col flex-1 min-w-0">

        <Header />

        <main className="flex-1 min-w-0 overflow-auto">
          {children}
        </main>

      </div>

    </div>
  </LayoutProvider>
);
}
