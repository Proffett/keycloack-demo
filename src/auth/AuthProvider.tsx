import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import keycloak from '../keycloak';
import type { KeycloakTokenClaims, UserProfile } from '../types';

export interface AuthContextValue {
  /** Keycloak.init() has resolved (success or failure). */
  initialized: boolean;
  authenticated: boolean;
  profile: UserProfile | null;
  /** True once a token refresh has failed — the SSO session is gone. */
  sessionExpired: boolean;
  login: () => void;
  logout: () => void;
  hasRole: (role: string) => boolean;
  /** Current access token (for calling protected backends). */
  token: string | undefined;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

// Proactively refresh this many seconds before the access token expires.
const REFRESH_MIN_VALIDITY = 30;
// How often to poll for refresh need.
const REFRESH_INTERVAL_MS = 20_000;

function buildProfile(claims: KeycloakTokenClaims | undefined): UserProfile | null {
  if (!claims) return null;
  const name =
    claims.name ||
    [claims.given_name, claims.family_name].filter(Boolean).join(' ') ||
    claims.preferred_username ||
    '';
  return {
    username: claims.preferred_username ?? '',
    name,
    email: claims.email ?? '',
    roles: claims.realm_access?.roles ?? [],
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initialized, setInitialized] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | undefined>(undefined);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Guard against React 18 StrictMode double-invoke re-initializing Keycloak.
  const didInit = useRef(false);

  const syncFromToken = useCallback(() => {
    setAuthenticated(keycloak.authenticated ?? false);
    setProfile(buildProfile(keycloak.tokenParsed as KeycloakTokenClaims | undefined));
    setToken(keycloak.token);
  }, []);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    // Token expired -> try silent refresh; on failure flag the session as gone.
    keycloak.onTokenExpired = () => {
      keycloak.updateToken(REFRESH_MIN_VALIDITY).then(syncFromToken).catch(() => {
        setSessionExpired(true);
      });
    };
    // Refresh token itself rejected (expired / revoked) — session can't be saved.
    keycloak.onAuthRefreshError = () => setSessionExpired(true);
    keycloak.onAuthLogout = () => {
      setAuthenticated(false);
      setProfile(null);
      setToken(undefined);
    };

    keycloak
      .init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
      })
      .then((auth) => {
        if (auth) syncFromToken();
        setInitialized(true);
      })
      .catch((err) => {
        console.error('Keycloak init failed', err);
        setInitialized(true);
      });
  }, [syncFromToken]);

  // Proactive refresh loop so the access token never silently expires mid-use.
  useEffect(() => {
    if (!authenticated) return;
    const id = window.setInterval(() => {
      keycloak
        .updateToken(REFRESH_MIN_VALIDITY)
        .then((refreshed) => {
          if (refreshed) syncFromToken();
        })
        .catch(() => setSessionExpired(true));
    }, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [authenticated, syncFromToken]);

  const login = useCallback(() => {
    setSessionExpired(false);
    keycloak.login();
  }, []);

  const logout = useCallback(() => {
    keycloak.logout({ redirectUri: window.location.origin });
  }, []);

  const hasRole = useCallback(
    (role: string) => keycloak.hasRealmRole(role),
    // tokenParsed changes are reflected via `token` state; re-evaluate on token change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token],
  );

  const value: AuthContextValue = {
    initialized,
    authenticated,
    profile,
    sessionExpired,
    login,
    logout,
    hasRole,
    token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
