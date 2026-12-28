// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import AuthControls from '@/components/AuthControls/AuthControls';
import AuthProvider from '@/components/AuthProvider/AuthProvider';
import AuthGuard from '@/components/AuthGuard/AuthGuard';
import Header from '@/components/Header/Header';
import LoginForm from '@/components/LoginForm/LoginForm';
import RegistrationForm from '@/components/RegistrationForm/RegistrationForm';
import { useAuthStore } from '@/stores/authStore';
import { currentUserResponse, deferred, httpError, user } from './helpers/auth';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
const navigation = vi.hoisted(() => ({
  replace: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
  pathname: '/profile',
}));
const logoutNavigation = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api/client', () => ({ apiClient: api }));
vi.mock('@/lib/navigation', () => ({ navigateAfterLogout: logoutNavigation }));
vi.mock('next/navigation', () => ({
  useRouter: () => navigation,
  usePathname: () => navigation.pathname,
}));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn() } }));

beforeEach(() => {
  navigation.replace.mockReset();
  navigation.push.mockReset();
  navigation.refresh.mockReset();
  navigation.pathname = '/profile';
  logoutNavigation.mockReset();
  useAuthStore.getState().clearUser();
  useAuthStore.setState({ status: 'idle' });
  api.get.mockReset().mockResolvedValue(currentUserResponse());
  api.post.mockReset().mockResolvedValue({ status: 204 });
  // The actual browser check covers native dialog focus and Escape.
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const defaultContent = (
  <>
    <AuthControls />
    <AuthGuard>
      <p>Приватний профіль</p>
    </AuthGuard>
  </>
);

function renderApp(content: ReactNode = defaultContent) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const app = () => (
    <QueryClientProvider client={client}>
      <AuthProvider>{content}</AuthProvider>
    </QueryClientProvider>
  );
  const view = render(app());
  return { client, rerender: () => view.rerender(app()) };
}

async function openLogout() {
  await userEvent.click(await screen.findByRole('button', { name: 'Вийти з профілю' }));
}

describe('restored interface, shared guard and logout confirmation', () => {
  it('hides guest actions and private content until the initial check completes', async () => {
    const response = deferred<ReturnType<typeof currentUserResponse>>();
    api.get.mockReturnValueOnce(response.promise);
    renderApp();
    expect(screen.queryByRole('link', { name: 'Вхід' })).toBeNull();
    expect(screen.queryByText('Приватний профіль')).toBeNull();
    expect(navigation.replace).not.toHaveBeenCalled();
    await act(async () => response.resolve(currentUserResponse()));
    expect(await screen.findByRole('link', { name: 'Мій профіль: Марія' })).toBeTruthy();
    expect(screen.getByText('Приватний профіль')).toBeTruthy();
  });

  it('shows guest actions and redirects only after unauthorized refresh', async () => {
    api.get.mockRejectedValue(httpError(401));
    api.post.mockRejectedValueOnce(httpError(401));
    renderApp();
    expect(await screen.findByRole('link', { name: 'Вхід' })).toBeTruthy();
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith('/auth/login'));
    expect(api.post).toHaveBeenCalledExactlyOnceWith(
      '/auth/refresh',
      undefined,
      expect.any(Object),
    );
  });

  it('allows retrying a service failure through the existing AuthGuard', async () => {
    api.get.mockRejectedValueOnce(new Error('Network failed'));
    renderApp();
    await waitFor(() => expect(screen.getAllByRole('alert')).toHaveLength(2));
    expect(navigation.replace).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));
    expect(await screen.findByText('Приватний профіль')).toBeTruthy();
  });

  it('cancels logout without calling the API', async () => {
    renderApp();
    await openLogout();
    expect(screen.getByRole('dialog', { name: 'Ви точно хочете вийти?' })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Відмінити' }));
    await userEvent.click(screen.getByRole('button', { name: 'Відмінити' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('confirms once, clears private cache and navigates after logout', async () => {
    const { client } = renderApp();
    await openLogout();
    client.setQueryData(['private', 'articles'], ['private-data']);
    const response = deferred<object>();
    api.post.mockReturnValueOnce(response.promise);
    await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));
    expect((screen.getByRole('button', { name: 'Виходимо…' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    await act(async () => response.resolve({ status: 204 }));
    await waitFor(() => expect(logoutNavigation).toHaveBeenCalledOnce());
    expect(useAuthStore.getState()).toMatchObject({
      status: 'anonymous',
      user: null,
      isAuthenticated: false,
    });
    expect(client.getQueryCache().getAll()).toHaveLength(0);
    expect(api.post).toHaveBeenCalledExactlyOnceWith('/auth/logout', undefined, expect.any(Object));
  });

  it('keeps the user and an actionable error when logout fails', async () => {
    renderApp();
    await openLogout();
    api.post.mockRejectedValueOnce(httpError(503));
    await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(logoutNavigation).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));
    await waitFor(() => expect(logoutNavigation).toHaveBeenCalledOnce());
  });

  it('closes on dialog cancellation without logging out', async () => {
    renderApp();
    await openLogout();
    fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { bubbles: false, cancelable: true }),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('does not navigate or clear a newer identity after an old logout response', async () => {
    renderApp();
    await openLogout();
    const response = deferred<object>();
    api.post.mockReturnValueOnce(response.promise);
    await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));
    const nextUser = { ...user, _id: 'next-user', name: 'Новий користувач' };
    await act(async () => {
      useAuthStore.getState().setUser(nextUser);
      response.resolve({});
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(logoutNavigation).not.toHaveBeenCalled();
    expect(useAuthStore.getState().user).toEqual(nextUser);
  });

  it('revalidates on navigation and focus without duplicating concurrent checks', async () => {
    const app = renderApp();
    await screen.findByText('Приватний профіль');
    navigation.pathname = '/articles';
    app.rerender();
    await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
    const response = deferred<ReturnType<typeof currentUserResponse>>();
    api.get.mockReturnValueOnce(response.promise);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    fireEvent.focus(window);
    fireEvent.focus(window);
    expect(api.get).toHaveBeenCalledTimes(3);
    await act(async () => response.resolve(currentUserResponse()));
  });

  it('clears cached data when the current identity changes', async () => {
    const { client } = renderApp();
    await screen.findByText('Приватний профіль');
    client.setQueryData(['private', 'articles'], ['old-user-data']);
    await act(async () => useAuthStore.getState().setUser({ ...user, _id: 'other-user' }));
    expect(client.getQueryCache().getAll()).toHaveLength(0);
  });

  it('connects the shared store to the real Header controls and mobile menu', async () => {
    renderApp(<Header />);
    await waitFor(() =>
      expect(screen.getAllByRole('link', { name: 'Мій профіль: Марія' }).length).toBeGreaterThan(0),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Відкрити меню' }));
    expect(screen.getByRole('button', { name: 'Закрити меню' })).toBeTruthy();
    await act(async () => useAuthStore.getState().clearUser());
    expect(screen.queryByRole('link', { name: 'Мій профіль: Марія' })).toBeNull();
    expect(screen.getAllByRole('link', { name: 'Вхід' }).length).toBeGreaterThan(0);
  });
});

describe('compatibility with the current login and PR #12 registration forms', () => {
  it('accepts the real registration response and ignores an older unauthorized check', async () => {
    navigation.pathname = '/auth/register';
    const old = deferred<ReturnType<typeof currentUserResponse>>();
    api.get.mockReturnValueOnce(old.promise);
    api.post.mockResolvedValueOnce({ data: { message: 'Created', data: user } });
    renderApp(
      <>
        <RegistrationForm />
        <AuthControls />
      </>,
    );
    await userEvent.type(screen.getByLabelText(/Ім.*я та Прізвище/), 'Марія');
    await userEvent.type(screen.getByLabelText('Пошта*'), 'MARIA@example.com');
    await userEvent.type(screen.getByLabelText('Пароль*'), 'Validpass123!');
    await userEvent.click(screen.getByRole('button', { name: 'Зареєструватись' }));
    await waitFor(() => expect(navigation.push).toHaveBeenCalledWith('/profile'));
    expect(navigation.refresh).toHaveBeenCalledOnce();
    expect(api.post).toHaveBeenCalledWith('/auth/register', {
      name: 'Марія',
      email: 'maria@example.com',
      password: 'Validpass123!',
    });
    await act(async () => old.reject(httpError(401)));
    expect(useAuthStore.getState()).toMatchObject({
      user,
      isAuthenticated: true,
      status: 'authenticated',
    });
    expect(api.post).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'Мій профіль: Марія' })).toBeTruthy();
  });

  it('keeps the existing login contract and protects it from a stale anonymous check', async () => {
    navigation.pathname = '/auth/login';
    const old = deferred<ReturnType<typeof currentUserResponse>>();
    api.get.mockReturnValueOnce(old.promise);
    api.post.mockResolvedValueOnce({ data: { status: 200, message: 'Logged in', data: user } });
    renderApp(
      <>
        <LoginForm />
        <AuthControls />
      </>,
    );
    await userEvent.type(screen.getByLabelText('Пошта*'), 'MARIA@example.com');
    await userEvent.type(screen.getByLabelText('Пароль*'), 'Validpass123!');
    await userEvent.click(screen.getByRole('button', { name: 'Увійти' }));
    await waitFor(() => expect(navigation.push).toHaveBeenCalledWith('/profile'));
    await act(async () => old.reject(httpError(401)));
    expect(api.post).toHaveBeenCalledExactlyOnceWith('/auth/login', {
      email: 'maria@example.com',
      password: 'Validpass123!',
    });
    expect(useAuthStore.getState()).toMatchObject({ user, isAuthenticated: true });
  });
});
