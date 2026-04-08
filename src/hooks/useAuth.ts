'use client';

import { useSession, signOut as nextAuthSignOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

export function useAuth() {
  const { data: session, status, update } = useSession();
  const router = useRouter();

  const logout = useCallback(async () => {
    await nextAuthSignOut({ redirect: false });
    router.replace('/login');
  }, [router]);

  const refreshSession = useCallback(async () => {
    await update();
  }, [update]);

  return {
    session,
    user: session?.user || null,
    status,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    isUnauthenticated: status === 'unauthenticated',
    isAdmin: session?.user?.role === 'admin',
    isPharmacist: session?.user?.role === 'pharmacist',
    logout,
    refreshSession,
  };
}
