import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

/** Compact dual-icon theme switch, styled like the reference design. */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();
  const label = theme === 'dark' ? t('nav.themeToLight') : t('nav.themeToDark');

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="h-9 w-[60px] shrink-0 gap-0 rounded-full border border-border/80 bg-card/70 p-0.5 hover:border-primary/30 hover:bg-card"
      data-testid="theme-toggle"
    >
      <span
        className={cn(
          'grid h-8 w-7 place-items-center rounded-full text-amber-300 transition-colors',
          theme === 'dark' && 'bg-muted',
        )}
      >
        <Sun aria-hidden="true" className="h-4 w-4" />
      </span>
      <span
        className={cn(
          'grid h-8 w-7 place-items-center rounded-full text-sky-400 transition-colors',
          theme === 'light' && 'bg-accent',
        )}
      >
        <Moon aria-hidden="true" className="h-4 w-4" />
      </span>
    </Button>
  );
}
