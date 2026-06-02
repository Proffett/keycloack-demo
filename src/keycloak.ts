import Keycloak from 'keycloak-js';

// Single shared Keycloak instance for the whole app.
// Created once at module load; initialized inside AuthProvider.
const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL,
  realm: import.meta.env.VITE_KEYCLOAK_REALM,
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
});

export default keycloak;
