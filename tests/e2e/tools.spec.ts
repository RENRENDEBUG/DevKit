import { expect, test } from '@playwright/test';

const PNG_1X1_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

const b64url = (value: unknown) =>
  Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');

test.describe('DevKit tool functionality', () => {
  test('JSON formatter uses Monaco, formats, re-indents and reports errors', async ({ page }) => {
    await page.goto('/tools/json-formatter');
    const editor = page.locator('.monaco-editor');
    await expect(editor).toBeVisible({ timeout: 30_000 });

    await editor.click();
    await page.keyboard.insertText('{"a":1,"b":[true,null]}');
    await expect(page.getByTestId('json-output')).toContainText('"a": 1');
    expect(await page.getByTestId('json-output').textContent()).toContain('\n  "a": 1');

    await page.getByTestId('json-indent').selectOption('4');
    expect(await page.getByTestId('json-output').textContent()).toContain('\n    "a": 1');

    await editor.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.insertText('{"broken": }');
    await expect(page.getByTestId('tool-error')).toContainText('Invalid JSON');
    await expect(page.getByTestId('json-copy')).toBeDisabled();
    await expect(page.getByTestId('json-clear')).toBeEnabled();
    await page.getByTestId('json-clear').click();
    await expect(page.getByTestId('json-copy')).toBeDisabled();
  });

  test('JSON validator, minifier, diff and YAML converter work', async ({ page }) => {
    await page.goto('/tools/json-validator');
    await page.getByTestId('json-validator-input').fill('{"a": 1,}');
    await expect(page.getByTestId('tool-error')).toBeVisible();
    await expect(page.getByTestId('json-validator-location')).toContainText('Line 1, Column 9');
    await page.getByTestId('json-validator-input').fill('{"a": 1}');
    await expect(page.getByTestId('json-validator-valid')).toBeVisible();

    await page.goto('/tools/json-minifier');
    await page.getByTestId('json-minifier-input').fill('{ "a": 1, "b": [ true, null ] }');
    await expect(page.getByTestId('json-minifier-output')).toHaveText('{"a":1,"b":[true,null]}');
    await page.getByTestId('json-minifier-clear').click();
    await expect(page.getByTestId('json-minifier-input')).toHaveValue('');
    await expect(page.getByTestId('json-minifier-copy')).toBeDisabled();

    await page.goto('/tools/json-diff');
    await page.getByTestId('json-diff-original').fill('{"a":1,"b":2}');
    await page.getByTestId('json-diff-modified').fill('{"a":1,"b":3,"c":4}');
    await expect(page.getByTestId('json-diff-summary')).toContainText('2 differences found.');
    await expect(page.getByTestId('json-diff-list').locator('li')).toHaveCount(2);
    await page.getByTestId('json-diff-modified').fill('{"a":1,"b":2}');
    await expect(page.getByTestId('json-diff-identical')).toBeVisible();
    await page.getByTestId('json-diff-modified').fill('{broken');
    await expect(page.getByTestId('tool-error')).toBeVisible();
    await page.getByTestId('json-diff-clear').click();
    await expect(page.getByTestId('json-diff-original')).toHaveValue('');

    await page.goto('/tools/yaml-converter');
    await page.getByTestId('yaml-input').fill('name: DevKit\nfeatures:\n  - json\n');
    await expect(page.getByTestId('yaml-output')).toContainText('"name": "DevKit"');
    await page.getByTestId('yaml-clear').click();
    await page.getByTestId('yaml-direction').selectOption('jsonToYaml');
    await page.getByTestId('yaml-input').fill('{"name":"DevKit","active":true}');
    await expect(page.getByTestId('yaml-output')).toContainText('name: DevKit');
    await expect(page.getByTestId('yaml-output')).toContainText('active: true');
  });

  test('base64, URL, HTML entities, Unicode and JWT tools process input', async ({ page }) => {
    await page.goto('/tools/base64');
    await page.getByTestId('base64-input').fill('DevKit');
    await expect(page.getByTestId('base64-output')).toHaveText('RGV2S2l0');
    await page.getByTestId('base64-operation').selectOption('decode');
    await page.getByTestId('base64-input').fill('5L2g5aW9');
    await expect(page.getByTestId('base64-output')).toHaveText('你好');
    await page.getByTestId('base64-input').fill('not base64!');
    await expect(page.getByTestId('tool-error')).toContainText('not valid Base64');

    await page.goto('/tools/url-encoder');
    await page.getByTestId('url-encoder-input').fill('hello world');
    await expect(page.getByTestId('url-encoder-output')).toHaveText('hello%20world');
    await page.getByTestId('url-operation').selectOption('decode');
    await page.getByTestId('url-encoder-input').fill('%E4%B8%AD%E6%96%87');
    await expect(page.getByTestId('url-encoder-output')).toHaveText('中文');

    await page.goto('/tools/html-entities');
    await page.getByTestId('html-entities-input').fill('<b>Hi & bye</b>');
    await expect(page.getByTestId('html-entities-output')).toContainText('&lt;b&gt;Hi &amp; bye&lt;/b&gt;');
    await page.getByTestId('html-entities-operation').selectOption('decode');
    await page.getByTestId('html-entities-input').fill('&lt;b&gt;Hi &amp; bye&lt;/b&gt;');
    await expect(page.getByTestId('html-entities-output')).toHaveText('<b>Hi & bye</b>');

    await page.goto('/tools/unicode-converter');
    await page.getByTestId('unicode-input').fill('A你');
    await page.getByTestId('unicode-non-ascii').check();
    await expect(page.getByTestId('unicode-output')).toHaveText('A\\u4F60');
    await page.getByTestId('unicode-direction').selectOption('fromEscapes');
    await page.getByTestId('unicode-input').fill('\\u4F60\\u597D');
    await expect(page.getByTestId('unicode-output')).toHaveText('你好');
    await page.getByTestId('unicode-input').fill('\\u12');
    await expect(page.getByTestId('tool-error')).toContainText('Invalid Unicode escape sequence');

    const header = b64url({ alg: 'HS256', typ: 'JWT' });
    const payload = b64url({ sub: 'devkit', role: 'developer', exp: 4102444800 });
    await page.goto('/tools/jwt-decoder');
    await expect(page.getByTestId('jwt-warning')).toContainText('does not verify the signature');
    await page.getByTestId('jwt-input').fill(`${header}.${payload}.fake-signature`);
    await expect(page.getByTestId('jwt-header')).toContainText('HS256');
    await expect(page.getByTestId('jwt-payload')).toContainText('"sub": "devkit"');
    await expect(page.getByTestId('jwt-signature')).toHaveText('fake-signature');
    await page.getByTestId('jwt-input').fill('not-a-jwt');
    await expect(page.getByTestId('tool-error')).toBeVisible();
  });

  test('UUID generator and regex tester produce real results', async ({ page }) => {
    await page.goto('/tools/uuid-generator');
    await page.getByTestId('uuid-count').fill('5');
    await page.getByTestId('uuid-generate').click();
    const output = await page.getByTestId('uuid-output').textContent();
    const uuids = (output ?? '').trim().split('\n');
    expect(uuids).toHaveLength(5);
    for (const value of uuids) {
      expect(value).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
    }
    await page.getByTestId('uuid-count').fill('101');
    await page.getByTestId('uuid-generate').click();
    await expect(page.getByTestId('tool-error')).toContainText('between 1 and 100');
    await page.getByTestId('uuid-clear').click();
    await expect(page.getByTestId('uuid-output')).toHaveCount(0);
    await expect(page.getByTestId('uuid-copy')).toBeDisabled();

    await page.goto('/tools/regex-tester');
    await page
      .getByTestId('regex-pattern')
      .fill(String.raw`(?<user>\w+)@(\w+)\.com`);
    await page.getByTestId('regex-test-string').fill('Ada: ada@example.com, DEV@test.com');
    await expect(page.getByTestId('regex-match')).toHaveCount(2, { timeout: 10_000 });
    await expect(page.getByTestId('regex-matches')).toContainText('user');
    await expect(page.getByTestId('regex-matches')).toContainText('ada');
    await expect(page.getByTestId('regex-matches')).toContainText('example');

    await page.getByTestId('regex-pattern').fill('(');
    await expect(page.getByTestId('tool-error')).toContainText('Invalid regular expression');
  });

  test('SQL, JavaScript and CSS formatters use their libraries locally', async ({ page }) => {
    await page.goto('/tools/sql-formatter');
    await page
      .getByTestId('sql-input')
      .fill("select id, name from users where active = 1 and role = 'admin' order by name");
    await expect(page.getByTestId('sql-output')).toContainText('SELECT');
    await expect(page.getByTestId('sql-output')).toContainText('FROM');
    await expect(page.getByTestId('sql-output')).toContainText('WHERE');
    await page.getByTestId('sql-case').selectOption('lower');
    await expect(page.getByTestId('sql-output')).toContainText('select');

    await page.goto('/tools/js-formatter');
    await page.getByTestId('js-formatter-input').fill('const x={a:1,b:[1,2]};function f(){return x}');
    await page.getByTestId('js-formatter-format').click();
    await expect(page.getByTestId('js-formatter-output')).toContainText('const x = {', {
      timeout: 20_000,
    });
    await expect(page.getByTestId('js-formatter-output')).toContainText('function f() {');
    await page.getByTestId('js-formatter-input').fill('const = ;');
    await page.getByTestId('js-formatter-format').click();
    await expect(page.getByTestId('tool-error')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('js-formatter-clear').click();
    await expect(page.getByTestId('js-formatter-input')).toHaveValue('');

    await page.goto('/tools/css-formatter');
    await page.getByTestId('css-formatter-input').fill('a{color:red;margin:0}');
    await page.getByTestId('css-formatter-format').click();
    await expect(page.getByTestId('css-formatter-output')).toContainText('color: red;', {
      timeout: 20_000,
    });
    await expect(page.getByTestId('css-formatter-copy')).toBeEnabled();
  });

  test('timestamp, Unix time, number base, bytes and cron tools calculate correctly', async ({
    page,
  }) => {
    await page.goto('/tools/timestamp-converter');
    await page.getByTestId('timestamp-input').fill('1700000000');
    await expect(page.getByTestId('timestamp-field-seconds')).toHaveText('1700000000');
    await expect(page.getByTestId('timestamp-field-iso')).toHaveText('2023-11-14T22:13:20.000Z');
    await expect(page.getByTestId('timestamp-field-ms')).toHaveCount(0);
    await page.getByTestId('timestamp-input').fill('not a date');
    await expect(page.getByTestId('tool-error')).toBeVisible();
    await page.getByTestId('timestamp-now').click();
    await expect(page.getByTestId('timestamp-output')).toBeVisible();

    await page.goto('/tools/unix-time');
    await expect(page.getByTestId('unix-output')).toBeVisible();
    await expect(page.getByTestId('unix-live')).toBeVisible();
    await page.getByTestId('unix-custom-date').fill('2024-01-01T00:00');
    await expect(page.getByTestId('unix-live')).toHaveCount(0);
    await expect(page.getByTestId('timestamp-field-seconds')).not.toHaveText('0');
    await page.getByTestId('unix-clear').click();
    await expect(page.getByTestId('unix-live')).toBeVisible();

    await page.goto('/tools/number-base');
    await page.getByTestId('number-base-input').fill('FF');
    await page.getByTestId('number-base-from').selectOption('16');
    await page.getByTestId('number-base-to').selectOption('10');
    await expect(page.getByTestId('number-base-output')).toHaveText('255');
    await page.getByTestId('number-base-input').fill('G');
    await expect(page.getByTestId('tool-error')).toBeVisible();

    await page.goto('/tools/byte-converter');
    await page.getByTestId('byte-converter-input').fill('1');
    await expect(page.getByTestId('byte-value-B')).toHaveText('1,000,000');
    await page.getByTestId('byte-converter-unit').selectOption('KiB');
    await expect(page.getByTestId('byte-value-B')).toHaveText('1,024');
    await page.getByTestId('byte-converter-input').fill('-1');
    await expect(page.getByTestId('tool-error')).toBeVisible();

    await page.goto('/tools/cron-parser');
    await page.getByTestId('cron-input').fill('*/15 * * * *');
    await expect(page.getByTestId('cron-runs').locator('li')).toHaveCount(5);
    await expect(page.getByTestId('cron-fields')).toContainText('*/15');
    await page.getByTestId('cron-input').fill('99 * * * *');
    await expect(page.getByTestId('tool-error')).toBeVisible();
    await page.getByTestId('cron-input').fill('* * * *');
    await expect(page.getByTestId('tool-error')).toContainText('exactly 5 fields');
  });

  test('HTTP status lookup, header parser and IP calculator work', async ({ page }) => {
    await page.goto('/tools/http-status');
    await expect(page.getByTestId('http-status-list').locator('li').first()).toBeVisible();
    await page.getByTestId('http-status-search').fill('404');
    await expect(page.getByTestId('http-status-list').locator('li')).toHaveCount(1);
    await expect(page.getByTestId('http-status-404')).toContainText('Not Found');
    await page.getByTestId('http-status-search').fill('zzzz');
    await expect(page.getByText('No status codes match your search.')).toBeVisible();
    await page.getByTestId('http-status-clear').click();
    await expect(page.getByTestId('http-status-404')).toBeVisible();

    await page.goto('/tools/http-header-parser');
    await page
      .getByTestId('header-input')
      .fill('HTTP/1.1 200 OK\nContent-Type: application/json\nX-Test: one\n two\nSet-Cookie: a=1\nSet-Cookie: b=2');
    await expect(page.getByTestId('header-row')).toHaveCount(4);
    await expect(page.getByTestId('header-output')).toContainText('HTTP/1.1 200 OK');
    await page.getByTestId('header-input').fill('HTTP/1.1 200 OK\nBroken header line');
    await expect(page.getByTestId('tool-error')).toContainText('Line 2');

    await page.goto('/tools/ip-calculator');
    await page.getByTestId('ip-input').fill('192.168.1.10/24');
    await expect(page.getByTestId('ip-network')).toHaveText('192.168.1.0');
    await expect(page.getByTestId('ip-broadcast')).toHaveText('192.168.1.255');
    await expect(page.getByTestId('ip-netmask')).toHaveText('255.255.255.0');
    await expect(page.getByTestId('ip-usable')).toHaveText('254');
    await page.getByTestId('ip-input').fill('2001:db8::/32');
    await expect(page.getByTestId('tool-error')).toBeVisible();
  });

  test('API tester sends a request and DNS lookup renders answers (mocked CORS endpoints)', async ({
    page,
  }) => {
    await page.route('https://api.example.test/**', async (route) => {
      await route.fulfill({
        status: 200,
        headers: {
          'content-type': 'application/json',
          'access-control-allow-origin': '*',
          'x-demo': 'yes',
        },
        body: JSON.stringify({ ok: true, tools: 30 }),
      });
    });

    await page.goto('/tools/api-tester');
    await page.getByTestId('api-url').fill('https://api.example.test/data');
    await page.getByTestId('api-headers').fill('Accept: application/json');
    await page.getByTestId('api-send').click();
    await expect(page.getByTestId('api-result')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('api-status')).toContainText('200');
    await expect(page.getByTestId('api-body-output')).toContainText('"tools": 30');
    await expect(page.getByTestId('api-copy')).toBeEnabled();

    await page.getByTestId('api-url').fill('ftp://example.com/file');
    await page.getByTestId('api-send').click();
    await expect(page.getByTestId('tool-error')).toContainText('HTTP or HTTPS URL');
    await expect(page.getByTestId('tool-error')).toContainText('cannot bypass browser CORS');

    await page.route('https://cloudflare-dns.com/**', async (route) => {
      await route.fulfill({
        status: 200,
        headers: {
          'content-type': 'application/dns-json',
          'access-control-allow-origin': '*',
        },
        body: JSON.stringify({
          Status: 0,
          Answer: [{ name: 'example.com.', type: 1, TTL: 300, data: '93.184.216.34' }],
        }),
      });
    });

    await page.goto('/tools/dns-lookup');
    await page.getByTestId('dns-domain').fill('example.com');
    await page.getByTestId('dns-lookup').click();
    await expect(page.getByTestId('dns-answer')).toHaveCount(1, { timeout: 10_000 });
    await expect(page.getByTestId('dns-answer')).toContainText('93.184.216.34');
    await page.getByTestId('dns-domain').fill('bad domain');
    await page.getByTestId('dns-lookup').click();
    await expect(page.getByTestId('tool-error')).toContainText('valid domain name');
  });

  test('hash generator, Markdown preview and color converter work safely', async ({ page }) => {
    await page.goto('/tools/hash-generator');
    await page.getByTestId('hash-input').fill('hello');
    await expect(page.getByTestId('hash-MD5')).toHaveText('5d41402abc4b2a76b9719d911017c592');
    await expect(page.getByTestId('hash-SHA-256')).toHaveText(
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
      { timeout: 10_000 },
    );
    await page.getByTestId('hash-clear').click();
    await expect(page.getByTestId('hash-copy')).toBeDisabled();

    await page.goto('/tools/markdown-preview');
    await expect(page.getByTestId('markdown-safety')).toContainText('Raw HTML and remote images are disabled');
    await page
      .getByTestId('markdown-input')
      .fill(
        '# Hello DevKit\n\nThis is **bold** and `inline code`.\n\n| Tool | Count |\n| --- | --- |\n| JSON | 5 |\n\n[Example](https://example.com)\n\n<script>window.__devkitXss = true;</script>\n\n![remote](https://example.com/tracker.png)\n\n- [x] Task done',
      );
    const preview = page.getByTestId('markdown-preview');
    await expect(preview.getByRole('heading', { name: 'Hello DevKit' })).toBeVisible();
    await expect(preview.locator('strong')).toHaveText('bold');
    await expect(preview.locator('table')).toBeVisible();
    await expect(preview.locator('script')).toHaveCount(0);
    await expect(preview.locator('img')).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { __devkitXss?: boolean }).__devkitXss)).toBeUndefined();
    await expect(preview.getByRole('link', { name: 'Example' })).toHaveAttribute('target', '_blank');
    await expect(preview.getByRole('link', { name: 'Example' })).toHaveAttribute(
      'rel',
      'noopener noreferrer nofollow',
    );
    await page.getByTestId('markdown-clear').click();
    await expect(page.getByTestId('markdown-preview')).toHaveCount(0);

    await page.goto('/tools/color-converter');
    await page.getByTestId('color-input').fill('#3b82f6');
    await expect(page.getByTestId('color-hex')).toHaveText('#3B82F6');
    await expect(page.getByTestId('color-rgb')).toHaveText('rgb(59, 130, 246)');
    await expect(page.getByTestId('color-hsl')).toHaveText('hsl(217, 91%, 60%)');
    await page.getByTestId('color-input').fill('rgb(255, 0, 0)');
    await expect(page.getByTestId('color-hex')).toHaveText('#FF0000');
    await page.getByTestId('color-input').fill('not-a-color');
    await expect(page.getByTestId('tool-error')).toBeVisible();
    await page.getByTestId('color-clear').click();
    await expect(page.getByTestId('color-input')).toHaveValue('');
  });

  test('image to Base64 and image compressor process a local PNG', async ({ page }) => {
    const pngBuffer = Buffer.from(PNG_1X1_BASE64, 'base64');

    await page.goto('/tools/image-to-base64');
    await page.getByTestId('image-base64-file').setInputFiles({
      name: 'pixel.png',
      mimeType: 'image/png',
      buffer: pngBuffer,
    });
    await expect(page.getByTestId('image-base64-result')).toBeVisible();
    await expect(page.getByTestId('image-base64-preview')).toBeVisible();
    expect(await page.getByTestId('image-base64-output').inputValue()).toMatch(
      /^data:image\/png;base64,/,
    );
    await expect(page.getByTestId('image-base64-copy')).toBeEnabled();
    await page.getByTestId('image-base64-clear').click();
    await expect(page.getByTestId('image-base64-copy')).toBeDisabled();

    await page.goto('/tools/image-compressor');
    await page.getByTestId('image-compressor-file').setInputFiles({
      name: 'pixel.png',
      mimeType: 'image/png',
      buffer: pngBuffer,
    });
    await page.getByTestId('image-compressor-format').selectOption('image/jpeg');
    await page.getByTestId('image-compressor-run').click();
    await expect(page.getByTestId('image-compressor-output')).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId('image-compressor-preview')).toBeVisible();
    await expect(page.getByTestId('image-compressor-download')).toHaveAttribute(
      'download',
      'pixel-compressed.jpg',
    );
    await expect(page.getByTestId('image-compressor-copy')).toBeEnabled();
    await page.getByTestId('image-compressor-clear').click();
    await expect(page.getByTestId('image-compressor-copy')).toBeDisabled();
  });

  test('switching language localizes tool pages', async ({ page }) => {
    await page.goto('/tools/base64');
    await page.getByTestId('language-toggle').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Base64 编码 / 解码');
    await expect(page.getByTestId('base64-input')).toHaveAttribute('aria-label', '输入');
    await page.getByTestId('base64-input').fill('DevKit');
    await expect(page.getByTestId('base64-output')).toHaveText('RGV2S2l0');
    await expect(page.getByTestId('base64-clear')).toContainText('清空');
    await page.getByTestId('base64-operation').selectOption('decode');
    await expect(page.getByTestId('base64-input')).toHaveAttribute('aria-label', '输入');
  });
});
