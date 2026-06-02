// Subset of the Keycloak access-token claims this app reads.
export interface KeycloakTokenClaims {
  sub?: string;
  name?: string;
  preferred_username?: string;
  given_name?: string;
  family_name?: string;
  email?: string;
  email_verified?: boolean;
  realm_access?: { roles?: string[] };
  resource_access?: Record<string, { roles?: string[] }>;
}

export interface UserProfile {
  username: string;
  name: string;
  email: string;
  roles: string[];
}
