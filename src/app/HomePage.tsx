import { useEffect, type ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Github,
  History,
  LayoutGrid,
  Star,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ToolCard } from '@/components/common/ToolCard';
import { ClearButton } from '@/components/tools/ClearButton';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { GITHUB_URL } from '@/lib/site';
import {
  getCategoryDescription,
  getCategoryName,
  getToolName,
} from '@/lib/toolText';
import { categories, getCategoryById } from '@/tools/categories';
import { getToolById, tools } from '@/tools/registry';
import type { ToolDefinition } from '@/tools/types';
import { NotFoundPage } from './NotFoundPage';

const LOCAL_TOOL_COUNT = tools.filter((tool) => tool.privacy === 'local').length;

function CompactToolList({ items }: { items: ToolDefinition[] }) {
  const { t } = useI18n();

  return (
    <ul
      className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background/40"
      data-testid="compact-tool-list"
    >
      {items.map((tool) => {
        const category = getCategoryById(tool.category);
        const Icon = tool.icon;
        return (
          <li key={tool.id}>
            <Link
              to={tool.path}
              className="group flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              data-testid="compact-tool-item"
              data-tool-id={tool.id}
            >
              <span
                className={cn(
                  'grid h-8 w-8 shrink-0 place-items-center rounded-md',
                  category?.surfaceClass,
                  category?.iconClass,
                )}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">
                  {getToolName(tool, t)}
                </span>
                {category ? (
                  <span className="block truncate text-xs text-muted-foreground">
                    {getCategoryName(category, t)}
                  </span>
                ) : null}
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function PanelHeader({
  icon: Icon,
  titleId,
  title,
  description,
  actions,
}: {
  icon: typeof Star;
  titleId: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
          <Icon aria-hidden="true" className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 id={titleId} className="text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</p>
        </div>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/**
 * Homepage and category listing. Both routes render from the same registry so
 * counts, search and navigation can never drift apart.
 */
export function HomePage() {
  const { categoryId } = useParams<{ categoryId?: string }>();
  const { t } = useI18n();
  const location = useLocation();
  const { favorites, recent, clearRecent } = useToolPreferences();

  const category = categoryId ? getCategoryById(categoryId) : undefined;
  const invalidCategory = Boolean(categoryId) && !category;
  const categoryTools = category ? tools.filter((tool) => tool.category === category.id) : [];
  const favoriteTools = favorites
    .map((id) => getToolById(id))
    .filter((tool): tool is ToolDefinition => Boolean(tool));
  const recentTools = recent
    .map((id) => getToolById(id))
    .filter((tool): tool is ToolDefinition => Boolean(tool));

  const categoryName = category ? getCategoryName(category, t) : '';
  const pageTitle = category
    ? `${t('home.categoryHeading', { category: categoryName })} — DevKit`
    : `${t('common.appName')} — ${t('common.tagline')}`;
  const pageDescription = category ? getCategoryDescription(category, t) : t('home.subtitle');

  useDocumentMeta(pageTitle, pageDescription);

  // Deep links such as /#favorites and /#all-tools scroll to the right section.
  useEffect(() => {
    if (!location.hash) return;
    const targetId = decodeURIComponent(location.hash.slice(1));
    const timer = window.setTimeout(() => {
      const target = document.getElementById(targetId);
      if (!target) return;
      const reduceMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView?.({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [location.hash, location.pathname]);

  if (invalidCategory) {
    return <NotFoundPage />;
  }

  const stats = [
    { label: t('home.statsTools'), value: String(tools.length) },
    { label: t('home.statsCategories'), value: String(categories.length) },
    { label: t('home.statsLocal'), value: `${LOCAL_TOOL_COUNT}/${tools.length}` },
    { label: t('home.statsFree'), value: 'MIT' },
  ];

  return (
    <div>
      {category ? (
        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-sm text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              {t('home.allTools')}
            </Link>
            <div className="mt-5 flex items-start gap-4">
              <span
                className={cn(
                  'grid h-12 w-12 shrink-0 place-items-center rounded-xl sm:h-14 sm:w-14',
                  category.surfaceClass,
                  category.iconClass,
                )}
              >
                <category.icon aria-hidden="true" className="h-6 w-6 sm:h-7 sm:w-7" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {t('home.categoryKicker')}
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {t('home.categoryHeading', { category: categoryName })}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                  {getCategoryDescription(category, t)}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {t('home.categoryDescription', { count: categoryTools.length })}
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="border-b border-border bg-card/30">
          <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-12 lg:pt-16">
            <Badge variant="outline" className="gap-2 px-3 py-1 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
              {t('home.badge', { tools: tools.length })}
            </Badge>

            <h1 className="mt-5 max-w-3xl text-balance text-3xl font-semibold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
              {t('home.title')}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              {t('home.subtitle')}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/#all-tools"
                className={buttonVariants({ variant: 'default' })}
                data-testid="browse-tools"
              >
                <LayoutGrid aria-hidden="true" className="h-4 w-4" />
                {t('home.browse')}
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: 'outline' })}
                data-testid="hero-github"
              >
                <Github aria-hidden="true" className="h-4 w-4" />
                {t('home.github')}
              </a>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-card px-4 py-4 sm:px-5">
                  <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                  <dd className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {category ? (
          <>
            <h2 className="sr-only">{t('home.allTools')}</h2>
            {categoryTools.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {categoryTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            ) : (
              <EmptyState icon={LayoutGrid} title={t('search.noResults')} />
            )}
          </>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              <section
                id="favorites"
                aria-labelledby="favorites-heading"
                data-testid="favorites-section"
                className="scroll-mt-20 rounded-xl border border-border bg-card p-4 sm:p-5"
              >
                <PanelHeader
                  icon={Star}
                  titleId="favorites-heading"
                  title={t('home.favoritesTitle')}
                  description={t('home.favoritesDescription')}
                  actions={
                    <Badge variant="secondary" className="tabular-nums" data-testid="favorites-count">
                      {favoriteTools.length}
                    </Badge>
                  }
                />
                <div className="mt-4">
                  {favoriteTools.length > 0 ? (
                    <div className="max-h-80 overflow-y-auto">
                      <CompactToolList items={favoriteTools} />
                    </div>
                  ) : (
                    <EmptyState
                      icon={Star}
                      title={t('home.favoritesEmptyTitle')}
                      description={t('home.favoritesEmptyDescription')}
                      className="border-0 bg-background/30 px-4 py-7"
                    />
                  )}
                </div>
              </section>

              <section
                id="recent"
                aria-labelledby="recent-heading"
                data-testid="recent-section"
                className="scroll-mt-20 rounded-xl border border-border bg-card p-4 sm:p-5"
              >
                <PanelHeader
                  icon={History}
                  titleId="recent-heading"
                  title={t('home.recentTitle')}
                  description={t('home.recentDescription')}
                  actions={
                    <>
                      {recentTools.length > 0 ? (
                        <ClearButton
                          label={t('home.recentClear')}
                          onClear={clearRecent}
                          data-testid="clear-recent"
                        />
                      ) : null}
                      <Badge variant="secondary" className="tabular-nums" data-testid="recent-count">
                        {recentTools.length}
                      </Badge>
                    </>
                  }
                />
                <div className="mt-4">
                  {recentTools.length > 0 ? (
                    <div className="max-h-80 overflow-y-auto">
                      <CompactToolList items={recentTools} />
                    </div>
                  ) : (
                    <EmptyState
                      icon={History}
                      title={t('home.recentEmptyTitle')}
                      description={t('home.recentEmptyDescription')}
                      className="border-0 bg-background/30 px-4 py-7"
                    />
                  )}
                </div>
              </section>
            </div>

            <section id="all-tools" aria-labelledby="all-tools-heading" className="mt-10 scroll-mt-20">
              <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-3">
                <div>
                  <h2
                    id="all-tools-heading"
                    className="text-lg font-semibold tracking-tight text-foreground"
                  >
                    {t('home.allTools')}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t('home.allToolsDescription')}
                  </p>
                </div>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {t('home.toolCount', { count: tools.length })}
                </span>
              </header>

              <div className="mt-8 space-y-10">
                {categories.map((item) => {
                  const categoryToolsForSection = tools.filter(
                    (tool) => tool.category === item.id,
                  );
                  const Icon = item.icon;
                  return (
                    <section
                      key={item.id}
                      id={`category-${item.id}`}
                      aria-labelledby={`category-${item.id}-heading`}
                      className="scroll-mt-20"
                    >
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={cn(
                              'grid h-8 w-8 shrink-0 place-items-center rounded-lg',
                              item.surfaceClass,
                              item.iconClass,
                            )}
                          >
                            <Icon aria-hidden="true" className="h-4 w-4" />
                          </span>
                          <h3
                            id={`category-${item.id}-heading`}
                            className="truncate text-sm font-semibold tracking-tight text-foreground"
                          >
                            {getCategoryName(item, t)}
                          </h3>
                          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                            {categoryToolsForSection.length}
                          </span>
                        </div>
                        <Link
                          to={item.path}
                          className="inline-flex shrink-0 items-center gap-1 rounded-sm text-xs text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          data-testid={`view-category-${item.id}`}
                        >
                          {t('home.viewAll')}
                          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {categoryToolsForSection.map((tool) => (
                          <ToolCard key={tool.id} tool={tool} />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
