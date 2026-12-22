'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

export default function RequireAuth({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status, error, restoreSession } = useAuthStore();

  useEffect(() => {
    if (status === 'anonymous') router.replace('/auth/login');
  }, [status, router]);

  if (status === 'error') {
    return (
      <main>
        <p role="alert">{error}</p>
        <button onClick={() => void restoreSession()}>Повторити перевірку</button>
      </main>
    );
  }
  if (status !== 'authenticated') {
    return (
      <main>
        <p role="status">Перевіряємо авторизацію…</p>
      </main>
    );
  }
  return children;
}
