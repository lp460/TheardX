import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/translation-real',
  timeout: 600_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4174' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'npm run dev:web -- --host 127.0.0.1 --port 4174 --strictPort',
    env: { VITE_THEARDX_LOCAL_TRANSLATION: '1' },
    url: 'http://127.0.0.1:4174',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
