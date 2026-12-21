import { describe, expect, it } from 'vitest';
import {
  diffJson,
  diffJsonText,
  formatJson,
  jsonToYaml,
  minifyJson,
  parseJson,
  validateJson,
  yamlToJson,
} from '@/tools/json/jsonTools';
import { ToolError } from '@/lib/toolError';

describe('JSON formatter, validator and minifier', () => {
  it('formats JSON with spaces or tabs', () => {
    expect(formatJson('{"a":1,"b":[true,null]}')).toBe(
      '{\n  "a": 1,\n  "b": [\n    true,\n    null\n  ]\n}',
    );
    expect(formatJson('{"a":1}', '\t')).toBe('{\n\t"a": 1\n}');
    expect(formatJson('{"a":1}', 4)).toBe('{\n    "a": 1\n}');
  });

  it('minifies JSON without changing its value', () => {
    const source = '{ "a": 1, "b": [ true, null ] }';
    expect(minifyJson(source)).toBe('{"a":1,"b":[true,null]}');
    expect(parseJson(minifyJson(source))).toEqual(parseJson(source));
  });

  it('throws a localized ToolError for invalid JSON', () => {
    expect(() => parseJson('{ "a": }')).toThrow(ToolError);
    try {
      parseJson('{ "a": }');
    } catch (error) {
      expect(error).toBeInstanceOf(ToolError);
      expect((error as ToolError).key).toBe('errors.invalidJson');
    }
  });

  it('reports validation success and an error location', () => {
    expect(validateJson('{"ok":true}')).toEqual({ valid: true });

    const invalid = validateJson('{\n  "name": "DevKit",\n  "broken": \n}');
    expect(invalid.valid).toBe(false);
    expect(invalid.line).toBeTypeOf('number');
    expect(invalid.column).toBeTypeOf('number');
    expect(invalid.line).toBeGreaterThanOrEqual(1);
    expect(invalid.message).toBeTruthy();
  });
});

describe('JSON diff', () => {
  it('returns no entries for identical documents', () => {
    expect(diffJson({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 })).toEqual([]);
    expect(diffJsonText('{"a":1}', '{"a":1}')).toEqual([]);
  });

  it('detects added, removed and changed properties with paths', () => {
    const changes = diffJson(
      { name: 'old', removed: true, nested: { value: 1 } },
      { name: 'new', added: true, nested: { value: 2 } },
    );
    expect(changes).toEqual(
      expect.arrayContaining([
        { path: '$.name', kind: 'changed', before: 'old', after: 'new' },
        { path: '$.removed', kind: 'removed', before: true, after: undefined },
        { path: '$.added', kind: 'added', before: undefined, after: true },
        { path: '$.nested.value', kind: 'changed', before: 1, after: 2 },
      ]),
    );
    expect(changes).toHaveLength(4);
  });

  it('detects array additions, removals and edits', () => {
    const changes = diffJson([1, 2, 3], [1, 9]);
    expect(changes).toEqual([
      { path: '$[1]', kind: 'changed', before: 2, after: 9 },
      { path: '$[2]', kind: 'removed', before: 3, after: undefined },
    ]);
  });

  it('treats a type change as one change at that path', () => {
    expect(diffJson({ value: [1, 2] }, { value: { a: 1 } })).toEqual([
      { path: '$.value', kind: 'changed', before: [1, 2], after: { a: 1 } },
    ]);
  });

  it('uses bracket notation for non-identifier keys', () => {
    const changes = diffJson({ 'a-b': 1 }, { 'a-b': 2 });
    expect(changes[0]?.path).toBe('$["a-b"]');
  });
});

describe('YAML converter', () => {
  it('converts YAML to JSON and back', () => {
    const yaml = 'name: DevKit\nfeatures:\n  - json\n  - encoding\n';
    const json = yamlToJson(yaml);
    expect(JSON.parse(json)).toEqual({ name: 'DevKit', features: ['json', 'encoding'] });
    expect(jsonToYaml(json)).toContain('name: DevKit');
    expect(jsonToYaml(json)).toContain('- json');
  });

  it('throws localized errors for invalid YAML and JSON', () => {
    expect(() => yamlToJson('a: [1, 2')).toThrow(ToolError);
    expect(() => jsonToYaml('{nope}')).toThrow(ToolError);
    try {
      yamlToJson('a: [1, 2');
    } catch (error) {
      expect((error as ToolError).key).toBe('errors.invalidYaml');
    }
    try {
      jsonToYaml('{nope}');
    } catch (error) {
      expect((error as ToolError).key).toBe('errors.invalidJson');
    }
  });
});
