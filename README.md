# Keycloak Demo

React + TypeScript + Vite SPA that authenticates against Keycloak using Authorization Code
Flow with PKCE ([keycloak-js](https://www.npmjs.com/package/keycloak-js)).

## Features

- keycloak-js init with `onLoad: 'check-sso'` and `pkceMethod: 'S256'`.
- Login / Logout buttons. After login the profile (name, email, realm roles) is read from the
  access token.
- Protected route `/secure`, available only to users with the `app-user` realm role.
- Access-token refresh via `updateToken` (periodic check plus `onTokenExpired`).
- Expired-session handling: a warning banner with a re-login action when refresh fails.
- UI built with PatternFly.

## Prerequisites

- Node.js 18+
- pnpm 9+ (`npm i -g pnpm` or `corepack enable`)
- Docker (for the bundled Keycloak)

## Quick start

```bash
# 1. Start Keycloak with the pre-imported `demo` realm
pnpm kc

# 2. In a second terminal: install deps and copy env
pnpm install && cp .env.example .env

# 3. Run the SPA
pnpm dev
```

Open http://localhost:5173 and log in.

The SPA must run on port 5173, since that is the redirect URI registered for the `demo-spa`
client. `strictPort` is enabled, so Vite fails instead of falling back to another port. If 5173
is taken: `lsof -ti:5173 | xargs kill -9`.

### Credentials

App login (at http://localhost:5173):

- `alice` / `alice` — has the `app-user` role, can open `/secure`.
- `bob` / `bob` — no role, gets access denied on `/secure`.

Keycloak admin console (at http://localhost:8080/admin, realm `master`):

- `admin` / `admin` — manages the Keycloak server, not an app login.

## Tests

### Unit / component (Vitest + Testing Library)

```bash
pnpm test          # run once
pnpm test:watch    # watch mode
```

No Docker or Keycloak needed. Components are rendered against a mocked auth context
([src/test/renderWithAuth.tsx](src/test/renderWithAuth.tsx)) that sets authentication status,
roles, token claims, and `login`/`logout` spies. Covers
[ProtectedRoute](src/components/ProtectedRoute.test.tsx) role gating,
[Profile](src/components/Profile.test.tsx) claim rendering, and
[Home](src/pages/Home.test.tsx) login flow.

### End-to-end (Playwright)

```bash
pnpm exec playwright install chromium   # once
pnpm test:e2e
```

- [e2e/app.spec.ts](e2e/app.spec.ts) runs without Keycloak: anonymous UI, `/secure` gating,
  masthead navigation, and the Login redirect to the authorization endpoint with a PKCE
  `code_challenge`.
- [e2e/login.spec.ts](e2e/login.spec.ts) runs the full login flow against Keycloak (start it
  with `pnpm kc` first): `alice` sees her profile and opens `/secure`, `bob` is denied, logout
  returns home. Skipped when Keycloak is down.

## Configuration

Env vars live in `.env` (copy from `.env.example`). Only `VITE_`-prefixed ones reach the client.

```ini
VITE_KEYCLOAK_URL=http://localhost:8080   # Keycloak base URL
VITE_KEYCLOAK_REALM=demo                  # realm name
VITE_KEYCLOAK_CLIENT_ID=demo-spa          # public client, PKCE enabled
VITE_REQUIRED_ROLE=app-user               # realm role required for /secure
```

To use an existing Keycloak instead of the bundled one, edit `.env` and give the client
`http://localhost:5173/*` in Valid redirect URIs, `http://localhost:5173` in Web origins, and
PKCE method `S256`.

## Project layout

```
src/
  keycloak.ts              # shared Keycloak instance
  auth/AuthProvider.tsx    # init, token refresh, session-expiry, useAuth() hook
  components/
    ProtectedRoute.tsx     # role-gated route wrapper
    Profile.tsx            # profile card (name/email/roles)
  pages/
    Home.tsx               # login + profile
    Secure.tsx             # protected resource
  App.tsx                  # layout, masthead, routes, expired-session alert
keycloak/realm-export.json # imported realm, client, role, test users
docker-compose.yml         # Keycloak dev server
public/silent-check-sso.html
```
