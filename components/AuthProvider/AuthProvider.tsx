'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';

export default function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const restoreSession = useAuthStore((state) => state.restoreSession);

  useEffect(() => {
    // Login/register pages can also update the store directly before navigating.
    void restoreSession({ force: true });
  }, [pathname, restoreSession]);

  useEffect(() => {
    const checkSession = () => {
      if (document.visibilityState === 'visible') void restoreSession({ force: true });
    };
    window.addEventListener('focus', checkSession);
    return () => window.removeEventListener('focus', checkSession);
  }, [restoreSession]);

  useEffect(
    () =>
      useAuthStore.subscribe((state, previous) => {
        if (previous.user && previous.user._id !== state.user?._id) {
          void queryClient.cancelQueries();
          queryClient.clear();
        }
      }),
    [queryClient],
  );

  return children;
}
