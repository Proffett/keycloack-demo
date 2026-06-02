import { test, expect } from '@playwright/test';

// These tests assume Keycloak is NOT running. The app must initialize keycloak-js with
// check-sso, fail gracefully (unreachable server), and render the unauthenticated UI.

test.describe('Unauthenticated app', () => {
  test('renders home with title and Login (does not crash when Keycloak is down)', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Keycloak Demo');

    // Masthead brand and at least one Login button render once init() settles.
    await expect(page.getByRole('link', { name: 'Keycloak Demo' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' }).first()).toBeVisible();

    // Home explains the unauthenticated state.
    await expect(page.getByText('You are not signed in')).toBeVisible();
  });

  test('protected /secure is gated when not authenticated', async ({ page }) => {
    await page.goto('/secure');

    // ProtectedRoute shows the auth-required empty state instead of the secure content.
    await expect(page.getByText('Authentication required')).toBeVisible();
    await expect(page.getByText('Protected resource')).toHaveCount(0);
  });

  test('masthead brand links back to home', async ({ page }) => {
    await page.goto('/secure');
    await page.getByRole('link', { name: 'Keycloak Demo' }).click();
    await expect(page).toHaveURL('http://localhost:5173/');
    await expect(page.getByText('You are not signed in')).toBeVisible();
  });

  test('clicking Login redirects to the Keycloak authorization endpoint', async ({ page }) => {
    await page.goto('/');

    // keycloak-js builds an OIDC auth URL toward VITE_KEYCLOAK_URL. The navigation will fail
    // (server down) but the URL must target the realm's authorization endpoint with PKCE.
    const navigation = page
      .waitForRequest(
        (req) =>
          req.url().includes('/realms/demo/protocol/openid-connect/auth') &&
          req.url().includes('code_challenge'),
        { timeout: 15_000 },
      )
      .catch(() => null);

    await page.getByRole('button', { name: 'Login' }).first().click();
    const request = await navigation;
    expect(request, 'expected a redirect to the Keycloak auth endpoint with PKCE').not.toBeNull();
  });
});
