import { describe, expect, it } from 'vitest';
import { translate, translations, type Language, type TranslationKey } from '@/i18n';
import { categories } from '@/tools/categories';
import {
  getToolById,
  getToolsByCategory,
  isKnownToolId,
  tools,
} from '@/tools/registry';

const LANGUAGES: Language[] = ['en', 'zh-CN'];

describe('tool registry', () => {
  it('registers exactly 30 tools with unique ids', () => {
    expect(tools).toHaveLength(30);
    const ids = tools.map((tool) => tool.id);
    expect(new Set(ids).size).toBe(30);
  });

  it('gives every tool a unique /tools/:id route', () => {
    const paths = tools.map((tool) => tool.path);
    expect(new Set(paths).size).toBe(30);
    for (const tool of tools) {
      expect(tool.path).toBe(`/tools/${tool.id}`);
      expect(tool.path).toMatch(/^\/tools\/[a-z0-9-]+$/);
    }
  });

  it('has six categories with exactly five tools each', () => {
    expect(categories).toHaveLength(6);
    expect(categories.map((category) => category.id)).toEqual([
      'json',
      'encoding',
      'developer',
      'time',
      'network',
      'media',
    ]);
    for (const category of categories) {
      expect(getToolsByCategory(category.id)).toHaveLength(5);
      expect(category.path).toBe(`/category/${category.id}`);
    }
  });

  it('keeps every registry entry complete', () => {
    for (const tool of tools) {
      expect(tool.name.length, `${tool.id} name`).toBeGreaterThan(2);
      expect(tool.description.length, `${tool.id} description`).toBeGreaterThan(10);
      expect(tool.keywords.length, `${tool.id} keywords`).toBeGreaterThan(1);
      expect(tool.path, `${tool.id} path`).toBe(`/tools/${tool.id}`);
      expect(tool.component, `${tool.id} component`).toBeDefined();
      expect(tool.icon, `${tool.id} icon`).toBeDefined();
      expect(['local', 'browser-network', 'doh']).toContain(tool.privacy);
      expect(['stable', 'planned']).toContain(tool.status);
    }
  });

  it('ships every tool as a stable implementation', () => {
    expect(tools.filter((tool) => tool.status !== 'stable')).toEqual([]);
  });

  it('resolves tools by id and rejects unknown ids', () => {
    expect(getToolById('json-formatter')?.name).toBe('JSON Formatter');
    expect(getToolById('does-not-exist')).toBeUndefined();
    expect(getToolById(null)).toBeUndefined();
    expect(isKnownToolId('uuid-generator')).toBe(true);
    expect(isKnownToolId('not-in-registry')).toBe(false);
  });

  it('ships localized names and descriptions for every tool', () => {
    for (const language of LANGUAGES) {
      for (const tool of tools) {
        const nameKey = `tools.${tool.id}.name` as TranslationKey;
        const descriptionKey = `tools.${tool.id}.description` as TranslationKey;
        const name = translate(language, nameKey);
        const description = translate(language, descriptionKey);
        expect(name, `${language} name for ${tool.id}`).not.toBe(nameKey);
        expect(description, `${language} description for ${tool.id}`).not.toBe(descriptionKey);
        expect(name.length).toBeGreaterThan(2);
        expect(description.length).toBeGreaterThan(10);
      }
    }
    expect(translate('en', 'tools.base64.name' as TranslationKey)).toBe(
      'Base64 Encoder / Decoder',
    );
    expect(translate('zh-CN', 'tools.base64.name' as TranslationKey)).toBe('Base64 编码 / 解码');
  });

  it('ships localized category names and descriptions', () => {
    for (const language of LANGUAGES) {
      for (const category of categories) {
        expect(translate(language, category.nameKey)).not.toBe(category.nameKey);
        expect(translate(language, category.descriptionKey)).not.toBe(category.descriptionKey);
      }
    }
  });
});

describe('translation resources', () => {
  function flattenKeys(value: unknown, prefix = ''): string[] {
    if (typeof value !== 'object' || value === null) return [prefix];
    const keys: string[] = [];
    for (const [key, child] of Object.entries(value)) {
      keys.push(...flattenKeys(child, prefix ? `${prefix}.${key}` : key));
    }
    return keys;
  }

  it('keeps English and Simplified Chinese key structures in sync', () => {
    const enKeys = flattenKeys(translations.en).sort();
    const zhKeys = flattenKeys(translations['zh-CN']).sort();
    expect(zhKeys).toEqual(enKeys);
    expect(enKeys.length).toBeGreaterThan(150);
  });

  it('interpolates named parameters', () => {
    expect(translate('en', 'search.results', { count: 3 })).toBe('3 tools');
    expect(translate('zh-CN', 'search.results', { count: 3 })).toBe('3 个工具');
    expect(translate('en', 'home.categoryDescription', { count: 5 })).toBe(
      '5 tools in this category.',
    );
    expect(translate('zh-CN', 'home.categoryDescription', { count: 5 })).toBe(
      '此分类共 5 个工具。',
    );
    expect(translate('en', 'footer.version', { version: '0.1.0' })).toBe('DevKit v0.1.0');
  });
});
