import { Search } from 'lucide-react';
import { useSearchDialog } from '@/hooks/useSearchDialog';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

interface SearchTriggerProps {
  /** "bar" renders the inline desktop trigger, "icon" the compact mobile one. */
  mode?: 'bar' | 'icon';
  className?: string;
}

export function SearchTrigger({ mode = 'bar', className }: SearchTriggerProps) {
  const { openSearch } = useSearchDialog();
  const { t } = useI18n();
  const isMac =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  const shortcut = isMac ? t('search.shortcutMac') : t('search.shortcutOther');

  if (mode === 'icon') {
    return (
      <button
        type="button"
        onClick={openSearch}
        aria-label={t('search.triggerAria')}
        className={cn(
          'grid h-9 w-9 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden',
          className,
        )}
        data-testid="search-trigger-mobile"
      >
        <Search aria-hidden="true" className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label={`${t('search.triggerAria')} (${shortcut})`}
      className={cn(
        'hidden h-9 w-full max-w-md items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-input hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex',
        className,
      )}
      data-testid="search-trigger"
    >
      <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
      <span className="truncate">{t('search.trigger')}</span>
      <kbd className="ml-auto shrink-0 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {shortcut}
      </kbd>
    </button>
  );
}
