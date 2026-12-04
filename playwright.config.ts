import { defineConfig, devices } from '@playwright/test';

const PORT = 3000;

export default defineConfig({
  testDir: 'tests/e2e',
  globalSetup: './tests/e2e/global-setup.ts',
  fullyParallel: false,
  // Dev-servern blir för långsam med flera samtidiga tester. I CI körs den byggda appen.
  workers: process.env.CI ? undefined : 1,
  retries: process.env.CI ? 1 : 0,
  // En nystartad dev-server kompilerar varje sida första gången den besöks.
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'sv-SE',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobil', use: { ...devices['Pixel 7'] }, testMatch: /kop\.spec/ },
  ],
  webServer: {
    // Lokalt återanvänds en redan startad `npm run dev`. I CI körs den byggda appen.
    command: process.env.CI ? 'npm run start:local' : 'npm run dev',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
