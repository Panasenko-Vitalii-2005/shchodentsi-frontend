'use client';

import { useRef, useState } from 'react';
import axios from 'axios';
import { useQueryClient } from '@tanstack/react-query';
import ConfirmModal from '@/components/ConfirmModal/ConfirmModal';
import { navigateAfterLogout } from '@/lib/navigation';
import { useAuthStore } from '@/stores/authStore';

export default function LogoutButton({
  className,
  onOpen,
}: {
  className?: string;
  onOpen?: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    if (submitting.current) return;
    submitting.current = true;
    setIsPending(true);
    setError(null);
    try {
      await useAuthStore.getState().logout();
      if (useAuthStore.getState().isAuthenticated) return;
      await queryClient.cancelQueries();
      queryClient.clear();
      setIsOpen(false);
      if (!useAuthStore.getState().isAuthenticated) navigateAfterLogout();
    } catch (error) {
      if (axios.isCancel(error)) {
        setIsOpen(false);
      } else {
        setError('Не вдалося вийти. Спробуйте ще раз.');
      }
    } finally {
      submitting.current = false;
      setIsPending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label="Вийти з профілю"
        onClick={() => {
          onOpen?.();
          setError(null);
          setIsOpen(true);
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M10 4H4v16h6m5-12 4 4-4 4m-6-4h10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <ConfirmModal
        isOpen={isOpen}
        title="Ви точно хочете вийти?"
        description="Ми будемо сумувати за вами!"
        confirmButtonText="Вийти"
        cancelButtonText="Відмінити"
        onConfirm={() => void handleLogout()}
        onCancel={() => setIsOpen(false)}
        isPending={isPending}
        error={error}
      />
    </>
  );
}
