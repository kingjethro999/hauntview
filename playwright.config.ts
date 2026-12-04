import * as fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';
import { chromium, firefox, webkit } from 'playwright';

function hasExecutable(getPath: () => string): boolean {
  if (process.env.PLAYWRIGHT_ALL_BROWSERS === '1') {
    return true;
  }
  try {
    return fs.existsSync(getPath());
  } catch {
    return false;
  }
}

const projects = [
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
  },
  ...(hasExecutable(() => chromium.executablePath())
    ? [
        {
          name: 'mobile-chrome',
          use: { ...devices['Pixel 5'] },
        },
      ]
    : []),
  ...(hasExecutable(() => webkit.executablePath())
    ? [
        {
          name: 'webkit',
          use: { ...devices['Desktop Safari'] },
        },
        {
          name: 'mobile-safari',
          use: { ...devices['iPhone 14'] },
        },
      ]
    : []),
  ...(hasExecutable(() => firefox.executablePath())
    ? [
        {
          name: 'firefox',
          use: { ...devices['Desktop Firefox'] },
        },
      ]
    : []),
];

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
  },
  projects,
  webServer: {
    command: 'pnpm run dev',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
