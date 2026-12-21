import type { TranslationKey } from '@/i18n';
import { MAX_REGEX_MATCHES, MAX_SMALL_TEXT_LENGTH } from '@/lib/limits';
import { ToolError } from '@/lib/toolError';

export const MAX_PATTERN_LENGTH = 500;
export const ALLOWED_REGEX_FLAGS = 'dgimsuvy';

export interface RegexMatchResult {
  match: string;
  index: number;
  groups: string[];
  namedGroups?: Record<string, string | undefined>;
}

export interface RegexRunResult {
  matches: RegexMatchResult[];
  truncated: boolean;
}

export interface RegexWorkerRequest {
  pattern: string;
  flags: string;
  input: string;
}

export type RegexWorkerResponse =
  | { ok: true; result: RegexRunResult }
  | { ok: false; key: TranslationKey; params?: Record<string, string | number> };

/**
 * Validate a pattern and compile it. The UI runs this inside a Worker with a
 * hard timeout, so catastrophic backtracking cannot freeze the main thread.
 */
export function createRegex(pattern: string, flags: string): RegExp {
  if (pattern.length > MAX_PATTERN_LENGTH) {
    throw new ToolError('errors.regexTooLong', { limit: MAX_PATTERN_LENGTH });
  }
  try {
    const globalFlags = flags.includes('g') ? flags : `${flags}g`;
    return new RegExp(pattern, globalFlags);
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    throw new ToolError('errors.invalidRegex', { message });
  }
}

export function findRegexMatches(
  pattern: string,
  flags: string,
  input: string,
  maxMatches = MAX_REGEX_MATCHES,
): RegexRunResult {
  if (input.length > MAX_SMALL_TEXT_LENGTH) {
    throw new ToolError('errors.inputTooLarge', { limit: MAX_SMALL_TEXT_LENGTH });
  }

  const regex = createRegex(pattern, flags);
  const matches: RegexMatchResult[] = [];
  let truncated = false;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    if (matches.length >= maxMatches) {
      truncated = true;
      break;
    }

    matches.push({
      match: match[0],
      index: match.index,
      groups: match.slice(1).map((group) => group ?? ''),
      namedGroups: match.groups ? { ...match.groups } : undefined,
    });

    if (match[0] === '') {
      regex.lastIndex += 1;
      if (regex.lastIndex > input.length) break;
    }
  }

  return { matches, truncated };
}
