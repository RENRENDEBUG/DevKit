/** Public project links. Override the repository URL with VITE_GITHUB_URL at build time. */
export const GITHUB_URL =
  (import.meta.env.VITE_GITHUB_URL as string | undefined)?.trim() ||
  'https://github.com/devkit-tools/devkit';

export const SITE_NAME = 'DevKit';
export const SITE_TAGLINE = 'The Open Source Developer Toolbox';
export const APP_VERSION = '0.1.0';
export const TOOL_COUNT = 30;

/** Useful external links derived from the configured GitHub repository. */
export const DOCUMENTATION_URL = `${GITHUB_URL}#readme`;
export const CONTRIBUTING_URL = `${GITHUB_URL}/blob/main/CONTRIBUTING.md`;
export const SUPPORT_URL = `${GITHUB_URL}/issues`;
export const SECURITY_URL = `${GITHUB_URL}/blob/main/SECURITY.md`;
