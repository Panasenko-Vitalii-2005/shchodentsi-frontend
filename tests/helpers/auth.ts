import { AxiosError, AxiosHeaders } from 'axios';
import type { AuthUser } from '@/types/auth';

export const user: AuthUser = {
  _id: 'user-1',
  name: 'Марія',
  email: 'maria@example.com',
  avatarUrl: null,
  savedArticles: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

export const currentUserResponse = (value: AuthUser = user) => ({ data: { data: value } });

export function httpError(status: number) {
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { message: 'Test response' },
  });
}

export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}
