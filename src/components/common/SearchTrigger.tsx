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
          'grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden',
          className,
        )}
        data-testid="search-trigger-mobile"
      >
        <Search aria-hidden="true" className="h-[18px] w-[18px]" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label={`${t('search.triggerAria')} (${shortcut})`}
      className={cn(
        'hidden h-11 w-full max-w-[760px] items-center gap-2.5 rounded-xl border border-border/80 bg-card/70 px-4 text-sm text-muted-foreground shadow-sm transition-colors hover:border-primary/35 hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex',
        className,
      )}
      data-testid="search-trigger"
    >
      <Search aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
      <span className="truncate">{t('search.trigger')}</span>
      <span className="shrink-0 text-muted-foreground/65">({shortcut})</span>
    </button>
  );
}
