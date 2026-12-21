import { useI18n } from '@/i18n';
import {
  APP_VERSION,
  CONTRIBUTING_URL,
  DOCUMENTATION_URL,
  SUPPORT_URL,
} from '@/lib/site';

const linkClass =
  'rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function Footer() {
  const { t } = useI18n();
  const links = [
    { href: DOCUMENTATION_URL, label: t('footer.documentation') },
    { href: CONTRIBUTING_URL, label: t('footer.contributing') },
    { href: SUPPORT_URL, label: t('footer.support') },
  ];

  return (
    <footer className="border-t border-border/80">
      <div className="flex w-full flex-col items-center gap-3 px-4 py-2 text-xs text-muted-foreground sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8">
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <span className="font-medium text-foreground/80">
            {t('footer.version', { version: APP_VERSION })}
          </span>
          <span aria-hidden="true" className="text-border">
            |
          </span>
          <span>{t('footer.licenseShort')}</span>
        </p>

        <p className="text-center leading-5">{t('footer.tagline')}</p>

        <nav
          aria-label={t('footer.linksLabel')}
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5"
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
