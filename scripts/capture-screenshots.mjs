/**
 * Capture real browser screenshots for visual QA and documentation.
 *
 * Usage:
 *   node scripts/capture-screenshots.mjs [baseURL]
 *
 * Uses installed Microsoft Edge by default. Override with PW_CHANNEL:
 *   msedge | edge  -> Microsoft Edge (default)
 *   chrome         -> Google Chrome
 *   chromium       -> Playwright's bundled Chromium
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const baseURL = process.argv[2] ?? process.env.DEVKIT_URL ?? 'http://127.0.0.1:5173';
const outDir = 'docs/screenshots';

const requestedChannel = (process.env.PW_CHANNEL ?? '').trim().toLowerCase();
let browserChannel;
if (!requestedChannel || requestedChannel === 'msedge' || requestedChannel === 'edge') {
  browserChannel = 'msedge';
} else if (requestedChannel === 'chrome') {
  browserChannel = 'chrome';
} else if (['chromium', 'bundled', 'playwright'].includes(requestedChannel)) {
  browserChannel = undefined;
} else {
  throw new Error(
    `[DevKit] Unsupported PW_CHANNEL="${process.env.PW_CHANNEL}". Use "msedge" (default), "chrome", or "chromium".`,
  );
}
const channelName = browserChannel ?? 'chromium (bundled)';

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: browserChannel });
console.log(`Browser: ${channelName} ${browser.version()}`);
const errors = [];

async function newPage(viewport) {
  const context = await browser.newContext({
    viewport,
    colorScheme: 'dark',
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return { context, page };
}

async function prepare(page, path = '/') {
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('devkit-theme', 'dark');

    // Visual-QA seed data so the populated workspace panels can be reviewed in
    // screenshots. The application itself always starts empty for real users.
    const now = Date.now();
    localStorage.setItem(
      'devkit-preferences',
      JSON.stringify({
        favorites: ['uuid-generator', 'json-validator', 'color-converter', 'http-status', 'hash-generator'],
        recent: ['json-formatter', 'regex-tester', 'base64', 'uuid-generator', 'timestamp-converter'],
        recentUsedAt: {
          'json-formatter': now - 2 * 60_000,
          'regex-tester': now - 5 * 60_000,
          base64: now - 10 * 60_000,
          'uuid-generator': now - 30 * 60_000,
          'timestamp-converter': now - 60 * 60_000,
        },
      }),
    );
  });
  await page.goto(`${baseURL}${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
}

// Desktop, dark, full homepage and above-the-fold view.
{
  const { context, page } = await newPage({ width: 1536, height: 1024 });
  await prepare(page);
  await page.screenshot({ path: `${outDir}/home-dark-desktop.png`, fullPage: true });
  await page.screenshot({ path: `${outDir}/home-dark-desktop-fold.png` });
  await context.close();
}

// Desktop, light theme.
{
  const { context, page } = await newPage({ width: 1536, height: 1024 });
  await prepare(page);
  await page.getByTestId('theme-toggle').click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${outDir}/home-light-desktop.png` });
  await context.close();
}

// Global search dialog.
{
  const { context, page } = await newPage({ width: 1536, height: 1024 });
  await prepare(page);
  await page.keyboard.press('Control+K');
  await page.getByTestId('search-input').fill('json');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${outDir}/search-dialog.png` });
  await context.close();
}

// JSON Formatter with the lazy-loaded Monaco editor.
{
  const { context, page } = await newPage({ width: 1536, height: 1024 });
  await prepare(page, '/tools/json-formatter');
  await page.waitForSelector('.monaco-editor', { timeout: 30_000 });
  await page.locator('.monaco-editor').click();
  await page.keyboard.insertText('{"name":"DevKit","tools":30,"openSource":true}');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${outDir}/tool-json-formatter.png` });
  await context.close();
}

// Base64 tool with real output.
{
  const { context, page } = await newPage({ width: 1536, height: 1024 });
  await prepare(page, '/tools/base64');
  await page.getByTestId('base64-input').fill('DevKit 开发者工具箱');
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${outDir}/tool-base64.png` });
  await context.close();
}

// Settings and About pages.
{
  const { context, page } = await newPage({ width: 1536, height: 1024 });
  await prepare(page, '/settings');
  await page.screenshot({ path: `${outDir}/settings.png` });
  await prepare(page, '/about');
  await page.screenshot({ path: `${outDir}/about.png` });
  await context.close();
}

// Mobile: above-the-fold and navigation drawer.
{
  const { context, page } = await newPage({ width: 390, height: 844 });
  await prepare(page);
  await page.screenshot({ path: `${outDir}/home-dark-mobile.png` });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  console.log(`mobile horizontal overflow: ${overflow}`);
  await page.getByTestId('menu-button').click();
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${outDir}/mobile-navigation.png` });
  await context.close();
}

await browser.close();

if (errors.length > 0) {
  console.error('Browser errors detected:\n' + errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Screenshots written to ${outDir} with no browser errors.`);
}
