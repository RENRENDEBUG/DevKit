import { Construction } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useI18n } from '@/i18n';

/**
 * Honest placeholder for tools that are registered and routed but not yet
 * implemented. It is replaced by the real tool component in Phase 2.
 */
export default function ComingSoon() {
  const { t } = useI18n();

  return (
    <Card className="border-dashed shadow-none" data-testid="coming-soon">
      <div className="flex flex-col items-center justify-center px-6 py-12 text-center sm:py-16">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-warning/10 text-warning">
          <Construction aria-hidden="true" className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-base font-semibold tracking-tight">
          {t('toolPage.comingSoonTitle')}
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          {t('toolPage.comingSoonDescription')}
        </p>
      </div>
    </Card>
  );
}
