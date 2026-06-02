import { defineConfig, devices } from '@playwright/test';

// E2E tests run against the Vite dev server. They cover the unauthenticated UX and
// route-gating, which are fully deterministic client-side and do NOT require a running
// Keycloak server (init('check-sso') resolves as "not authenticated" when KC is unreachable).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  // With Keycloak unreachable, init('check-sso') resolves only after the silent-iframe
  // timeout (~10s), so the app shows a Spinner until then. Give assertions room for that.
  expect: { timeout: 20_000 },
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
