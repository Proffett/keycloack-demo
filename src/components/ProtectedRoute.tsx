import type { ReactNode } from 'react';
import {
  Bullseye,
  Spinner,
  EmptyState,
  EmptyStateBody,
  EmptyStateActions,
  EmptyStateFooter,
  Button,
} from '@patternfly/react-core';
import { useAuth } from '../auth/AuthProvider';

interface ProtectedRouteProps {
  /** Realm role required to view the route. Omit to require only authentication. */
  role?: string;
  children: ReactNode;
}

export function ProtectedRoute({ role, children }: ProtectedRouteProps) {
  const { initialized, authenticated, hasRole, login } = useAuth();

  if (!initialized) {
    return (
      <Bullseye>
        <Spinner aria-label="Loading authentication state" />
      </Bullseye>
    );
  }

  if (!authenticated) {
    return (
      <EmptyState titleText="Authentication required" headingLevel="h2">
        <EmptyStateBody>You must sign in to view this page.</EmptyStateBody>
        <EmptyStateFooter>
          <EmptyStateActions>
            <Button variant="primary" onClick={login}>
              Login
            </Button>
          </EmptyStateActions>
        </EmptyStateFooter>
      </EmptyState>
    );
  }

  if (role && !hasRole(role)) {
    return (
      <EmptyState titleText="Access denied" headingLevel="h2" status="danger">
        <EmptyStateBody>
          This page requires the <strong>{role}</strong> realm role, which your account does
          not have.
        </EmptyStateBody>
      </EmptyState>
    );
  }

  return <>{children}</>;
}
