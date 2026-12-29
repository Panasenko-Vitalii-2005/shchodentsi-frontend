# Щоденці — Frontend

Командний Fullstack-проєкт GoIT.
Платформа для створення, публікації та читання особистих історій.

## Technology Stack

- Next.js 15 (App Router)
- React
- TypeScript
- CSS Modules
- Axios
- TanStack Query
- Zustand
- Formik
- Yup
- Modern Normalize
- ESLint
- Prettier

## Requirements

Use a Node.js version matching `^22.22.2 || ^24.15.0 || >=26.0.0`:

| Node.js release line | Minimum version |
| -------------------- | --------------- |
| 22.x                 | 22.22.2         |
| 24.x                 | 24.15.0         |
| 26 or later          | 26.0.0          |

These requirements match the locked test dependencies `jsdom@31.3.0` and
`w3c-xmlserializer@6.0.0`. Node.js 22.20.0 is not supported and reports
`EBADENGINE` during installation. Check `node --version` and update Node.js
before running `npm ci`; Node.js 23.x and 25.x are outside the supported range.

## Getting Started

Install dependencies:

```bash
npm ci
```

Create a local environment file:

```powershell
Copy-Item .env.template .env
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Available Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — production server
- `npm run format` — format source files
- `npm run format:check` — check formatting
- `npm test` — session proxy, auth state and user interface tests

## Project Structure

- `app/(public)` — public pages
- `app/(auth)` — authentication pages
- `app/(private)` — pages intended for authenticated users
- `app/api` — internal API route handlers
- `components` — React components
- `lib` — API clients and utilities
- `hooks` — custom hooks
- `stores` — Zustand stores
- `types` — TypeScript types

## Environment Variables

See `.env.template` for required environment variables.

Do not commit `.env` or other files containing secrets.

## Development Status

Session restoration and logout are implemented. The app checks `/api/users/me`
on initial load, navigation and window focus. It restores the user in Zustand
without storing credentials or a persisted authentication flag in localStorage.
Private page content waits for this check; service failures show a retry action
instead of signing the user out. Header controls reflect the actual session.

Logout requires confirmation and uses the shared store action. The existing
proxies forward backend cookie changes; refresh is performed once in the store,
not repeated by another server proxy. Successful logout clears the user and
React Query cache and opens the home page. A service failure offers retry.

See [session integration](docs/auth-session.md) for the API contract and the
integration points for the current login/register forms and shared AuthUser type.

## Deployment

Target platform: Vercel.
