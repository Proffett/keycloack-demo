import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Profile } from './Profile';
import { profileFixture } from '../test/renderWithAuth';

describe('Profile', () => {
  it('renders name, username, email and role claims', () => {
    render(<Profile profile={profileFixture({ roles: ['app-user', 'viewer'] })} />);
    expect(screen.getByText('Alice Example')).toBeInTheDocument();
    expect(screen.getByText('alice')).toBeInTheDocument();
    expect(screen.getByText('alice@example.com')).toBeInTheDocument();
    expect(screen.getByText('app-user')).toBeInTheDocument();
    expect(screen.getByText('viewer')).toBeInTheDocument();
  });

  it('shows a dash placeholder when there are no roles', () => {
    render(<Profile profile={profileFixture({ roles: [] })} />);
    // Roles cell falls back to an em dash.
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
  });
});
