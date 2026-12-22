// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuthControls from '@/components/AuthControls/AuthControls';
import AuthProvider from '@/components/AuthProvider/AuthProvider';
import RequireAuth from '@/components/RequireAuth/RequireAuth';
import { useAuthStore } from '@/stores/authStore';

const navigation = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
const logoutNavigation = vi.hoisted(() => vi.fn());
vi.mock('@/lib/navigation', () => ({ navigateAfterLogout: logoutNavigation }));
vi.mock('next/navigation', () => ({ useRouter: () => navigation, usePathname: () => '/profile' }));
const fetchMock = vi.fn<typeof fetch>();
const user = {
  _id: 'user-1',
  name: 'Марія',
  email: 'maria@example.com',
  avatarUrl: '',
  savedArticles: [],
  createdAt: '',
  updatedAt: '',
};

beforeEach(() => {
  fetchMock.mockReset();
  navigation.replace.mockReset();
  navigation.refresh.mockReset();
  logoutNavigation.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  useAuthStore.getState().clearSession();
  useAuthStore.setState({ status: 'checking' });
  // jsdom has no native dialog implementation; the browser check covers it.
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
  vi.unstubAllGlobals();
});

function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <AuthControls />
        <RequireAuth>
          <p>Приватний профіль</p>
        </RequireAuth>
      </AuthProvider>
    </QueryClientProvider>,
  );
  return client;
}

describe('restored user interface and logout', () => {
  it('hides guest actions and private content until the session check completes', async () => {
    let resolve!: (value: Response) => void;
    fetchMock.mockReturnValueOnce(
      new Promise<Response>((done) => {
        resolve = done;
      }),
    );
    renderApp();
    expect(screen.queryByRole('link', { name: 'Вхід' })).toBeNull();
    expect(screen.queryByText('Приватний профіль')).toBeNull();
    expect(navigation.replace).not.toHaveBeenCalled();
    await act(async () => {
      resolve(Response.json({ data: user }));
    });
    expect(await screen.findByRole('link', { name: 'Мій профіль: Марія' })).toBeTruthy();
    expect(screen.getByText('Приватний профіль')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Вхід' })).toBeNull();
  });

  it('shows guest actions and redirects only after an unauthorized response', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
    renderApp();
    expect(await screen.findByRole('link', { name: 'Вхід' })).toBeTruthy();
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith('/auth/login'));
  });

  it('allows retrying a failed check without treating a network error as logout', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network failed'));
    renderApp();
    expect(await screen.findAllByRole('alert')).toHaveLength(2);
    expect(navigation.replace).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(Response.json({ data: user }));
    await userEvent.click(screen.getByRole('button', { name: 'Повторити перевірку' }));
    expect(await screen.findByText('Приватний профіль')).toBeTruthy();
  });

  it('cancels logout without making a POST request', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ data: user }));
    renderApp();
    await userEvent.click(await screen.findByRole('button', { name: 'Вийти з профілю' }));
    expect(screen.getByRole('dialog', { name: 'Ви точно хочете вийти?' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Відмінити' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('confirms logout once, clears private cache and replaces the route', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ data: user }));
    const client = renderApp();
    await userEvent.click(await screen.findByRole('button', { name: 'Вийти з профілю' }));
    client.setQueryData(['private', 'articles'], ['private-data']);
    let resolve!: (value: Response) => void;
    fetchMock.mockReturnValueOnce(
      new Promise<Response>((done) => {
        resolve = done;
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));
    expect((screen.getByRole('button', { name: 'Виходимо…' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    await act(async () => {
      resolve(new Response(null, { status: 204 }));
    });
    await waitFor(() => expect(logoutNavigation).toHaveBeenCalledOnce());
    expect(useAuthStore.getState()).toMatchObject({ status: 'anonymous', user: null });
    expect(client.getQueryCache().getAll()).toHaveLength(0);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('keeps the user signed in and displays an error if logout fails', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ data: user }));
    renderApp();
    await userEvent.click(await screen.findByRole('button', { name: 'Вийти з профілю' }));
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }));
    await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('closes the confirmation dialog on Escape without logging out', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ data: user }));
    renderApp();
    await userEvent.click(await screen.findByRole('button', { name: 'Вийти з профілю' }));
    fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { bubbles: false, cancelable: true }),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
