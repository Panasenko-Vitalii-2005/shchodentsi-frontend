'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

export default function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);
  const restoreSession = useAuthStore((state) => state.restoreSession);

  useEffect(() => {
    if (status === 'anonymous') {
      router.replace('/auth/login');
    }
  }, [status, router]);

  if (status === 'error') {
    return (
      <div>
        <p role="alert">Не вдалося перевірити авторизацію.</p>
        <button type="button" onClick={() => void restoreSession()}>
          Спробувати ще раз
        </button>
      </div>
    );
  }

  if (status !== 'authenticated') {
    return <p role="status">Перевіряємо авторизацію...</p>;
  }

  return <>{children}</>;
}
