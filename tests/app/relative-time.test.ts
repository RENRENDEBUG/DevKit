import { describe, expect, it } from 'vitest';
import { formatRelativeTime } from '@/lib/relativeTime';

const NOW = new Date('2026-12-22T12:00:00.000Z').getTime();

describe('formatRelativeTime', () => {
  it('formats recent times in English', () => {
    expect(formatRelativeTime(NOW - 2 * 60_000, NOW, 'en-US')).toBe('2 minutes ago');
    expect(formatRelativeTime(NOW - 3 * 3_600_000, NOW, 'en-US')).toBe('3 hours ago');
    expect(formatRelativeTime(NOW - 2 * 86_400_000, NOW, 'en-US')).toBe('2 days ago');
  });

  it('formats recent times in Simplified Chinese', () => {
    const label = formatRelativeTime(NOW - 5 * 60_000, NOW, 'zh-CN');
    expect(label).toMatch(/5\s*分钟前/);
  });

  it('falls back to a date for older timestamps', () => {
    const label = formatRelativeTime(NOW - 40 * 86_400_000, NOW, 'en-US');
    expect(label).not.toContain('ago');
    expect(label.length).toBeGreaterThan(4);
  });
});
