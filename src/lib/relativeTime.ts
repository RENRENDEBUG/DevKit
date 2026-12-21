/**
 * Format a timestamp relative to "now" in the given BCP 47 locale.
 * Uses Intl.RelativeTimeFormat so English and Chinese wording stay localised
 * without adding strings to the translation resources.
 */
export function formatRelativeTime(
  timestamp: number,
  now: number = Date.now(),
  locale = 'en-US',
): string {
  const seconds = Math.round((timestamp - now) / 1000);
  const absolute = Math.abs(seconds);
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (absolute < 60) {
    return formatter.format(seconds, 'second');
  }
  if (absolute < 3600) {
    return formatter.format(Math.round(seconds / 60), 'minute');
  }
  if (absolute < 86_400) {
    return formatter.format(Math.round(seconds / 3600), 'hour');
  }
  if (absolute < 2_592_000) {
    return formatter.format(Math.round(seconds / 86_400), 'day');
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(timestamp));
}
