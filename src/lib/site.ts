/** Public project links. Override the repository URL with VITE_GITHUB_URL at build time. */
export const GITHUB_URL =
  (import.meta.env.VITE_GITHUB_URL as string | undefined)?.trim() ||
  'https://github.com/devkit-tools/devkit';

export const SITE_NAME = 'DevKit';
export const SITE_TAGLINE = 'The Open Source Developer Toolbox';
export const TOOL_COUNT = 30;
