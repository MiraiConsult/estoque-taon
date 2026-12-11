'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import Sidebar from '@/components/Sidebar';
import { PortaoTermos } from '@/components/PortaoTermos';
import { supabase } from '@/lib/supabase';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session, loading, profile } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !session && pathname !== '/login' && pathname !== '/teste') {
      window.location.href = '/login';
    }
  }, [session, loading, pathname]);

  if (pathname === '/login' || pathname === '/teste') return <>{children}</>;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-700" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <PortaoTermos supabase={supabase} schema="public" userId={session.user.id} nome={profile?.name ?? null}
      sistema="estoque-taon-v1" cor="#1d4ed8">
      {children}
    </PortaoTermos>
  );
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Evita que o scroll do mouse altere o valor de inputs numéricos (fonte de erros).
  useEffect(() => {
    const onWheel = () => {
      const el = document.activeElement;
      if (el instanceof HTMLInputElement && el.type === 'number') el.blur();
    };
    document.addEventListener('wheel', onWheel, { passive: true });
    return () => document.removeEventListener('wheel', onWheel);
  }, []);

  if (pathname === '/login' || pathname === '/teste') {
    return <>{children}</>;
  }

  return (
    <>
      <Sidebar />
      <main className="sidebar-main min-h-screen">
        <div className="p-4 lg:p-6">{children}</div>
      </main>
    </>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AuthGuard>
        <LayoutContent>{children}</LayoutContent>
      </AuthGuard>
    </AuthProvider>
  );
}
