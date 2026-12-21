import { ExternalLink, Github } from 'lucide-react';
import { useI18n } from '@/i18n';
import { GITHUB_URL } from '@/lib/site';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="leading-5">
          {t('footer.builtWith')} <span className="mx-1 opacity-60">·</span>{' '}
          {t('footer.license')}
        </p>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Github aria-hidden="true" className="h-3.5 w-3.5" />
          {t('footer.github')}
          <ExternalLink aria-hidden="true" className="h-3 w-3" />
        </a>
      </div>
    </footer>
  );
}
