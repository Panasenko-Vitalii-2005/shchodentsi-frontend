'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import LogoutButton from '@/components/LogoutButton/LogoutButton';
import { useAuthStore } from '@/stores/authStore';
import styles from './AuthControls.module.css';

export default function AuthControls({
  onNavigate,
  mobile = false,
}: {
  onNavigate?: () => void;
  mobile?: boolean;
}) {
  const { user, status, error, restoreSession } = useAuthStore();
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);

  if (status === 'idle' || status === 'loading') return <p role="status">Перевіряємо вхід…</p>;
  if (status === 'error')
    return (
      <div className={styles.error}>
        <p role="alert">{error}</p>
        <button className={styles.secondary} onClick={() => void restoreSession()}>
          Повторити
        </button>
      </div>
    );

  return (
    <div className={`${styles.controls} ${mobile ? styles.mobile : ''}`}>
      {status === 'authenticated' && user ? (
        <>
          <Link href="/new-article" className={styles.primary} onClick={onNavigate}>
            Опублікувати статтю
          </Link>
          <Link
            href="/profile"
            className={styles.user}
            onClick={onNavigate}
            aria-label={`Мій профіль: ${user.name}`}
          >
            {user.avatarUrl && failedAvatar !== user.avatarUrl ? (
              <Image
                className={styles.avatar}
                src={user.avatarUrl}
                alt=""
                width={32}
                height={32}
                unoptimized
                onError={() => setFailedAvatar(user.avatarUrl)}
              />
            ) : (
              <span className={styles.avatar} aria-hidden="true">
                {user.name.slice(0, 1)}
              </span>
            )}
            <span className={styles.name}>{user.name}</span>
          </Link>
          <LogoutButton className={styles.logout} onOpen={onNavigate} />
        </>
      ) : (
        <>
          <Link href="/auth/login" className={styles.secondary} onClick={onNavigate}>
            Вхід
          </Link>
          <Link href="/auth/register" className={styles.primary} onClick={onNavigate}>
            Реєстрація
          </Link>
        </>
      )}
    </div>
  );
}
