import type { User } from '@/types/user';

export async function getCurrentUser(): Promise<User | null> {
  const response = await fetch('/api/users/me', { cache: 'no-store', credentials: 'same-origin' });

  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Не вдалося перевірити авторизацію. Спробуйте ще раз.');

  const body = await response.json();
  if (!body.data?._id || typeof body.data.name !== 'string') {
    throw new Error('Сервер повернув некоректні дані користувача.');
  }
  return body.data;
}

export async function logoutUser(): Promise<void> {
  const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
  if (!response.ok) throw new Error('Не вдалося вийти. Спробуйте ще раз.');
}
