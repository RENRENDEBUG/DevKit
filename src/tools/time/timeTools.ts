import { parseExpression } from 'cron-parser';
import { ToolError } from '@/lib/toolError';

/* -------------------------------------------------------------------------- */
/* Timestamp & Unix time                                                      */
/* -------------------------------------------------------------------------- */

export type TimestampUnit = 'auto' | 'seconds' | 'milliseconds' | 'date';

export interface TimestampFields {
  unixSeconds: number;
  unixMilliseconds: number;
  iso: string;
  utc: string;
  local: string;
}

function assertValidDate(date: Date): Date {
  if (Number.isNaN(date.getTime())) {
    throw new ToolError('errors.invalidTimestamp');
  }
  return date;
}

/**
 * Parse a timestamp or date string into a Date.
 * With "auto", small numeric values are seconds and large values are
 * milliseconds. Date strings are delegated to the browser's ISO/RFC parser.
 */
export function parseTimestampInput(input: string, unit: TimestampUnit = 'auto'): Date {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new ToolError('errors.invalidTimestamp');
  }

  const numeric = /^[+-]?\d+(?:\.\d+)?$/.test(trimmed);

  if (unit === 'date' || (unit === 'auto' && !numeric)) {
    return assertValidDate(new Date(trimmed));
  }

  const value = Number(trimmed);
  if (!Number.isFinite(value)) {
    throw new ToolError('errors.invalidTimestamp');
  }

  let treatAsMilliseconds: boolean;
  if (unit === 'milliseconds') treatAsMilliseconds = true;
  else if (unit === 'seconds') treatAsMilliseconds = false;
  else treatAsMilliseconds = Math.abs(value) >= 100_000_000_000;

  return assertValidDate(new Date(treatAsMilliseconds ? value : value * 1000));
}

export function getTimestampFields(date: Date, locale = 'en-US'): TimestampFields {
  const valid = assertValidDate(date);
  const milliseconds = valid.getTime();
  return {
    unixSeconds: Math.floor(milliseconds / 1000),
    unixMilliseconds: milliseconds,
    iso: valid.toISOString(),
    utc: valid.toUTCString(),
    local: valid.toLocaleString(locale, { dateStyle: 'full', timeStyle: 'long' }),
  };
}

/* -------------------------------------------------------------------------- */
/* Number base conversion                                                     */
/* -------------------------------------------------------------------------- */

export function assertValidBase(base: number): void {
  if (!Number.isInteger(base) || base < 2 || base > 36) {
    throw new ToolError('errors.invalidBase');
  }
}

/** Parse an arbitrary-precision signed integer in bases 2–36 using BigInt. */
export function parseIntegerInBase(input: string, base: number): bigint {
  assertValidBase(base);
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new ToolError('errors.invalidNumber');
  }

  let sign = 1n;
  let digits = trimmed;
  if (digits.startsWith('-') || digits.startsWith('+')) {
    sign = digits.startsWith('-') ? -1n : 1n;
    digits = digits.slice(1);
  }
  if (digits.length === 0) {
    throw new ToolError('errors.invalidNumber');
  }

  let value = 0n;
  const radix = BigInt(base);
  for (const character of digits.toUpperCase()) {
    const digit = parseInt(character, 36);
    if (Number.isNaN(digit) || digit >= base) {
      throw new ToolError('errors.digitOutOfRange', { digit: character, base });
    }
    value = value * radix + BigInt(digit);
  }
  return sign * value;
}

export function convertBase(value: string, fromBase: number, toBase: number): string {
  assertValidBase(fromBase);
  assertValidBase(toBase);
  return parseIntegerInBase(value, fromBase).toString(toBase).toUpperCase();
}

/* -------------------------------------------------------------------------- */
/* Byte conversion                                                            */
/* -------------------------------------------------------------------------- */

export type ByteUnitId = 'B' | 'KB' | 'MB' | 'GB' | 'TB' | 'PB' | 'KiB' | 'MiB' | 'GiB' | 'TiB' | 'PiB';
export type ByteSystem = 'decimal' | 'binary' | 'base';

export interface ByteUnit {
  id: ByteUnitId;
  factor: number;
  system: ByteSystem;
}

export const BYTE_UNITS: ByteUnit[] = [
  { id: 'B', factor: 1, system: 'base' },
  { id: 'KB', factor: 1e3, system: 'decimal' },
  { id: 'MB', factor: 1e6, system: 'decimal' },
  { id: 'GB', factor: 1e9, system: 'decimal' },
  { id: 'TB', factor: 1e12, system: 'decimal' },
  { id: 'PB', factor: 1e15, system: 'decimal' },
  { id: 'KiB', factor: 1024, system: 'binary' },
  { id: 'MiB', factor: 1024 ** 2, system: 'binary' },
  { id: 'GiB', factor: 1024 ** 3, system: 'binary' },
  { id: 'TiB', factor: 1024 ** 4, system: 'binary' },
  { id: 'PiB', factor: 1024 ** 5, system: 'binary' },
];

export interface ByteConversion {
  unit: ByteUnitId;
  value: number;
}

export function parseByteValue(input: string): number {
  const trimmed = input.trim().replace(/,/g, '');
  const value = Number(trimmed);
  if (trimmed.length === 0 || !Number.isFinite(value) || value < 0) {
    throw new ToolError('errors.invalidByteValue');
  }
  return value;
}

/** Convert a value in the given unit into every supported decimal/binary unit. */
export function convertByteValue(input: string, fromUnit: ByteUnitId): ByteConversion[] {
  const source = BYTE_UNITS.find((unit) => unit.id === fromUnit);
  if (!source) throw new ToolError('errors.invalidByteValue');
  const value = parseByteValue(input);
  const bytes = value * source.factor;
  if (!Number.isFinite(bytes)) throw new ToolError('errors.invalidByteValue');
  return BYTE_UNITS.map((unit) => ({ unit: unit.id, value: bytes / unit.factor }));
}

/* -------------------------------------------------------------------------- */
/* Cron parsing                                                               */
/* -------------------------------------------------------------------------- */

export type CronFieldName = 'minute' | 'hour' | 'dayOfMonth' | 'month' | 'dayOfWeek';

export interface CronFieldValue {
  name: CronFieldName;
  value: string;
}

const CRON_FIELD_NAMES: CronFieldName[] = ['minute', 'hour', 'dayOfMonth', 'month', 'dayOfWeek'];

export interface CronParseResult {
  fields: CronFieldValue[];
  runs: Date[];
}

/**
 * Parse a standard five-field cron expression and preview its next runs.
 * Cron runs are evaluated relative to "from" (default: now) in local time.
 */
export function parseCronExpression(
  expression: string,
  count = 5,
  from: Date = new Date(),
): CronParseResult {
  const tokens = expression.trim().split(/\s+/).filter(Boolean);
  if (tokens.length !== 5) {
    throw new ToolError('errors.cronFieldCount');
  }

  let interval;
  try {
    interval = parseExpression(tokens.join(' '), { currentDate: from });
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    throw new ToolError('errors.invalidCron', { message });
  }

  const runs: Date[] = [];
  try {
    for (let index = 0; index < count; index += 1) {
      runs.push(interval.next().toDate());
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    throw new ToolError('errors.invalidCron', { message });
  }

  return {
    fields: tokens.map((value, index) => ({
      name: CRON_FIELD_NAMES[index] ?? 'minute',
      value,
    })),
    runs,
  };
}
