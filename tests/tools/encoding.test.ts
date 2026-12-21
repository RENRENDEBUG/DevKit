import { describe, expect, it } from 'vitest';
import { ToolError } from '@/lib/toolError';
import {
  decodeBase64,
  decodeHtmlEntities,
  decodeJwt,
  decodeUrl,
  encodeBase64,
  encodeHtmlEntities,
  encodeUrl,
  textToUnicodeEscapes,
  unicodeEscapesToText,
} from '@/tools/encoding/encodingTools';

function expectToolError(action: () => unknown, key: string) {
  expect(action).toThrow(ToolError);
  try {
    action();
  } catch (error) {
    expect((error as ToolError).key).toBe(key);
  }
}

describe('Base64 encoder / decoder', () => {
  it('round-trips ASCII, Chinese and emoji text', () => {
    for (const text of ['DevKit', '你好，开发者', '🚀 ship it', 'line 1\nline 2']) {
      expect(decodeBase64(encodeBase64(text))).toBe(text);
    }
    expect(encodeBase64('DevKit')).toBe('RGV2S2l0');
    expect(decodeBase64('5L2g5aW9')).toBe('你好');
  });

  it('supports URL-safe Base64 without padding', () => {
    const encoded = encodeBase64('<<??>>', 'base64url');
    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeBase64(encoded, 'base64url')).toBe('<<??>>');
  });

  it('ignores whitespace while decoding', () => {
    expect(decodeBase64('RGV2\nS2l0')).toBe('DevKit');
  });

  it('rejects invalid Base64 input', () => {
    expectToolError(() => decodeBase64('not base64!'), 'errors.invalidBase64');
    expectToolError(() => decodeBase64('abcde'), 'errors.invalidBase64');
    expectToolError(() => decodeBase64('////', 'standard'), 'errors.invalidBase64');
    expectToolError(() => decodeBase64('a', 'base64url'), 'errors.invalidBase64');
  });
});

describe('URL encoder / decoder', () => {
  it('round-trips components with spaces, Unicode and reserved characters', () => {
    const value = 'a b&c=中文/?#';
    const encoded = encodeUrl(value);
    expect(encoded).toContain('%20');
    expect(encoded).toContain('%E4%B8%AD');
    expect(decodeUrl(encoded)).toBe(value);
  });

  it('keeps URI structure intact when encoding a full URL', () => {
    const url = 'https://example.com/a b?q=你好&x=1';
    expect(encodeUrl(url, 'uri')).toBe('https://example.com/a%20b?q=%E4%BD%A0%E5%A5%BD&x=1');
    expect(decodeUrl('https://example.com/a%20b', 'uri')).toBe('https://example.com/a b');
  });

  it('rejects malformed percent-encoding', () => {
    expectToolError(() => decodeUrl('%E0%A4%A'), 'errors.invalidUrlEncoding');
  });
});

describe('HTML entity converter', () => {
  it('escapes and unescapes markup safely', () => {
    const escaped = encodeHtmlEntities('<script>alert("x")</script> & more');
    expect(escaped).toContain('&lt;script&gt;');
    expect(escaped).not.toContain('<script>');
    expect(decodeHtmlEntities(escaped)).toBe('<script>alert("x")</script> & more');
  });

  it('decodes numeric and named entities', () => {
    expect(decodeHtmlEntities('&#x4F60;&#22909; &amp; &copy;')).toBe('你好 & ©');
  });
});

describe('Unicode converter', () => {
  it('converts text to escapes and back, including astral characters', () => {
    const text = 'A你🚀';
    const escaped = textToUnicodeEscapes(text);
    expect(escaped).toBe('\\u0041\\u4F60\\u{1F680}');
    expect(unicodeEscapesToText(escaped)).toBe(text);
  });

  it('can leave ASCII untouched', () => {
    expect(textToUnicodeEscapes('A你B', true)).toBe('A\\u4F60B');
  });

  it('rejects malformed escape sequences', () => {
    expectToolError(() => unicodeEscapesToText('\\u12'), 'errors.invalidUnicodeEscape');
    expectToolError(() => unicodeEscapesToText('\\u{110000}'), 'errors.invalidUnicodeEscape');
    expectToolError(() => unicodeEscapesToText('\\uZZZZ'), 'errors.invalidUnicodeEscape');
  });
});

describe('JWT decoder', () => {
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = { sub: '1234567890', name: 'DevKit', iat: 1516239022 };
  const token = [
    encodeBase64(JSON.stringify(header), 'base64url'),
    encodeBase64(JSON.stringify(payload), 'base64url'),
    'fake-signature',
  ].join('.');

  it('decodes header, payload and signature without verifying', () => {
    const decoded = decodeJwt(token);
    expect(decoded.header).toEqual(header);
    expect(decoded.payload).toEqual(payload);
    expect(decoded.signature).toBe('fake-signature');
    expect(decoded.encoded.header).toBe(token.split('.')[0]);
  });

  it('rejects tokens with the wrong number of segments', () => {
    expectToolError(() => decodeJwt('a.b'), 'errors.invalidJwt');
    expectToolError(() => decodeJwt('a.b.c.d'), 'errors.invalidJwt');
  });

  it('rejects invalid base64 or JSON segments', () => {
    expectToolError(() => decodeJwt('***.e30.sig'), 'errors.invalidJwt');
    const validHeader = encodeBase64(JSON.stringify(header), 'base64url');
    const badJson = encodeBase64('not-json', 'base64url');
    expectToolError(() => decodeJwt(`${validHeader}.${badJson}.sig`), 'errors.invalidJwtJson');
  });
});
