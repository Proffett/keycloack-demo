import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Home } from './Home';
import { renderWithAuth, profileFixture } from '../test/renderWithAuth';

describe('Home', () => {
  it('shows the login prompt when unauthenticated and calls login()', async () => {
    const { value } = renderWithAuth(<Home />, { auth: { authenticated: false } });
    expect(screen.getByText(/You are not signed in/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(value.login).toHaveBeenCalledOnce();
  });

  it('renders the profile and link to the protected page when authenticated', () => {
    renderWithAuth(<Home />, {
      auth: { authenticated: true, profile: profileFixture() },
    });
    expect(screen.getByText('Alice Example')).toBeInTheDocument();
    expect(screen.getByText('alice@example.com')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to protected page' })).toBeInTheDocument();
  });
});
