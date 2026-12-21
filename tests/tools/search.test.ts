import { describe, expect, it } from 'vitest';
import { scoreTool, searchTools, type SearchableTool } from '@/lib/search';
import { tools } from '@/tools/registry';

const sample: SearchableTool[] = [
  {
    id: 'base64',
    name: 'Base64 Encoder',
    description: 'Encode text into Base64.',
    keywords: ['encode', 'base64url'],
  },
  {
    id: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format and indent JSON.',
    keywords: ['json', 'beautify', 'pretty print'],
  },
  {
    id: 'url-encoder',
    name: 'URL Encoder',
    description: 'Percent-encode URLs and query parts.',
    keywords: ['url', 'percent', 'encode'],
  },
];

describe('searchTools', () => {
  it('returns every tool in registry order for an empty query', () => {
    expect(searchTools(tools, '').map((tool) => tool.id)).toEqual(tools.map((tool) => tool.id));
    expect(searchTools(tools, '   ')).toHaveLength(30);
  });

  it('matches names case-insensitively', () => {
    expect(searchTools(sample, 'JSON').map((tool) => tool.id)).toEqual(['json-formatter']);
    expect(searchTools(sample, 'base64 ENCODER').map((tool) => tool.id)).toEqual(['base64']);
  });

  it('matches keywords and descriptions', () => {
    expect(searchTools(sample, 'beautify').map((tool) => tool.id)).toEqual(['json-formatter']);
    expect(searchTools(sample, 'percent').map((tool) => tool.id)).toEqual(['url-encoder']);
    expect(searchTools(sample, 'base64url').map((tool) => tool.id)).toEqual(['base64']);
  });

  it('requires every term to match and returns no results for unknown terms', () => {
    expect(searchTools(sample, 'json indent').map((tool) => tool.id)).toEqual(['json-formatter']);
    expect(searchTools(sample, 'json url')).toEqual([]);
    expect(searchTools(sample, 'kubernetes')).toEqual([]);
  });

  it('ranks name matches above keyword and description matches', () => {
    const results = searchTools(sample, 'encode');
    expect(results).toHaveLength(2);
    // "Base64 Encoder" is first, followed by "URL Encoder"; only base64 has the encode keyword.
    expect(results[0]?.id).toBe('base64');
    expect(results[1]?.id).toBe('url-encoder');
  });

  it('supports localized names and descriptions', () => {
    const localized = searchTools(tools, '格式化', (tool) =>
      tool.id === 'json-formatter'
        ? { name: 'JSON 格式化', description: '格式化 JSON' }
        : { name: tool.name, description: tool.description },
    );
    expect(localized[0]?.id).toBe('json-formatter');
  });

  it('scores full name matches above partial names', () => {
    expect(scoreTool(sample[1]!, 'json formatter')).toBeGreaterThan(
      scoreTool(sample[1]!, 'formatter'),
    );
    expect(scoreTool(sample[1]!, 'json')).toBeGreaterThan(0);
    expect(scoreTool(sample[1]!, 'missing')).toBe(0);
  });
});
