import { ToolError } from '@/lib/toolError';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface HsvColor {
  h: number;
  s: number;
  v: number;
}

export interface ColorConversion {
  hex: string;
  rgb: RgbColor;
  hsl: HslColor;
  hsv: HsvColor;
  cssRgb: string;
  cssHsl: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360;
}

function round(value: number): number {
  return Math.round(value);
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  return `#${[r, g, b]
    .map((channel) => clamp(round(channel), 0, 255).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

export function rgbToHsl(rgb: RgbColor): HslColor {
  const red = clamp(rgb.r, 0, 255) / 255;
  const green = clamp(rgb.g, 0, 255) / 255;
  const blue = clamp(rgb.b, 0, 255) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;

  let hue = 0;
  let saturation = 0;

  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === red) hue = 60 * (((green - blue) / delta) % 6);
    else if (max === green) hue = 60 * ((blue - red) / delta + 2);
    else hue = 60 * ((red - green) / delta + 4);
  }

  return {
    h: round(normalizeHue(hue)),
    s: round(clamp(saturation * 100, 0, 100)),
    l: round(clamp(lightness * 100, 0, 100)),
  };
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hue = normalizeHue(h);
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const segment = hue / 60;
  const x = chroma * (1 - Math.abs((segment % 2) - 1));
  const matched = lightness - chroma / 2;

  let red = 0;
  let green = 0;
  let blue = 0;
  if (segment < 1) [red, green, blue] = [chroma, x, 0];
  else if (segment < 2) [red, green, blue] = [x, chroma, 0];
  else if (segment < 3) [red, green, blue] = [0, chroma, x];
  else if (segment < 4) [red, green, blue] = [0, x, chroma];
  else if (segment < 5) [red, green, blue] = [x, 0, chroma];
  else [red, green, blue] = [chroma, 0, x];

  return {
    r: round((red + matched) * 255),
    g: round((green + matched) * 255),
    b: round((blue + matched) * 255),
  };
}

export function rgbToHsv(rgb: RgbColor): HsvColor {
  const red = clamp(rgb.r, 0, 255) / 255;
  const green = clamp(rgb.g, 0, 255) / 255;
  const blue = clamp(rgb.b, 0, 255) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;

  let hue = 0;
  if (delta !== 0) {
    if (max === red) hue = 60 * (((green - blue) / delta) % 6);
    else if (max === green) hue = 60 * ((blue - red) / delta + 2);
    else hue = 60 * ((red - green) / delta + 4);
  }

  return {
    h: round(normalizeHue(hue)),
    s: round(max === 0 ? 0 : clamp((delta / max) * 100, 0, 100)),
    v: round(clamp(max * 100, 0, 100)),
  };
}

export function hsvToRgb({ h, s, v }: HsvColor): RgbColor {
  const hue = normalizeHue(h);
  const saturation = clamp(s, 0, 100) / 100;
  const value = clamp(v, 0, 100) / 100;
  const chroma = value * saturation;
  const segment = hue / 60;
  const x = chroma * (1 - Math.abs((segment % 2) - 1));
  const matched = value - chroma;

  let red = 0;
  let green = 0;
  let blue = 0;
  if (segment < 1) [red, green, blue] = [chroma, x, 0];
  else if (segment < 2) [red, green, blue] = [x, chroma, 0];
  else if (segment < 3) [red, green, blue] = [0, chroma, x];
  else if (segment < 4) [red, green, blue] = [0, x, chroma];
  else if (segment < 5) [red, green, blue] = [x, 0, chroma];
  else [red, green, blue] = [chroma, 0, x];

  return {
    r: round((red + matched) * 255),
    g: round((green + matched) * 255),
    b: round((blue + matched) * 255),
  };
}

function parseHex(value: string): RgbColor | null {
  if (!/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value)) return null;
  const hex = value.slice(1);
  const expanded =
    hex.length === 3
      ? hex
          .split('')
          .map((character) => character + character)
          .join('')
      : hex;
  return {
    r: Number.parseInt(expanded.slice(0, 2), 16),
    g: Number.parseInt(expanded.slice(2, 4), 16),
    b: Number.parseInt(expanded.slice(4, 6), 16),
  };
}

function parseArgs(content: string): string[] | null {
  const args = content.trim().split(/[\s,/]+/).filter(Boolean);
  return args.length === 3 ? args : null;
}

function parseChannel(value: string): number | null {
  const percent = value.endsWith('%');
  const numeric = Number(percent ? value.slice(0, -1) : value);
  if (!Number.isFinite(numeric)) return null;
  return percent ? (numeric / 100) * 255 : numeric;
}

function parsePercent(value: string): number | null {
  const numeric = Number(value.endsWith('%') ? value.slice(0, -1) : value);
  if (!Number.isFinite(numeric)) return null;
  return numeric;
}

function parseHue(value: string): number | null {
  const numeric = Number(value.endsWith('deg') ? value.slice(0, -3) : value);
  return Number.isFinite(numeric) ? numeric : null;
}

/**
 * Parse HEX, rgb(), hsl() or hsv()/hsb() into an sRGB triple.
 * Throws ToolError('errors.invalidColor') for anything else.
 */
export function parseColor(input: string): RgbColor {
  const value = input.trim();
  if (value.length === 0) throw new ToolError('errors.invalidColor');

  if (value.startsWith('#')) {
    const hex = parseHex(value);
    if (!hex) throw new ToolError('errors.invalidColor');
    return hex;
  }

  const functional = /^(rgba?|hsla?|hsva?|hsba?)\((.*)\)$/i.exec(value);
  if (!functional) throw new ToolError('errors.invalidColor');

  const name = (functional[1] ?? '').toLowerCase();
  const args = parseArgs(functional[2] ?? '');
  if (!args) throw new ToolError('errors.invalidColor');

  if (name === 'rgb') {
    const channels = args.map(parseChannel);
    if (channels.some((channel) => channel === null)) throw new ToolError('errors.invalidColor');
    const [r, g, b] = channels as number[];
    if (r === undefined || g === undefined || b === undefined) throw new ToolError('errors.invalidColor');
    if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255) {
      throw new ToolError('errors.invalidColor');
    }
    return { r: round(r), g: round(g), b: round(b) };
  }

  const hue = parseHue(args[0] ?? '');
  const second = parsePercent(args[1] ?? '');
  const third = parsePercent(args[2] ?? '');
  if (hue === null || second === null || third === null) {
    throw new ToolError('errors.invalidColor');
  }
  if (second < 0 || second > 100 || third < 0 || third > 100) {
    throw new ToolError('errors.invalidColor');
  }

  if (name === 'hsl') return hslToRgb({ h: hue, s: second, l: third });
  return hsvToRgb({ h: hue, s: second, v: third });
}

export function convertColor(input: string): ColorConversion {
  const rgb = parseColor(input);
  const hsl = rgbToHsl(rgb);
  const hsv = rgbToHsv(rgb);
  return {
    hex: rgbToHex(rgb),
    rgb,
    hsl,
    hsv,
    cssRgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    cssHsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
  };
}
