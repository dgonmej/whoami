/*
 * Site tests with Playwright (DG-46): npm run test:e2e
 * Builds with the local data (without the API) and tests the built version with «astro preview».
 * Browser: WebKit (Safari's). The first time: npx playwright install webkit
 */
import { defineConfig, devices } from '@playwright/test';

const PORT = 4421; // different from the dev one (4321), so they don't clash if it is running

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'webkit', use: { ...devices['Desktop Safari'] } }],
  webServer: {
    command: `npm run build && npx astro preview --ignore-lock --port ${PORT}`,
    env: { CONTENT_API: 'off' },
    url: `http://localhost:${PORT}/`,
    // Always the freshly built version
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
