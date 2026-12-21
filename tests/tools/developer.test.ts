import { describe, expect, it } from 'vitest';
import { ToolError } from '@/lib/toolError';
import {
  formatCss,
  formatJavaScript,
  formatSqlQuery,
} from '@/tools/developer/formatterTools';
import {
  createRegex,
  findRegexMatches,
} from '@/tools/developer/regexTools';
import { generateUuids, generateUuidV4 } from '@/tools/developer/uuidTools';

function expectToolError(action: () => unknown, key: string) {
  expect(action).toThrow(ToolError);
  try {
    action();
  } catch (error) {
    expect((error as ToolError).key).toBe(key);
  }
}

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('UUID generator', () => {
  it('generates RFC 4122 version 4 UUIDs', () => {
    expect(generateUuidV4()).toMatch(UUID_V4);
    const values = generateUuids(25);
    expect(values).toHaveLength(25);
    expect(new Set(values).size).toBe(25);
    for (const value of values) expect(value).toMatch(UUID_V4);
  });

  it('supports uppercase output', () => {
    const [value] = generateUuids(1, true);
    expect(value).toBe(value?.toUpperCase());
    expect(value).toMatch(/^[0-9A-F-]+$/);
  });

  it('rejects counts outside 1–100', () => {
    expectToolError(() => generateUuids(0), 'errors.invalidCount');
    expectToolError(() => generateUuids(101), 'errors.invalidCount');
    expectToolError(() => generateUuids(1.5), 'errors.invalidCount');
  });
});

describe('regex tester', () => {
  it('finds global matches, indices and capture groups', () => {
    const result = findRegexMatches('(\\w+)@(\\w+)\\.com', 'gi', 'Ada: ada@example.com, dev@test.com');
    expect(result.truncated).toBe(false);
    expect(result.matches).toHaveLength(2);
    expect(result.matches[0]).toMatchObject({
      match: 'ada@example.com',
      index: 5,
      groups: ['ada', 'example'],
    });
    expect(result.matches[1]?.match).toBe('dev@test.com');
  });

  it('exposes named groups', () => {
    const result = findRegexMatches('(?<user>\\w+)@(?<domain>[\\w.]+)', 'g', 'ada@example.com');
    expect(result.matches[0]?.namedGroups).toEqual({ user: 'ada', domain: 'example.com' });
  });

  it('returns no matches for non-matching input', () => {
    expect(findRegexMatches('^\\d+$', 'g', 'abc').matches).toEqual([]);
  });

  it('handles zero-length matches without looping forever', () => {
    const result = findRegexMatches('', 'g', 'ab');
    expect(result.matches.map((match) => match.index)).toEqual([0, 1, 2]);
  });

  it('caps results and reports truncation', () => {
    const result = findRegexMatches('a', 'g', 'aaaa', 2);
    expect(result.matches).toHaveLength(2);
    expect(result.truncated).toBe(true);
  });

  it('rejects invalid patterns, flags and oversized patterns', () => {
    expect(() => createRegex('(', 'g')).toThrow(ToolError);
    expectToolError(() => createRegex('(', 'g'), 'errors.invalidRegex');
    expectToolError(() => createRegex('abc', 'zz'), 'errors.invalidRegex');
    expectToolError(() => createRegex('a'.repeat(501), 'g'), 'errors.regexTooLong');
  });

  it('rejects oversized test strings', () => {
    expectToolError(
      () => findRegexMatches('a', 'g', 'a'.repeat(20_001)),
      'errors.inputTooLarge',
    );
  });
});

describe('SQL formatter', () => {
  const query = 'select u.id, u.name from users u where u.active = 1 and u.role = \'admin\' order by u.name desc';

  it('formats queries with upper-case keywords and configurable indentation', () => {
    const output = formatSqlQuery(query, { dialect: 'sql', keywordCase: 'upper', indent: 2 });
    expect(output).toContain('SELECT');
    expect(output).toContain('FROM');
    expect(output).toContain('WHERE');
    expect(output).toContain('\n  ');
    expect(output).toContain('ORDER BY');
  });

  it('supports lower-case keywords and tabs', () => {
    const output = formatSqlQuery(query, {
      dialect: 'postgresql',
      keywordCase: 'lower',
      indent: 'tab',
    });
    expect(output).toContain('select');
    expect(output).toContain('\t');
    expect(output).not.toContain('SELECT');
  });

  it('supports dialect-specific syntax', () => {
    const output = formatSqlQuery('select top 10 [name] from [users]', {
      dialect: 'tsql',
      keywordCase: 'upper',
      indent: 2,
    });
    expect(output).toContain('SELECT');
    expect(output).toContain('TOP 10');
    expect(output).toContain('[users]');
  });
});

describe('JavaScript and CSS formatters', () => {
  it('formats JavaScript with Prettier', async () => {
    const output = await formatJavaScript('const x={a:1,b:[1,2]};function f(){return x}');
    expect(output).toContain('const x = {');
    expect(output).toContain('function f() {');
    expect(output.endsWith('\n')).toBe(true);
  }, 15_000);

  it('formats CSS with Prettier', async () => {
    const output = await formatCss('a{color:red;margin:0}');
    expect(output).toContain('a {');
    expect(output).toContain('color: red;');
    expect(output).toContain('margin: 0;');
  }, 15_000);

  it('reports JavaScript syntax errors as localized tool errors', async () => {
    await expect(formatJavaScript('const = ;')).rejects.toBeInstanceOf(ToolError);
  }, 15_000);
});
