import type { ReactElement, ReactNode } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '../auth/AuthProvider';
import type { UserProfile } from '../types';

// Mocked keycloak adapter state — the unit tests drive UI behavior through this,
// never touching real keycloak-js or a Keycloak server.
export function makeAuth(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  const roles = overrides.profile?.roles ?? [];
  return {
    initialized: true,
    authenticated: false,
    profile: null,
    sessionExpired: false,
    token: undefined,
    login: vi.fn(),
    logout: vi.fn(),
    hasRole: (role: string) => roles.includes(role),
    ...overrides,
  };
}

export function profileFixture(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    username: 'alice',
    name: 'Alice Example',
    email: 'alice@example.com',
    roles: ['app-user'],
    ...overrides,
  };
}

interface RenderOptions {
  auth?: Partial<AuthContextValue>;
  route?: string;
}

export function renderWithAuth(ui: ReactElement, { auth = {}, route = '/' }: RenderOptions = {}) {
  const value = makeAuth(auth);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
    </AuthContext.Provider>
  );
  return { value, ...render(ui, { wrapper }) };
}
