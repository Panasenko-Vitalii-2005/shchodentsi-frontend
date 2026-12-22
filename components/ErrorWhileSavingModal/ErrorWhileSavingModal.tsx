'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import styles from './ErrorWhileSavingModal.module.css';

interface ErrorWhileSavingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ErrorWhileSavingModal({ isOpen, onClose }: ErrorWhileSavingModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-error-title"
    >
      <div className={styles.modal}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Закрити модальне вікно"
        >
          ✕
        </button>

        <h2 id="save-error-title" className={styles.title}>
          Помилка під час збереження
        </h2>

        <p className={styles.text}>
          Щоб зберегти статтю, вам треба увійти, а якщо ще немає облікового запису — зареєструйтесь.
        </p>

        <div className={styles.actions}>
          <Link href="/auth/login" className={styles.loginLink} onClick={onClose}>
            Увійти
          </Link>
          <Link href="/auth/register" className={styles.registerLink} onClick={onClose}>
            Зареєструватись
          </Link>
        </div>
      </div>
    </div>
  );
}
