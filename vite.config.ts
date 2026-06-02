import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Dev server runs on 5173 — must match the redirect/web-origin URIs of the Keycloak client.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  // Vitest: component/unit tests with a mocked auth adapter.
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
});
