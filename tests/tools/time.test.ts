import { describe, expect, it } from 'vitest';
import { ToolError } from '@/lib/toolError';
import {
  BYTE_UNITS,
  convertBase,
  convertByteValue,
  getTimestampFields,
  parseCronExpression,
  parseIntegerInBase,
  parseTimestampInput,
} from '@/tools/time/timeTools';

function expectToolError(action: () => unknown, key: string) {
  expect(action).toThrow(ToolError);
  try {
    action();
  } catch (error) {
    expect((error as ToolError).key).toBe(key);
  }
}

const iso = (date: Date | undefined) => date?.toISOString();

describe('timestamp converter', () => {
  it('parses Unix seconds and milliseconds in auto mode', () => {
    expect(iso(parseTimestampInput('1700000000'))).toBe('2023-11-14T22:13:20.000Z');
    expect(iso(parseTimestampInput('1700000000000'))).toBe('2023-11-14T22:13:20.000Z');
  });

  it('honours explicit units', () => {
    expect(iso(parseTimestampInput('1700000000', 'seconds'))).toBe('2023-11-14T22:13:20.000Z');
    expect(iso(parseTimestampInput('1700000000000', 'milliseconds'))).toBe(
      '2023-11-14T22:13:20.000Z',
    );
    expect(iso(parseTimestampInput('2024-01-02T03:04:05Z', 'date'))).toBe(
      '2024-01-02T03:04:05.000Z',
    );
    expect(iso(parseTimestampInput('2024-01-02T03:04:05Z'))).toBe('2024-01-02T03:04:05.000Z');
  });

  it('returns all useful timestamp fields', () => {
    const fields = getTimestampFields(new Date('2023-11-14T22:13:20.500Z'), 'en-US');
    expect(fields.unixSeconds).toBe(1_700_000_000);
    expect(fields.unixMilliseconds).toBe(1_700_000_000_500);
    expect(fields.iso).toBe('2023-11-14T22:13:20.500Z');
    expect(fields.utc).toContain('14 Nov 2023');
    expect(fields.local.length).toBeGreaterThan(8);
  });

  it('rejects invalid timestamps and dates', () => {
    expectToolError(() => parseTimestampInput('not a date'), 'errors.invalidTimestamp');
    expectToolError(() => parseTimestampInput(''), 'errors.invalidTimestamp');
    expectToolError(
      () => parseTimestampInput('999999999999999999999', 'milliseconds'),
      'errors.invalidTimestamp',
    );
  });
});

describe('number base converter', () => {
  it('converts between common bases, including negative numbers', () => {
    expect(convertBase('255', 10, 16)).toBe('FF');
    expect(convertBase('FF', 16, 2)).toBe('11111111');
    expect(convertBase('1010', 2, 10)).toBe('10');
    expect(convertBase('-1010', 2, 10)).toBe('-10');
    expect(convertBase('zz', 36, 10)).toBe('1295');
  });

  it('supports large integers beyond Number.MAX_SAFE_INTEGER', () => {
    const large = '9007199254740993123456789';
    expect(parseIntegerInBase(large, 10) > BigInt(Number.MAX_SAFE_INTEGER)).toBe(true);
    expect(convertBase(convertBase(large, 10, 36), 36, 10)).toBe(large);
  });

  it('rejects invalid bases, digits and values', () => {
    expectToolError(() => convertBase('10', 1, 10), 'errors.invalidBase');
    expectToolError(() => convertBase('10', 10, 37), 'errors.invalidBase');
    expectToolError(() => convertBase('2', 2, 10), 'errors.digitOutOfRange');
    expectToolError(() => convertBase('G', 16, 10), 'errors.digitOutOfRange');
    expectToolError(() => convertBase('', 10, 16), 'errors.invalidNumber');
    expectToolError(() => convertBase('-', 10, 16), 'errors.invalidNumber');
  });
});

describe('byte converter', () => {
  it('converts decimal and binary units', () => {
    const values = convertByteValue('1', 'MB');
    const map = Object.fromEntries(values.map((entry) => [entry.unit, entry.value]));
    expect(map.B).toBe(1_000_000);
    expect(map.KB).toBe(1_000);
    expect(map.MiB).toBeCloseTo(0.9536743164, 8);
    expect(map.KiB).toBeCloseTo(976.5625, 8);
    expect(values).toHaveLength(BYTE_UNITS.length);
  });

  it('converts from binary units', () => {
    const map = Object.fromEntries(
      convertByteValue('1', 'KiB').map((entry) => [entry.unit, entry.value]),
    );
    expect(map.B).toBe(1024);
    expect(map.KB).toBe(1.024);
  });

  it('rejects negative or invalid values', () => {
    expectToolError(() => convertByteValue('-1', 'MB'), 'errors.invalidByteValue');
    expectToolError(() => convertByteValue('abc', 'MB'), 'errors.invalidByteValue');
    expectToolError(() => convertByteValue('', 'MB'), 'errors.invalidByteValue');
  });
});

describe('cron parser', () => {
  const from = new Date('2026-01-01T00:00:00.000Z');

  it('parses five fields and previews future runs', () => {
    const result = parseCronExpression('*/15 * * * *', 5, from);
    expect(result.fields.map((field) => field.value)).toEqual(['*/15', '*', '*', '*', '*']);
    expect(result.fields.map((field) => field.name)).toEqual([
      'minute',
      'hour',
      'dayOfMonth',
      'month',
      'dayOfWeek',
    ]);
    expect(result.runs).toHaveLength(5);
    expect(iso(result.runs[0])).toBe('2026-01-01T00:15:00.000Z');
    expect(iso(result.runs[1])).toBe('2026-01-01T00:30:00.000Z');
    for (const run of result.runs) expect(run.getTime()).toBeGreaterThan(from.getTime());
  });

  it('parses daily schedules', () => {
    const result = parseCronExpression('30 9 * * 1-5', 3, from);
    expect(result.fields[0]).toEqual({ name: 'minute', value: '30' });
    expect(result.runs).toHaveLength(3);
    expect(result.runs[0]?.getMinutes()).toBe(30);
    expect(new Set(result.runs.map((run) => run.getHours())).size).toBe(1);
  });

  it('rejects expressions with the wrong field count', () => {
    expectToolError(() => parseCronExpression('* * * *'), 'errors.cronFieldCount');
    expectToolError(() => parseCronExpression('* * * * * *'), 'errors.cronFieldCount');
    expectToolError(() => parseCronExpression(''), 'errors.cronFieldCount');
  });

  it('rejects invalid field syntax', () => {
    expectToolError(() => parseCronExpression('not a cron'), 'errors.cronFieldCount');
    expectToolError(() => parseCronExpression('99 * * * *'), 'errors.invalidCron');
  });
});
