import { useI18n } from '@/i18n';

/** Lightweight fallback shown while a lazy-loaded tool chunk is fetched. */
export function ToolSkeleton() {
  const { t } = useI18n();

  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5"
      data-testid="tool-skeleton"
    >
      <span className="sr-only">{t('toolPage.loading')}</span>
      <div className="h-4 w-40 animate-pulse rounded bg-muted" />
      <div className="h-28 w-full animate-pulse rounded-lg bg-muted" />
      <div className="flex gap-2">
        <div className="h-8 w-24 animate-pulse rounded-md bg-muted" />
        <div className="h-8 w-20 animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  );
}
