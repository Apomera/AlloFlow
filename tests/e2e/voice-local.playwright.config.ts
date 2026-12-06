import { defineConfig, devices } from '@playwright/test';

const port = process.env.VOICE_LOCAL_PORT || '3002';

export default defineConfig({
  testDir: '.',
  outputDir: 'test-results/voice-local',
  testMatch: ['38-voice-access-local-app.spec.ts', '39-voice-access-creator-flow.spec.ts'],
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: 'list',
  timeout: 300_000,
  expect: { timeout: 30_000 },
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${port}`,
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    navigationTimeout: 90_000,
    actionTimeout: 30_000,
  },
  webServer: {
    // The full-app harness avoids CRA's premature-ready development port.
    command: 'node full-pack-app-server.cjs',
    url: `http://127.0.0.1:${port}/__health`,
    timeout: 1_200_000,
    reuseExistingServer: false,
    env: { PORT: port, NODE_OPTIONS: '--max-old-space-size=8192' },
  },
});
