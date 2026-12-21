import { ChevronDown, Globe2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';

export function LanguageToggle() {
  const { language, toggleLanguage, t } = useI18n();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      aria-label={t('nav.language')}
      title={t('nav.language')}
      className="h-9 gap-1.5 px-2 text-muted-foreground hover:text-foreground sm:px-2.5"
      data-testid="language-toggle"
    >
      <Globe2 aria-hidden="true" className="h-[18px] w-[18px]" />
      <span className="hidden text-xs font-semibold sm:inline">
        {language === 'en' ? 'EN' : '中文'}
      </span>
      <ChevronDown aria-hidden="true" className="hidden h-3 w-3 opacity-70 sm:block" />
    </Button>
  );
}
