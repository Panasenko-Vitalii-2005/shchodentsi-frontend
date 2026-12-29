# Session restoration and logout

## Shared infrastructure

This feature extends the authentication infrastructure already merged in PR #3
and the registration flow from PR #12. It uses `AuthUser` from `types/auth.ts`,
`apiClient`, the existing `AuthGuard`, and the existing authentication API routes.
There is no second User model, private-page guard or server refresh proxy.

Set `API_URL` to the backend origin, for example `http://localhost:3001`, without
an `/api` suffix. The shared `proxyRequest` forwards requests to backend `/api`
endpoints, forwards all Set-Cookie headers and disables response caching.

The existing routes remain unchanged from dev:

- `GET /api/users/me`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `POST /api/auth/login` and `POST /api/auth/register`

Cookie creation, rotation and deletion belong to the backend. The common proxy
forwards those headers to the browser. The browser sends the HttpOnly cookies
through the shared Axios client; application code does not read or persist tokens.

## Shared store contract

`useAuthStore` keeps the public contract used by the rest of the application:

- `user: AuthUser | null`, `isAuthenticated` and `status`.
- `setUser(AuthUser)`, `clearUser()`, `logout()` and `restoreSession()`.
- Existing statuses: `idle`, `loading`, `authenticated`, `anonymous`, `error`.

`error` supplies a retryable session-check message. Optional
`restoreSession({ force: true })` allows navigation/focus revalidation; ordinary
`restoreSession()` still only starts an idle or failed check, as in dev.

The single refresh mechanism stays in the store: an initial 401 causes one
`POST /auth/refresh` and one retry of the original request. A second 401 ends the
local session. Network errors and service failures are not treated as logout.
The server proxy does not repeat this refresh sequence.

Concurrent restoration calls share a request, and concurrent logout calls share
one logout. Identity changes cancel outstanding requests and invalidate their
results. An earlier user check cannot overwrite a newer login, and an earlier
logout cannot clear a newer identity. Checks are suspended while logout is pending.
The store does not persist the authentication flag or credentials in localStorage.

## UI integration

`AuthProvider` lives inside the existing React Query provider, alongside the
existing Toaster. It checks the session on initial load, navigation and visible
window focus. It clears the old user's query cache when the identity changes.

Initial `idle`/`loading` states hide guest actions and private content. Service
errors show retry controls, preserve the last known user and do not redirect to
login. The shared `AuthGuard` redirects only a confirmed anonymous session.

Both existing login and registration forms can keep their current calls:

```tsx
const response = await loginUser(payload); // Or registerUser(payload).
useAuthStore.getState().setUser(response.data);
router.push('/profile');
```

The response is the parsed API envelope with a shared AuthUser in `data`.
No alternate form API, store or refresh implementation is required.

Header uses the shared `isAuthenticated` flag. AuthControls and LogoutButton work
on desktop and in the mobile menu; the simplified auth-page header is retained.
ConfirmModal uses a native dialog portaled to the document body, so closing the
mobile menu does not hide the confirmation or make it inert.

LogoutButton calls the shared `logout()` action. Cancellation sends no request.
A service failure retains the user and leaves a retryable error in the dialog.
Success clears user/query state and loads a fresh public document at `/`,
discarding the private App Router cache. A canceled operation from an older
identity does not redirect the newer login.

## Verification

`npm test` covers the shared store contract, bounded refresh, cancellation and
stale responses; the existing API proxies and cookie forwarding; ConfirmModal,
Header, AuthGuard, query-cache clearing; and the actual login/registration forms.
Tests use mocked HTTP responses and do not connect to a real account or database.

The production frontend was also exercised against a disposable local HTTP
backend with a clean browser profile. Ten scenarios covered both current forms,
reload, access/refresh cookie rotation, refresh-only restoration, service failure
and retry, mobile confirmation/focus/Escape, failed and successful logout,
private redirects, and expired-access logout. These checks use test doubles,
not the deployed backend or MongoDB.

Before merge, verify the deployed frontend with a disposable development account:

1. Register and log in through the current forms, then open and reload `/profile`.
2. Verify the same identity appears, including the authenticated mobile menu.
3. With valid refresh cookies but expired/missing access, reload and verify one
   refresh followed by the current-user retry and rotated browser cookies.
4. Cancel logout, then confirm it. Confirm the guest header and `/` navigation.
5. Confirm the backend revoked that test session and forwarded cookie deletions.
6. Reload a private page and confirm the redirect to `/auth/login`.
7. Check service failures separately: they should offer retry without claiming
   successful logout or silently clearing a known identity.

The team lead confirmed successful real-backend/database verification of this
implementation in the [PR #5 review](https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend/pull/5#issuecomment-8171139384).
Repeat the integration checklist when the authentication flow or backend changes.
