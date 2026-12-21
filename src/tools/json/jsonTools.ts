import { parseTree, printParseErrorCode, type ParseError } from 'jsonc-parser';
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { ToolError } from '@/lib/toolError';

export type JsonIndent = 2 | 4 | '\t';

export interface JsonLocation {
  line?: number;
  column?: number;
}

export interface JsonValidationResult extends JsonLocation {
  valid: boolean;
  message?: string;
}

export type JsonDiffKind = 'added' | 'removed' | 'changed';

export interface JsonDiffEntry {
  path: string;
  kind: JsonDiffKind;
  before?: unknown;
  after?: unknown;
}

const MAX_DIFF_ENTRIES = 5_000;

interface JsonParseError extends JsonLocation {
  message: string;
}

function lineColumnAt(input: string, offset: number): Required<JsonLocation> {
  let line = 1;
  let column = 1;
  for (let index = 0; index < Math.min(offset, input.length); index += 1) {
    if (input[index] === '\n') {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { line, column };
}

/**
 * V8's JSON.parse error messages do not always contain a location. jsonc-parser
 * gives us a reliable byte offset, which is converted to a 1-based line/column.
 */
function getFirstJsonParseError(input: string): JsonParseError | undefined {
  const errors: ParseError[] = [];
  parseTree(input, errors, {
    disallowComments: true,
    allowTrailingComma: false,
    allowEmptyContent: false,
  });
  const first = errors[0];
  if (!first) return undefined;
  const { line, column } = lineColumnAt(input, first.offset);
  return {
    line,
    column,
    message: `${printParseErrorCode(first.error)} (line ${line}, column ${column})`,
  };
}

/** Parse JSON, converting the engine's SyntaxError into a localized tool error. */
export function parseJson(input: string): unknown {
  try {
    return JSON.parse(input) as unknown;
  } catch {
    const detail = getFirstJsonParseError(input);
    throw new ToolError('errors.invalidJson', {
      message: detail?.message ?? 'Unexpected JSON syntax error',
    });
  }
}

export function formatJson(input: string, indent: JsonIndent = 2): string {
  return JSON.stringify(parseJson(input), null, indent);
}

export function minifyJson(input: string): string {
  return JSON.stringify(parseJson(input));
}

/** Structured validation result with best-effort line/column extraction. */
export function validateJson(input: string): JsonValidationResult {
  try {
    JSON.parse(input);
    return { valid: true };
  } catch {
    const detail = getFirstJsonParseError(input);
    if (!detail) {
      return {
        valid: false,
        message: 'Unexpected JSON syntax error',
        line: 1,
        column: 1,
      };
    }
    return { valid: false, message: detail.message, line: detail.line, column: detail.column };
  }
}

interface DiffContext {
  entries: JsonDiffEntry[];
  truncated: boolean;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepEqualJson(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((value, index) => deepEqualJson(value, right[index]))
    );
  }
  if (isPlainObject(left) && isPlainObject(right)) {
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);
    if (leftKeys.length !== rightKeys.length) return false;
    return leftKeys.every(
      (key) => Object.prototype.hasOwnProperty.call(right, key) && deepEqualJson(left[key], right[key]),
    );
  }
  return false;
}

function appendPath(path: string, key: string): string {
  return /^[A-Za-z_$][\w$]*$/.test(key)
    ? `${path}.${key}`
    : `${path}[${JSON.stringify(key)}]`;
}

function pushEntry(context: DiffContext, entry: JsonDiffEntry): void {
  if (context.entries.length >= MAX_DIFF_ENTRIES) {
    context.truncated = true;
    return;
  }
  context.entries.push(entry);
}

function diffValues(before: unknown, after: unknown, path: string, context: DiffContext): void {
  if (context.truncated) return;

  if (Array.isArray(before) && Array.isArray(after)) {
    const length = Math.max(before.length, after.length);
    for (let index = 0; index < length; index += 1) {
      const childPath = `${path}[${index}]`;
      if (index >= before.length) {
        pushEntry(context, { path: childPath, kind: 'added', after: after[index] });
      } else if (index >= after.length) {
        pushEntry(context, { path: childPath, kind: 'removed', before: before[index] });
      } else {
        diffValues(before[index], after[index], childPath, context);
      }
      if (context.truncated) return;
    }
    return;
  }

  if (isPlainObject(before) && isPlainObject(after)) {
    const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
    for (const key of keys) {
      const inBefore = Object.prototype.hasOwnProperty.call(before, key);
      const inAfter = Object.prototype.hasOwnProperty.call(after, key);
      const childPath = appendPath(path, key);
      if (!inBefore) {
        pushEntry(context, { path: childPath, kind: 'added', after: after[key] });
      } else if (!inAfter) {
        pushEntry(context, { path: childPath, kind: 'removed', before: before[key] });
      } else {
        diffValues(before[key], after[key], childPath, context);
      }
      if (context.truncated) return;
    }
    return;
  }

  if (!deepEqualJson(before, after)) {
    pushEntry(context, { path, kind: 'changed', before, after });
  }
}

/**
 * Compare two parsed JSON values and return a flat list of changes.
 * Object keys and array indices are visited in document order. The result is
 * capped at 5,000 entries to keep rendering bounded.
 */
export function diffJson(before: unknown, after: unknown): JsonDiffEntry[] {
  const context: DiffContext = { entries: [], truncated: false };
  diffValues(before, after, '$', context);
  return context.entries;
}

/** Compare two JSON strings. Both inputs must be valid JSON. */
export function diffJsonText(beforeText: string, afterText: string): JsonDiffEntry[] {
  return diffJson(parseJson(beforeText), parseJson(afterText));
}

export function yamlToJson(input: string): string {
  try {
    const value = parseYaml(input) as unknown;
    return JSON.stringify(value, null, 2) ?? 'null';
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    throw new ToolError('errors.invalidYaml', { message });
  }
}

export function jsonToYaml(input: string): string {
  const value = parseJson(input);
  try {
    return stringifyYaml(value, { indent: 2, lineWidth: 0 }).trimEnd();
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    throw new ToolError('errors.invalidYaml', { message });
  }
}
