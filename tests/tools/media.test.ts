import { describe, expect, it } from 'vitest';
import { ToolError } from '@/lib/toolError';
import {
  convertColor,
  hslToRgb,
  hsvToRgb,
  parseColor,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
} from '@/tools/media/colorTools';
import { HASH_ALGORITHMS, computeHash, computeHashes } from '@/tools/media/hashTools';
import {
  compressedFileName,
  compressionPercent,
  formatFileSize,
  readBlobAsDataUrl,
  resolveOutputType,
  validateBase64Image,
  validateCompressibleImage,
} from '@/tools/media/imageTools';

function expectToolError(action: () => unknown, key: string) {
  expect(action).toThrow(ToolError);
  try {
    action();
  } catch (error) {
    expect((error as ToolError).key).toBe(key);
  }
}

describe('image helpers', () => {
  it('validates compressible image types and sizes', () => {
    expect(() => validateCompressibleImage(new File(['x'], 'a.png', { type: 'image/png' }))).not.toThrow();
    expectToolError(
      () => validateCompressibleImage(new File(['x'], 'a.txt', { type: 'text/plain' })),
      'errors.invalidImage',
    );
    expectToolError(
      () => validateCompressibleImage(new File([new Uint8Array(11 * 1024 * 1024)], 'big.png', { type: 'image/png' })),
      'errors.imageTooLarge',
    );
  });

  it('validates image files for Base64 conversion', () => {
    expect(() => validateBase64Image(new File(['x'], 'a.webp', { type: 'image/webp' }))).not.toThrow();
    expectToolError(
      () => validateBase64Image(new File(['x'], 'a.svg', { type: 'image/svg+xml' })),
      'errors.unsupportedFileType',
    );
  });

  it('resolves output MIME types and download names', () => {
    expect(resolveOutputType('image/png', 'keep')).toBe('image/png');
    expect(resolveOutputType('image/png', 'image/jpeg')).toBe('image/jpeg');
    expect(resolveOutputType('image/jpeg', 'keep')).toBe('image/jpeg');
    expect(compressedFileName('holiday.photo.png', 'image/jpeg')).toBe('holiday.photo-compressed.jpg');
    expect(compressedFileName('no-extension', 'image/webp')).toBe('no-extension-compressed.webp');
    expect(compressedFileName('bad/name?.gif', 'image/png')).toBe('bad-name--compressed.png');
    expect(compressedFileName('.png', 'image/png')).toBe('image-compressed.png');
  });

  it('computes compression percentages and human-readable sizes', () => {
    expect(compressionPercent(1000, 400)).toBe(60);
    expect(compressionPercent(1000, 1200)).toBe(-20);
    expect(compressionPercent(0, 100)).toBe(0);
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.00 MB');
  });

  it('reads blobs as data URLs', async () => {
    const url = await readBlobAsDataUrl(new Blob(['hello'], { type: 'text/plain' }));
    expect(url).toBe('data:text/plain;base64,aGVsbG8=');
  });
});

describe('hash generator', () => {
  it('computes MD5, SHA-1 and SHA-256 for known input', async () => {
    expect(await computeHash('hello', 'MD5')).toBe('5d41402abc4b2a76b9719d911017c592');
    expect(await computeHash('hello', 'SHA-1')).toBe('aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d');
    expect(await computeHash('hello', 'SHA-256')).toBe(
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
    );
  });

  it('computes longer SHA digests and the empty-string digest', async () => {
    expect(await computeHash('hello', 'SHA-384')).toHaveLength(96);
    expect(await computeHash('hello', 'SHA-512')).toHaveLength(128);
    expect(await computeHash('', 'SHA-256')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
  });

  it('supports computing several selected algorithms in order', async () => {
    expect(HASH_ALGORITHMS).toEqual(['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']);
    const results = await computeHashes('DevKit', ['MD5', 'SHA-256']);
    expect(results.map((entry) => entry.algorithm)).toEqual(['MD5', 'SHA-256']);
    expect(results[0]?.hash).toHaveLength(32);
    expect(results[1]?.hash).toHaveLength(64);
  });
});

describe('color converter', () => {
  it('converts HEX to RGB, HSL and HSV', () => {
    const red = convertColor('#f00');
    expect(red.hex).toBe('#FF0000');
    expect(red.rgb).toEqual({ r: 255, g: 0, b: 0 });
    expect(red.hsl).toEqual({ h: 0, s: 100, l: 50 });
    expect(red.hsv).toEqual({ h: 0, s: 100, v: 100 });
    expect(red.cssRgb).toBe('rgb(255, 0, 0)');
    expect(red.cssHsl).toBe('hsl(0, 100%, 50%)');

    const blue = convertColor('#2563EB');
    expect(blue.rgb).toEqual({ r: 37, g: 99, b: 235 });
    expect(blue.hsl).toEqual({ h: 221, s: 83, l: 53 });
  });

  it('parses rgb(), hsl(), hsv() and percentages', () => {
    expect(parseColor('rgb(37, 99, 235)')).toEqual({ r: 37, g: 99, b: 235 });
    expect(parseColor('rgb(100%, 0%, 0%)')).toEqual({ r: 255, g: 0, b: 0 });
    expect(parseColor('hsl(120, 100%, 50%)')).toEqual({ r: 0, g: 255, b: 0 });
    expect(parseColor('HSV(240, 100%, 100%)')).toEqual({ r: 0, g: 0, b: 255 });
    expect(parseColor('hsb(0, 0%, 100%)')).toEqual({ r: 255, g: 255, b: 255 });
  });

  it('round-trips primary colors through HSL and HSV', () => {
    for (const rgb of [
      { r: 255, g: 0, b: 0 },
      { r: 0, g: 255, b: 0 },
      { r: 0, g: 0, b: 255 },
      { r: 255, g: 255, b: 255 },
      { r: 0, g: 0, b: 0 },
    ]) {
      expect(hslToRgb(rgbToHsl(rgb))).toEqual(rgb);
      expect(hsvToRgb(rgbToHsv(rgb))).toEqual(rgb);
    }
    expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
    expect(rgbToHex({ r: 300, g: -10, b: 15 })).toBe('#FF000F');
  });

  it('handles grayscale and hue normalization', () => {
    expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, l: 50 });
    expect(rgbToHsv({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, v: 50 });
    expect(hsvToRgb({ h: -60, s: 100, v: 100 })).toEqual({ r: 255, g: 0, b: 255 });
  });

  it('rejects unsupported or malformed colors', () => {
    for (const value of ['', '#12', '#12345', 'red', 'rgb(300, 0, 0)', 'hsl(0, 120%, 50%)', 'rgb(1, 2)', 'hsv(0, 50%, 120%)', 'rgb(1, 2, 3 / 0.5)']) {
      expectToolError(() => parseColor(value), 'errors.invalidColor');
    }
  });
});
