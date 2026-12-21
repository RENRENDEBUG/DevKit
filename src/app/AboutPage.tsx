import {
  BookOpen,
  Code2,
  ExternalLink,
  GitPullRequest,
  Github,
  Layers,
  LayoutGrid,
  Scale,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useI18n } from '@/i18n';
import {
  APP_VERSION,
  CONTRIBUTING_URL,
  DOCUMENTATION_URL,
  GITHUB_URL,
  SECURITY_URL,
} from '@/lib/site';

interface InfoCardProps {
  icon: typeof Code2;
  title: string;
  body: string;
}

function InfoCard({ icon: Icon, title, body }: InfoCardProps) {
  return (
    <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-card">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="h-5 w-5" />
      </span>
      <h2 className="mt-4 text-base font-semibold tracking-tight text-foreground">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
    </section>
  );
}

export function AboutPage() {
  const { t } = useI18n();
  useDocumentMeta(`${t('about.title')} — DevKit`, t('about.description'));

  const links = [
    { href: GITHUB_URL, label: t('about.github'), icon: Github },
    { href: DOCUMENTATION_URL, label: t('about.documentation'), icon: BookOpen },
    { href: CONTRIBUTING_URL, label: t('about.contributing'), icon: GitPullRequest },
    { href: SECURITY_URL, label: t('about.security'), icon: ShieldCheck },
    { href: `${GITHUB_URL}/blob/main/LICENSE`, label: t('about.license'), icon: Scale },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10" data-testid="about-page">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
            <Zap aria-hidden="true" className="h-7 w-7" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t('about.title')}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              {t('about.description')}
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className="w-fit shrink-0 rounded-full border-border/80 px-3 py-1 font-mono text-xs"
        >
          {t('about.version', { version: APP_VERSION })}
        </Badge>
      </header>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <InfoCard
          icon={Code2}
          title={t('about.missionTitle')}
          body={t('about.missionBody')}
        />
        <InfoCard
          icon={ShieldCheck}
          title={t('about.privacyTitle')}
          body={t('about.privacyBody')}
        />
        <InfoCard
          icon={LayoutGrid}
          title={t('about.toolsTitle')}
          body={t('about.toolsBody')}
        />
        <InfoCard
          icon={Layers}
          title={t('about.stackTitle')}
          body={t('about.stackBody')}
        />
      </div>

      <section className="mt-4 rounded-2xl border border-border/80 bg-card p-5 shadow-card">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          {t('about.linksTitle')}
        </h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background/30 px-3.5 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate">{link.label}</span>
                </span>
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
