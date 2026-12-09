import { defineConfig } from '@playwright/test';

// Browser automation for critical workflows (drag, modal focus, offline
// reload, backup payload). Unit tests under src/ remain the fast default
// suite (`bun test`); these run against the production build via
// `bun run test:e2e`.
export default defineConfig({
  testDir: './e2e',
  timeout: 45000,
  workers: 1,
  reporter: 'line',
  use: {
    baseURL: 'http://127.0.0.1:4199',
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
    serviceWorkers: 'allow',
  },
  webServer: {
    command: 'bun run build && bun run preview --port 4199 --host 127.0.0.1',
    url: 'http://127.0.0.1:4199',
    reuseExistingServer: false,
    timeout: 180000,
  },
});
