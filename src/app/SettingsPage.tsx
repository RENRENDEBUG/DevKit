import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Globe2,
  History,
  Moon,
  RotateCcw,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  Trash2,
} from 'lucide-react';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { Button } from '@/components/ui/button';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useTheme } from '@/hooks/useTheme';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

interface OptionButtonProps {
  active: boolean;
  icon?: ReactNode;
  label: string;
  onClick: () => void;
  testId: string;
}

function OptionButton({ active, icon, label, onClick, testId }: OptionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active
          ? 'border-primary/50 bg-primary/15 text-foreground'
          : 'border-border/80 bg-background/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground',
      )}
      data-testid={testId}
    >
      {icon}
      {label}
      {active ? <Check aria-hidden="true" className="h-3.5 w-3.5 text-primary" /> : null}
    </button>
  );
}

function DataStat({
  icon: Icon,
  value,
  label,
  testId,
}: {
  icon: typeof Star;
  value: number;
  label: string;
  testId: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-background/30 p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-none text-foreground" data-testid={testId}>
          {value}
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { t, language, setLanguage } = useI18n();
  const { theme, setTheme } = useTheme();
  const {
    favorites,
    recent,
    clearFavorites,
    clearRecent,
    resetPreferences,
  } = useToolPreferences();

  useDocumentMeta(`${t('settings.title')} — DevKit`, t('settings.description'));

  const hasAnyPreferences =
    favorites.length > 0 || recent.length > 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10" data-testid="settings-page">
      <header className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-slate-600 to-slate-800 text-white shadow-lg">
          <Settings aria-hidden="true" className="h-6 w-6" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t('settings.title')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            {t('settings.description')}
          </p>
        </div>
      </header>

      <div className="mt-8 space-y-4">
        <ToolPanel
          title={t('settings.appearanceTitle')}
          description={t('settings.appearanceDescription')}
          className="shadow-card"
          contentClassName="space-y-6"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="mb-2.5 flex items-center gap-2 text-sm font-medium text-foreground">
                <Sun aria-hidden="true" className="h-4 w-4 text-warning" />
                {t('settings.theme')}
              </p>
              <div className="flex flex-wrap gap-2">
                <OptionButton
                  active={theme === 'dark'}
                  icon={<Moon aria-hidden="true" className="h-4 w-4" />}
                  label={t('settings.themeDark')}
                  onClick={() => setTheme('dark')}
                  testId="settings-theme-dark"
                />
                <OptionButton
                  active={theme === 'light'}
                  icon={<Sun aria-hidden="true" className="h-4 w-4" />}
                  label={t('settings.themeLight')}
                  onClick={() => setTheme('light')}
                  testId="settings-theme-light"
                />
              </div>
            </div>

            <div>
              <p className="mb-2.5 flex items-center gap-2 text-sm font-medium text-foreground">
                <Globe2 aria-hidden="true" className="h-4 w-4 text-primary" />
                {t('settings.languageTitle')}
              </p>
              <div className="flex flex-wrap gap-2">
                <OptionButton
                  active={language === 'en'}
                  label={t('settings.languageEnglish')}
                  onClick={() => setLanguage('en')}
                  testId="settings-language-en"
                />
                <OptionButton
                  active={language === 'zh-CN'}
                  label={t('settings.languageChinese')}
                  onClick={() => setLanguage('zh-CN')}
                  testId="settings-language-zh"
                />
              </div>
              <p className="mt-2.5 text-xs leading-5 text-muted-foreground">
                {t('settings.languageDescription')}
              </p>
            </div>
          </div>
        </ToolPanel>

        <ToolPanel
          title={t('settings.dataTitle')}
          description={t('settings.dataDescription')}
          className="shadow-card"
          contentClassName="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <DataStat
              icon={Star}
              value={favorites.length}
              label={t('settings.favoritesCount', { count: favorites.length })}
              testId="settings-favorites-count"
            />
            <DataStat
              icon={History}
              value={recent.length}
              label={t('settings.recentCount', { count: recent.length })}
              testId="settings-recent-count"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={clearFavorites}
              disabled={favorites.length === 0}
              data-testid="settings-clear-favorites"
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              {t('settings.clearFavorites')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clearRecent}
              disabled={recent.length === 0}
              data-testid="settings-clear-history"
            >
              <History aria-hidden="true" className="h-3.5 w-3.5" />
              {t('settings.clearHistory')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetPreferences}
              disabled={!hasAnyPreferences}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              data-testid="settings-reset"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              {t('settings.resetAll')}
            </Button>
          </div>
        </ToolPanel>

        <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-500">
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">{t('settings.privacyTitle')}</p>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
                {t('settings.privacyDescription')}
              </p>
            </div>
          </div>
          <Link
            to="/about"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md text-sm font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:self-auto"
            data-testid="settings-about-link"
          >
            {t('settings.aboutLink')}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
