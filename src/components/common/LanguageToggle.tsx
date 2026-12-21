import { Languages } from 'lucide-react';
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
      className="h-9 gap-1.5 px-2.5"
      data-testid="language-toggle"
    >
      <Languages aria-hidden="true" className="h-4 w-4" />
      <span className="text-xs font-semibold">{language === 'en' ? '中文' : 'EN'}</span>
    </Button>
  );
}
