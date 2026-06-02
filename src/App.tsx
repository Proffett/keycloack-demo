import type { CSSProperties } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import {
  Page,
  PageSection,
  Masthead,
  MastheadMain,
  MastheadBrand,
  MastheadContent,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
  Button,
  Bullseye,
  Spinner,
  Alert,
  AlertActionLink,
} from '@patternfly/react-core';
import { useAuth } from './auth/AuthProvider';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { Secure } from './pages/Secure';

const REQUIRED_ROLE = import.meta.env.VITE_REQUIRED_ROLE;

function Header() {
  const { authenticated, profile, login, logout } = useAuth();
  return (
    <Masthead>
      <MastheadMain>
        <MastheadBrand>
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none', fontWeight: 700 }}>
            Keycloak Demo
          </Link>
        </MastheadBrand>
      </MastheadMain>
      <MastheadContent>
        <Toolbar isFullHeight>
          <ToolbarContent>
            <ToolbarItem align={{ default: 'alignEnd' }}>
              {authenticated ? (
                <>
                  <span style={{ marginRight: 16 }}>
                    {profile?.name || profile?.username}
                  </span>
                  <Button variant="secondary" onClick={logout}>
                    Logout
                  </Button>
                </>
              ) : (
                <Button variant="primary" onClick={login}>
                  Login
                </Button>
              )}
            </ToolbarItem>
          </ToolbarContent>
        </Toolbar>
      </MastheadContent>
    </Masthead>
  );
}

export default function App() {
  const { initialized, sessionExpired, login } = useAuth();

  if (!initialized) {
    return (
      <Bullseye>
        <Spinner aria-label="Initializing Keycloak" />
      </Bullseye>
    );
  }

  // Keep content readable on wide screens — centered, constrained width.
  const container: CSSProperties = { maxWidth: 880, marginInline: 'auto', width: '100%' };

  return (
    <Page masthead={<Header />}>
      {sessionExpired && (
        <PageSection>
          <div style={container}>
            <Alert
              variant="warning"
              title="Your session has expired"
              actionLinks={<AlertActionLink onClick={login}>Sign in again</AlertActionLink>}
            >
              The login session could not be refreshed. Please sign in again to continue.
            </Alert>
          </div>
        </PageSection>
      )}
      <PageSection>
        <div style={container}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/secure"
              element={
                <ProtectedRoute role={REQUIRED_ROLE}>
                  <Secure />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </PageSection>
    </Page>
  );
}
