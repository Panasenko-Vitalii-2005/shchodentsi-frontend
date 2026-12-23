'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import css from './Join.module.css';

export default function JoinLink() {
  const router = useRouter();

  const status = useAuthStore((state) => state.status);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const isLoading = status === 'idle' || status === 'loading';
  const isError = status === 'error';

  const handleClick = () => {
    if (isLoading || isError) {
      return;
    }

    router.push(isAuthenticated ? '/profile' : '/auth/register');
  };

  return (
    <button
      type="button"
      className={css.button}
      onClick={handleClick}
      disabled={isLoading || isError}
    >
      {isLoading ? (
        <>
          <span className={css.loader} aria-hidden="true" />
          <span>Зачекайте...</span>
        </>
      ) : (
        'Розпочати сьогодні'
      )}
    </button>
  );
}
