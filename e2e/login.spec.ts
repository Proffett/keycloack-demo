import { test, expect, type Page } from '@playwright/test';

// Full OIDC login flow against a REAL Keycloak (started via `docker compose up`).
// Skipped automatically when Keycloak is not reachable so the suite stays green without Docker.

const KC_URL = process.env.VITE_KEYCLOAK_URL ?? 'http://localhost:8080';

async function keycloakUp(): Promise<boolean> {
  try {
    const res = await fetch(`${KC_URL}/realms/demo/.well-known/openid-configuration`);
    return res.ok;
  } catch {
    return false;
  }
}

async function login(page: Page, username: string, password: string) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Login' }).first().click();

  // Redirected to the Keycloak-hosted login form.
  await page.waitForURL(/\/realms\/demo\/protocol\/openid-connect\/auth/);
  await page.locator('#username').fill(username);
  await page.locator('#password').fill(password);
  await page.locator('#kc-login').click();

  // Back on the SPA, authenticated.
  await page.waitForURL('http://localhost:5173/**');
}

test.describe('Keycloak login flow', () => {
  test.skip(async () => !(await keycloakUp()), 'Keycloak not running (docker compose up)');

  test('alice (app-user role) sees profile and can open the protected route', async ({ page }) => {
    await login(page, 'alice', 'alice');

    // Profile parsed from the token (scoped to the page body — the name also appears in the masthead).
    const main = page.getByRole('main');
    await expect(main.getByText('Alice Example')).toBeVisible();
    await expect(main.getByText('alice@example.com')).toBeVisible();
    // The role renders as a PatternFly Label (list item) — scope to it to avoid the
    // "requires the app-user role" prose elsewhere on the page.
    await expect(page.getByRole('listitem').filter({ hasText: /^app-user$/ })).toBeVisible();

    // Protected route is accessible.
    await page.goto('/secure');
    await expect(page.getByText('Protected resource')).toBeVisible();
  });

  test('bob (no role) is denied the protected route', async ({ page }) => {
    await login(page, 'bob', 'bob');

    await expect(page.getByRole('main').getByText('Bob NoRole')).toBeVisible();

    await page.goto('/secure');
    await expect(page.getByText('Access denied')).toBeVisible();
    await expect(page.getByText('Protected resource')).toHaveCount(0);
  });

  test('logout returns to the unauthenticated home', async ({ page }) => {
    await login(page, 'alice', 'alice');
    await expect(page.getByRole('main').getByText('Alice Example')).toBeVisible();

    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page.getByText('You are not signed in')).toBeVisible();
  });
});
