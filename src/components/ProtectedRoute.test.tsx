import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProtectedRoute } from './ProtectedRoute';
import { renderWithAuth, profileFixture } from '../test/renderWithAuth';

const Secret = () => <div>secret content</div>;

describe('ProtectedRoute', () => {
  it('shows a spinner while auth is not initialized', () => {
    renderWithAuth(
      <ProtectedRoute role="app-user">
        <Secret />
      </ProtectedRoute>,
      { auth: { initialized: false } },
    );
    expect(screen.getByLabelText('Loading authentication state')).toBeInTheDocument();
    expect(screen.queryByText('secret content')).not.toBeInTheDocument();
  });

  it('prompts to log in when unauthenticated and calls login()', async () => {
    const { value } = renderWithAuth(
      <ProtectedRoute role="app-user">
        <Secret />
      </ProtectedRoute>,
      { auth: { authenticated: false } },
    );
    expect(screen.getByText('Authentication required')).toBeInTheDocument();
    expect(screen.queryByText('secret content')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(value.login).toHaveBeenCalledOnce();
  });

  it('denies access when authenticated but missing the required role', () => {
    renderWithAuth(
      <ProtectedRoute role="app-user">
        <Secret />
      </ProtectedRoute>,
      { auth: { authenticated: true, profile: profileFixture({ roles: [] }) } },
    );
    expect(screen.getByText('Access denied')).toBeInTheDocument();
    expect(screen.queryByText('secret content')).not.toBeInTheDocument();
  });

  it('renders children when authenticated and holding the role', () => {
    renderWithAuth(
      <ProtectedRoute role="app-user">
        <Secret />
      </ProtectedRoute>,
      { auth: { authenticated: true, profile: profileFixture({ roles: ['app-user'] }) } },
    );
    expect(screen.getByText('secret content')).toBeInTheDocument();
  });

  it('requires only authentication when no role is specified', () => {
    renderWithAuth(
      <ProtectedRoute>
        <Secret />
      </ProtectedRoute>,
      { auth: { authenticated: true, profile: profileFixture({ roles: [] }) } },
    );
    expect(screen.getByText('secret content')).toBeInTheDocument();
  });
});
