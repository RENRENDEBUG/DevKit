import { expect, test, type Page, type TestInfo } from '@playwright/test';

const TOOL_IDS = [
  'json-formatter',
  'json-validator',
  'json-minifier',
  'json-diff',
  'yaml-converter',
  'base64',
  'url-encoder',
  'html-entities',
  'unicode-converter',
  'jwt-decoder',
  'uuid-generator',
  'regex-tester',
  'sql-formatter',
  'js-formatter',
  'css-formatter',
  'timestamp-converter',
  'unix-time',
  'number-base',
  'byte-converter',
  'cron-parser',
  'http-status',
  'api-tester',
  'http-header-parser',
  'dns-lookup',
  'ip-calculator',
  'image-compressor',
  'image-to-base64',
  'hash-generator',
  'markdown-preview',
  'color-converter',
];

async function hasHorizontalOverflow(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
}

async function openSidebar(page: Page, testInfo: TestInfo) {
  if (testInfo.project.name === 'mobile') {
    await page.getByTestId('menu-button').click();
    const sidebar = page.getByTestId('mobile-sidebar');
    await expect(sidebar).toBeVisible();
    return sidebar;
  }
  return page.getByTestId('desktop-sidebar');
}

test.describe('DevKit application shell', () => {
  test('homepage renders the hero, workspace panels and expandable tool grid', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('DevKit');
    await expect(page.getByText('The Open Source Developer Toolbox', { exact: true })).toBeVisible();
    await expect(page.getByTestId('tool-card')).toHaveCount(10);
    await expect(page.getByTestId('favorites-section')).toBeVisible();
    await expect(page.getByTestId('recent-section')).toBeVisible();
    await expect(page.getByTestId('open-source-section')).toBeVisible();
    await expect(page.getByTestId('browse-tools')).toBeVisible();
    await expect(page.getByTestId('open-source-button')).toHaveAttribute('href', /github\.com/);
    await expect(page.getByTestId('open-source-button')).toHaveAttribute('target', '_blank');

    const toggle = page.getByTestId('toggle-all-tools');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(page.getByTestId('tool-card')).toHaveCount(30);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test('Ctrl+K opens search, filters results and navigates to a tool', async ({ page }) => {
    await page.goto('/');
    // Wait until React has hydrated and mounted the shortcut listener.
    await expect(page.getByTestId('tool-card')).toHaveCount(10);
    await page.keyboard.press('Control+K');

    const dialog = page.getByTestId('search-dialog');
    await expect(dialog).toBeVisible();
    await expect(page.getByTestId('search-input')).toBeFocused();

    await page.getByTestId('search-input').fill('base64 encoder');
    const results = dialog.getByTestId('search-result');
    await expect(results.first()).toHaveAttribute('data-tool-id', 'base64');
    await results.first().click();

    await expect(page).toHaveURL(/\/tools\/base64$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Base64 Encoder / Decoder');
    await expect(dialog).toHaveCount(0);
  });

  test('search shows an empty state and closes with Escape', async ({ page }, testInfo) => {
    await page.goto('/');
    const trigger =
      testInfo.project.name === 'mobile'
        ? page.getByTestId('search-trigger-mobile')
        : page.getByTestId('search-trigger');
    await trigger.click();

    const dialog = page.getByTestId('search-dialog');
    await expect(dialog).toBeVisible();
    await page.getByTestId('search-input').fill('zzzz-no-such-tool');
    await expect(dialog.getByText('No tools found')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('category navigation and tool links resolve to independent routes', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const sidebar = await openSidebar(page, testInfo);
    await sidebar.getByTestId('nav-category-json').click();

    await expect(page).toHaveURL(/\/category\/json$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('JSON & Data tools');
    await expect(page.getByTestId('tool-card')).toHaveCount(5);
    await expect(page.getByTestId('tool-card').first()).toBeVisible();

    await page.getByRole('link', { name: 'Open YAML Converter' }).click();
    await expect(page).toHaveURL(/\/tools\/yaml-converter$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('YAML Converter');
    await expect(page.getByTestId('tool-error')).toHaveCount(0);
  });

  test('all 30 registered tools resolve to working pages', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'Covered once in the desktop project.');
    test.setTimeout(120_000);

    for (const id of TOOL_IDS) {
      await page.goto(`/tools/${id}`);
      await expect(page.getByTestId('not-found'), `route ${id}`).toHaveCount(0);
      await expect(page.getByTestId('tool-error'), `route ${id}`).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 1 }), `route ${id}`).toBeVisible();
    }
  });

  test('dark and light themes switch and persist across reloads', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveClass(/dark/);

    await page.getByTestId('theme-toggle').click();
    await expect(html).not.toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.getItem('devkit-theme'))).toBe('light');

    await page.reload();
    await expect(html).not.toHaveClass(/dark/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.getByTestId('theme-toggle').click();
    await expect(html).toHaveClass(/dark/);
  });

  test('English and Simplified Chinese switch and persist across reloads', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('language-toggle').click();

    await expect(page.getByText('开源开发者工具箱', { exact: true })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.getByTestId('tool-card')).toHaveCount(10);

    await page.reload();
    await expect(page.getByText('开源开发者工具箱', { exact: true })).toBeVisible();
    await expect(page.getByTestId('search-trigger')).toContainText('搜索工具');
  });

  test('favorites and recent history persist; history can be cleared from Settings', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByTestId('favorite-json-formatter').click();
    const favorites = page.getByTestId('favorites-section');
    await expect(favorites.getByTestId('compact-tool-item')).toHaveAttribute(
      'data-tool-id',
      'json-formatter',
    );
    await expect(page.getByTestId('favorite-json-formatter')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await page.getByRole('link', { name: 'Open JSON Formatter' }).click();
    await expect(page).toHaveURL(/\/tools\/json-formatter$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('JSON Formatter');

    await page.getByRole('link', { name: 'DevKit home' }).click();
    const recent = page.getByTestId('recent-section');
    await expect(recent.getByTestId('compact-tool-item').first()).toHaveAttribute(
      'data-tool-id',
      'json-formatter',
    );

    // Reloading keeps both lists, since preferences live in localStorage.
    await page.reload();
    await expect(page.getByTestId('favorites-section').getByTestId('compact-tool-item')).toHaveCount(1);
    await expect(page.getByTestId('recent-section').getByTestId('compact-tool-item')).toHaveCount(1);

    await page.goto('/settings');
    await expect(page.getByTestId('settings-page')).toBeVisible();
    await expect(page.getByTestId('settings-favorites-count')).toHaveText('1');
    await expect(page.getByTestId('settings-recent-count')).toHaveText('1');

    await page.getByTestId('settings-clear-history').click();
    await expect(page.getByTestId('settings-recent-count')).toHaveText('0');
    await expect(page.getByTestId('settings-favorites-count')).toHaveText('1');

    await page.goto('/');
    await expect(page.getByTestId('recent-section').getByTestId('compact-tool-item')).toHaveCount(0);
    await expect(page.getByTestId('favorites-section').getByTestId('compact-tool-item')).toHaveCount(1);
  });

  test('settings and about pages are reachable and switch the theme', async ({ page }) => {
    await page.goto('/settings');
    await expect(page.getByTestId('settings-page')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');

    await page.getByTestId('settings-theme-light').click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    await page.getByTestId('settings-about-link').click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByTestId('about-page')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('About DevKit');
    await expect(page.getByRole('heading', { name: 'Privacy first' })).toBeVisible();
  });

  test('unknown routes show a friendly 404 page with a way home', async ({ page }) => {
    await page.goto('/tools/not-a-real-tool');
    await expect(page.getByTestId('not-found')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await page.getByTestId('not-found-home').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId('tool-card')).toHaveCount(10);
  });

  test('mobile navigation drawer opens, navigates and closes', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'Mobile-only navigation check.');
    await page.goto('/');

    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.getByTestId('menu-button').click();
    const drawer = page.getByTestId('mobile-sidebar');
    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId('nav-category-json')).toBeVisible();
    await expect(drawer.getByTestId('nav-settings')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);

    await page.getByTestId('menu-button').click();
    await page.getByTestId('mobile-sidebar').getByTestId('nav-category-encoding').click();
    await expect(page).toHaveURL(/\/category\/encoding$/);
    await expect(page.getByTestId('mobile-sidebar')).toHaveCount(0);
    await expect(page.getByTestId('tool-card')).toHaveCount(5);
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
});
