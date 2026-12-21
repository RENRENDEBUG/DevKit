import type { CategoryId } from './types';

/**
 * Per-tool accent colours keep the homepage grid lively (blue, violet, green,
 * amber and cyan tiles) while still being driven by registry IDs. Unknown IDs
 * fall back to a category colour.
 */
export type ToolToneName = 'blue' | 'violet' | 'green' | 'amber' | 'cyan' | 'rose';

export interface ToolToneClasses {
  /** Full gradient tile classes, e.g. on a 44px icon tile. */
  tile: string;
  /** Soft tinted surface and accent icon, used in search results and category headers. */
  surface: string;
  icon: string;
}

export const TOOL_TONE_CLASSES: Record<ToolToneName, ToolToneClasses> = {
  blue: {
    tile: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25',
    surface: 'bg-blue-500/10',
    icon: 'text-blue-600 dark:text-blue-400',
  },
  violet: {
    tile: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25',
    surface: 'bg-violet-500/10',
    icon: 'text-violet-600 dark:text-violet-400',
  },
  green: {
    tile: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25',
    surface: 'bg-emerald-500/10',
    icon: 'text-emerald-600 dark:text-emerald-400',
  },
  amber: {
    tile: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25',
    surface: 'bg-amber-500/10',
    icon: 'text-amber-600 dark:text-amber-400',
  },
  cyan: {
    tile: 'bg-gradient-to-br from-cyan-500 to-sky-600 text-white shadow-lg shadow-cyan-500/25',
    surface: 'bg-cyan-500/10',
    icon: 'text-cyan-600 dark:text-cyan-400',
  },
  rose: {
    tile: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/25',
    surface: 'bg-rose-500/10',
    icon: 'text-rose-600 dark:text-rose-400',
  },
};

export const TOOL_TONES: Record<string, ToolToneName> = {
  'json-formatter': 'blue',
  'json-validator': 'blue',
  'json-minifier': 'cyan',
  'json-diff': 'green',
  'yaml-converter': 'amber',
  base64: 'violet',
  'url-encoder': 'blue',
  'html-entities': 'amber',
  'unicode-converter': 'cyan',
  'jwt-decoder': 'violet',
  'uuid-generator': 'green',
  'regex-tester': 'amber',
  'sql-formatter': 'blue',
  'js-formatter': 'amber',
  'css-formatter': 'cyan',
  'timestamp-converter': 'blue',
  'unix-time': 'cyan',
  'number-base': 'green',
  'byte-converter': 'amber',
  'cron-parser': 'violet',
  'http-status': 'cyan',
  'api-tester': 'blue',
  'http-header-parser': 'violet',
  'dns-lookup': 'green',
  'ip-calculator': 'blue',
  'image-compressor': 'green',
  'image-to-base64': 'cyan',
  'hash-generator': 'violet',
  'markdown-preview': 'blue',
  'color-converter': 'blue',
};

const CATEGORY_TONES: Record<CategoryId, ToolToneName> = {
  json: 'blue',
  encoding: 'violet',
  developer: 'amber',
  time: 'cyan',
  network: 'cyan',
  media: 'rose',
};

export function getToolTone(toolId: string, category?: CategoryId): ToolToneClasses {
  const tone = TOOL_TONES[toolId] ?? (category ? CATEGORY_TONES[category] : 'blue');
  return TOOL_TONE_CLASSES[tone];
}
