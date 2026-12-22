# Session restoration and logout

## Server contract

Set `API_URL` in the local `.env` file to the backend origin, for example
`http://localhost:3001`. Do not include `/api` in this value. Never put database
credentials in the frontend environment.

The frontend provides two same-origin routes:

- `GET /api/users/me` forwards the HttpOnly auth cookies to backend `GET /api/users/me`.
- `POST /api/auth/logout` revokes the backend session via `POST /api/auth/logout`.

When either backend request returns `401` and a refresh cookie exists, the proxy
calls `POST /api/auth/refresh` once and retries with the new cookies. Both rotated
cookies are forwarded to the browser. The backend must use `accessToken` and
`refreshToken` cookies and return the user as `{ status, message, data }`.
Backend logout responds with `204`.

An invalid/expired refresh session clears the browser cookies. An already absent
session counts as a successful logout. Network failures and backend `5xx` responses
are errors, not successful logouts, and do not erase otherwise valid cookies.
Responses are not cached. Logout POSTs reject a different Origin.

## Client integration

`AuthProvider` lives inside the existing React Query provider. It checks the session
on page load, navigation and window focus. Simultaneous checks are deduplicated.
Auth status starts as `checking`, not `anonymous`, so guest controls do not flash
while a signed-in user is being restored. A failed network check has a separate
`error` state with retry controls.

The Zustand store is `stores/authStore.ts`. It stores only the returned user and
the current check status, without persisting session tokens or an auth flag.

Login/register owners should update this store after a successful response and
before navigating:

```tsx
useAuthStore.getState().setUser(response.data);
router.push('/profile');
```

Here `response` is the parsed API envelope `{ status, message, data: user }`.
For Axios use the parsed `axiosResponse.data` envelope. Alternatively, await
`useAuthStore.getState().restoreSession()` after cookies are set. Their proxies
must forward both backend Set-Cookie headers to the browser. The session check
on navigation also supports forms which currently only redirect after success.

`RequireAuth` gates private page content until the session check finishes.
It is a client UI guard; backend endpoints must still enforce authorization,
and private server-side data must be checked before being fetched or rendered.

`AuthControls` and `LogoutButton` integrate with both header variants for normal
navigation (desktop and mobile menu). The simplified `variant="auth"` header
remains unchanged. The confirmation dialog is portaled to the document body,
so closing the mobile menu cannot hide the dialog or make it inert.

Successful logout invalidates pending checks, clears the user and query cache,
and loads a fresh public document at `/`, discarding the private App Router cache.
Changing users or losing authorization
also clears the old user's query cache. Network failures preserve session state
and keep the confirmation dialog open with a retryable error.

## Verification

`npm test` covers restoration, no guest/private-content flash during the initial
check, invalid sessions, refresh cookie rotation, error handling, logout
confirmation/cancellation, cache clearing and stale in-flight requests.
It uses mocked backend responses and does not connect to MongoDB.

For a live integration check:

1. Start the backend with working development MongoDB access and this frontend
   with `API_URL` pointing to it. Backend refresh/logout must be implemented.
2. Log in using the login owner's form/proxy, forwarding both auth cookies.
3. Open `/profile`, reload it and verify the same user remains visible.
4. Expire the access token of that test session in the development database,
   keep refresh valid and reload. The user should remain signed in and both
   cookies should rotate.
5. Open logout confirmation and cancel it. The user should remain signed in.
6. Confirm logout. The app should show guest controls and return to `/`.
7. Reload `/profile`; it should redirect to `/auth/login`. Verify the test
   session was removed from the backend and both browser cookies were cleared.

Use only a disposable development account and remove its test records afterward.
