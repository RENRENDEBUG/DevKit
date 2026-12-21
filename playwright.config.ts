import { defineConfig, devices } from '@playwright/test';

type BrowserChannel = 'msedge' | 'chrome' | undefined;

/**
 * Local runs use Microsoft Edge by default. CI uses Playwright's bundled
 * Chromium unless a channel is explicitly requested.
 *
 * PW_CHANNEL overrides:
 *   msedge | edge  -> installed Microsoft Edge (local default)
 *   chrome         -> installed Google Chrome
 *   chromium       -> Playwright's bundled Chromium (CI default)
 */
function resolveBrowserChannel(): BrowserChannel {
  const requested = process.env.PW_CHANNEL?.trim().toLowerCase();
  if (!requested) return process.env.CI ? undefined : 'msedge';
  if (requested === 'msedge' || requested === 'edge') return 'msedge';
  if (requested === 'chrome') return 'chrome';
  if (requested === 'chromium' || requested === 'bundled' || requested === 'playwright') {
    return undefined;
  }
  throw new Error(
    `[DevKit] Unsupported PW_CHANNEL="${process.env.PW_CHANNEL}". Use "msedge" (default locally), "chrome", or "chromium".`,
  );
}

const browserChannel = resolveBrowserChannel();
const desktopDevice =
  browserChannel === 'msedge' ? devices['Desktop Edge'] : devices['Desktop Chrome'];

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    channel: browserChannel,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...desktopDevice },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
      // Tool interaction flows are covered on desktop; mobile is covered by
      // the responsive layout, navigation and overflow checks in app.spec.ts.
      testIgnore: /tools\.spec\.ts/,
    },
  ],
  webServer: {
    command: 'pnpm preview',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
