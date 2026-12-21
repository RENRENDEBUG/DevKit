import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

export function NotFoundPage() {
  const { t } = useI18n();
  useDocumentMeta(`${t('notFound.title')} — DevKit`);

  return (
    <div
      className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28"
      data-testid="not-found"
    >
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-border bg-card text-muted-foreground">
        <FileQuestion aria-hidden="true" className="h-7 w-7" />
      </span>
      <p className="mt-6 font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {t('notFound.title')}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        {t('notFound.description')}
      </p>
      <Link
        to="/"
        className={cn(buttonVariants({ variant: 'default' }), 'mt-6')}
        data-testid="not-found-home"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        {t('notFound.back')}
      </Link>
    </div>
  );
}
