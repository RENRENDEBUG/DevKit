import type { TranslationKey } from '@/i18n';

/**
 * Errors thrown by pure tool logic. The UI maps the translation key and its
 * parameters to the active language, so logic stays independent of i18n.
 */
export class ToolError extends Error {
  readonly key: TranslationKey;
  readonly params?: Record<string, string | number>;

  constructor(key: TranslationKey, params?: Record<string, string | number>) {
    super(key);
    this.name = 'ToolError';
    this.key = key;
    this.params = params;
  }
}

type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

/** Convert any thrown value into a user-facing, localized message. */
export function getErrorMessage(error: unknown, t: Translate): string {
  if (error instanceof ToolError) {
    return t(error.key, error.params);
  }
  return t('errors.unexpected');
}
