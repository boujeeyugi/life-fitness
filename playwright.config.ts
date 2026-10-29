// QA suite: e2e (Chromium + a WebKit subset tagged @webkit) and the visual matrix. Runs against `astro preview`.
import { defineConfig, devices } from '@playwright/test';

const desktop = { viewport: { width: 1280, height: 800 } };

export default defineConfig({
  testDir: 'tests',
  outputDir: '.qa/test-results',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 0,
  reporter: [['list'], ['html', { outputFolder: '.qa/report', open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4321', locale: 'ro-MD', trace: 'retain-on-failure' },
  webServer: {
    command: 'npx astro preview --port 4321 --host 127.0.0.1',
    url: 'http://127.0.0.1:4321/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'e2e-chromium', testMatch: 'e2e/**/*.spec.ts', use: { ...devices['Desktop Chrome'], ...desktop } },
    { name: 'e2e-webkit', testMatch: 'e2e/**/*.spec.ts', grep: /@webkit/, use: { ...devices['Desktop Safari'], ...desktop } },
    { name: 'visual-chromium', testMatch: 'visual/**/*.spec.ts', grepInvert: /@webkit-only/, use: { ...devices['Desktop Chrome'] } },
    { name: 'visual-webkit', testMatch: 'visual/**/*.spec.ts', grep: /@webkit/, use: { ...devices['Desktop Safari'] } },
  ],
});
