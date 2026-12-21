import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronUp,
  Github,
  History,
  LayoutGrid,
  Star,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { HeroIllustration } from '@/components/common/HeroIllustration';
import { ToolCard } from '@/components/common/ToolCard';
import { buttonVariants } from '@/components/ui/button';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { formatRelativeTime } from '@/lib/relativeTime';
import { GITHUB_URL } from '@/lib/site';
import {
  getCategoryDescription,
  getCategoryName,
  getToolName,
} from '@/lib/toolText';
import { getToolTone } from '@/tools/accents';
import { getCategoryById } from '@/tools/categories';
import { getToolById, tools } from '@/tools/registry';
import type { ToolDefinition } from '@/tools/types';
import { NotFoundPage } from './NotFoundPage';

/** Curated first screen from the DevKit visual direction. */
const FEATURED_TOOL_IDS = [
  'json-formatter',
  'base64',
  'uuid-generator',
  'regex-tester',
  'http-status',
  'timestamp-converter',
  'image-compressor',
  'hash-generator',
  'markdown-preview',
  'color-converter',
];

const FEATURED_TOOL_SET = new Set(FEATURED_TOOL_IDS);
const FEATURED_TOOLS = FEATURED_TOOL_IDS.map((id) => getToolById(id)).filter(
  (tool): tool is ToolDefinition => Boolean(tool),
);
/** Featured tools first, then the rest of the registry in registry order. */
const HOME_TOOLS = [
  ...FEATURED_TOOLS,
  ...tools.filter((tool) => !FEATURED_TOOL_SET.has(tool.id)),
];
const INITIAL_TOOL_COUNT = FEATURED_TOOLS.length;

function CompactToolList({
  items,
  getMeta,
}: {
  items: ToolDefinition[];
  getMeta?: (tool: ToolDefinition) => string;
}) {
  const { t } = useI18n();

  return (
    <ul className="mt-3 space-y-0.5" data-testid="compact-tool-list">
      {items.map((tool) => {
        const Icon = tool.icon;
        const tone = getToolTone(tool.id, tool.category);
        const meta = getMeta?.(tool);
        return (
          <li key={tool.id}>
            <Link
              to={tool.path}
              className="group flex items-center gap-2.5 rounded-lg px-2 py-1 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              data-testid="compact-tool-item"
              data-tool-id={tool.id}
            >
              <span
                className={cn(
                  'grid h-8 w-8 shrink-0 place-items-center rounded-lg shadow-md',
                  tone.tile,
                )}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                {getToolName(tool, t)}
              </span>
              {meta ? (
                <span className="shrink-0 whitespace-nowrap text-[11px] tabular-nums text-muted-foreground">
                  {meta}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function PanelHeader({
  icon,
  titleId,
  title,
  action,
}: {
  icon: ReactNode;
  titleId: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon}
        <h2 id={titleId} className="truncate text-base font-semibold tracking-tight text-foreground">
          {title}
        </h2>
      </div>
      {action ? <div className="flex shrink-0 items-center">{action}</div> : null}
    </div>
  );
}

const viewAllButtonClass =
  'inline-flex items-center gap-1 rounded-md text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/**
 * Homepage and category listing. Both routes render from the same registry so
 * counts, search and navigation can never drift apart.
 */
export function HomePage() {
  const { categoryId } = useParams<{ categoryId?: string }>();
  const { t, locale } = useI18n();
  const location = useLocation();
  const { favorites, recent, recentUsedAt } = useToolPreferences();
  const [showAllTools, setShowAllTools] = useState(false);
  const [showAllRecent, setShowAllRecent] = useState(false);
  const [showAllFavorites, setShowAllFavorites] = useState(false);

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
  const pageDescription = category ? getCategoryDescription(category, t) : t('home.heroDescription');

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

  const CategoryIcon = category?.icon;
  const now = Date.now();
  const visibleTools = category
    ? categoryTools
    : showAllTools
      ? HOME_TOOLS
      : HOME_TOOLS.slice(0, INITIAL_TOOL_COUNT);
  const totalVisibleCount = category ? categoryTools.length : tools.length;
  const visibleRecent = showAllRecent ? recentTools : recentTools.slice(0, 3);
  const visibleFavorites = showAllFavorites ? favoriteTools : favoriteTools.slice(0, 3);
  const recentMeta = (tool: ToolDefinition) =>
    formatRelativeTime(recentUsedAt[tool.id] ?? now, now, locale);

  return (
    <div>
      {category ? (
        <section className="border-b border-border/70">
          <div className="mx-auto w-full max-w-[1500px] px-4 pb-8 pt-6 sm:px-6 lg:px-8">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              {t('home.allTools')}
            </Link>
            <div className="mt-6 flex items-start gap-4">
              {CategoryIcon && category ? (
                <span
                  className={cn(
                    'grid h-14 w-14 shrink-0 place-items-center rounded-2xl sm:h-16 sm:w-16',
                    category.gradientClass,
                  )}
                >
                  <CategoryIcon aria-hidden="true" className="h-7 w-7" />
                </span>
              ) : null}
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                  {t('home.categoryKicker')}
                </p>
                <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {t('home.categoryHeading', { category: categoryName })}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                  {category ? getCategoryDescription(category, t) : ''}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {t('home.categoryDescription', { count: categoryTools.length })}
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="mx-auto w-full max-w-[1500px] px-4 pt-4 sm:px-6 lg:px-8">
          <section className="hero-panel rounded-[28px] px-6 py-8 sm:px-10 sm:py-9 lg:flex lg:min-h-[280px] lg:items-center lg:justify-between lg:gap-6 lg:px-11 lg:py-3">
            <div className="relative z-10 max-w-xl lg:max-w-[56%]">
              <h1
                aria-label="DevKit"
                className="text-[54px] font-bold leading-none tracking-[-0.045em] sm:text-6xl lg:text-[82px]"
              >
                <span className="text-white">Dev</span>
                <span className="text-primary">Kit</span>
              </h1>
              <p className="mt-5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                {t('home.heroTagline')}
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
                {t('home.heroDescription')}
              </p>
              <a
                href="#all-tools"
                onClick={() => setShowAllTools(true)}
                className={cn(
                  buttonVariants({ size: 'lg' }),
                  'mt-6 h-11 rounded-xl px-6 text-[15px] shadow-lg shadow-primary/25',
                )}
                data-testid="browse-tools"
              >
                {t('home.explore')}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
            <div className="pointer-events-none relative hidden flex-1 items-center justify-end lg:flex">
              <HeroIllustration className="h-[248px] w-auto max-w-full" />
            </div>
          </section>
        </div>
      )}

      <div className="mx-auto w-full max-w-[1500px] px-4 pb-2 pt-4 sm:px-6 lg:px-8">
        <section id="all-tools" aria-labelledby="all-tools-heading" className="scroll-mt-24">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <LayoutGrid aria-hidden="true" className="h-5 w-5 text-primary" />
              <h2
                id="all-tools-heading"
                className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
              >
                {t('home.allTools')}
              </h2>
              <span className="text-sm font-medium tabular-nums text-muted-foreground">
                ({totalVisibleCount})
              </span>
            </div>

            {!category ? (
              <button
                type="button"
                onClick={() => setShowAllTools((current) => !current)}
                aria-expanded={showAllTools}
                className="inline-flex items-center gap-1.5 rounded-lg px-1 text-sm font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                data-testid="toggle-all-tools"
              >
                {showAllTools ? t('home.showLess') : t('home.viewAll')}
                {showAllTools ? (
                  <ChevronUp aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            ) : null}
          </header>

          <div
            id="all-tools-grid"
            className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5"
          >
            {visibleTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
          {visibleTools.length === 0 ? (
            <EmptyState icon={LayoutGrid} title={t('search.noResults')} className="mt-6" />
          ) : null}
        </section>

        {!category ? (
          <div className="mt-5 grid gap-4 xl:grid-cols-3">
            <section
              id="recent"
              aria-labelledby="recent-heading"
              data-testid="recent-section"
              className="scroll-mt-24 rounded-2xl border border-border/80 bg-card p-4 shadow-card"
            >
              <PanelHeader
                icon={<History aria-hidden="true" className="h-5 w-5 text-primary" />}
                titleId="recent-heading"
                title={t('home.recentTitle')}
                action={
                  recentTools.length > 3 ? (
                    <button
                      type="button"
                      onClick={() => setShowAllRecent((current) => !current)}
                      aria-expanded={showAllRecent}
                      className={viewAllButtonClass}
                      data-testid="recent-view-all"
                    >
                      {showAllRecent ? t('home.showLess') : t('home.viewAll')}
                      {showAllRecent ? (
                        <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                    </button>
                  ) : null
                }
              />
              {visibleRecent.length > 0 ? (
                <CompactToolList items={visibleRecent} getMeta={recentMeta} />
              ) : (
                <EmptyState
                  icon={History}
                  title={t('home.recentEmptyTitle')}
                  description={t('home.recentEmptyDescription')}
                  className="mt-3 border-0 bg-background/20 px-4 py-8"
                />
              )}
            </section>

            <section
              id="favorites"
              aria-labelledby="favorites-heading"
              data-testid="favorites-section"
              className="scroll-mt-24 rounded-2xl border border-border/80 bg-card p-4 shadow-card"
            >
              <PanelHeader
                icon={<Star aria-hidden="true" className="h-5 w-5 fill-warning text-warning" />}
                titleId="favorites-heading"
                title={t('home.favoritesTitle')}
                action={
                  favoriteTools.length > 3 ? (
                    <button
                      type="button"
                      onClick={() => setShowAllFavorites((current) => !current)}
                      aria-expanded={showAllFavorites}
                      className={viewAllButtonClass}
                      data-testid="favorites-view-all"
                    >
                      {showAllFavorites ? t('home.showLess') : t('home.viewAll')}
                      {showAllFavorites ? (
                        <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                    </button>
                  ) : null
                }
              />
              {visibleFavorites.length > 0 ? (
                <CompactToolList items={visibleFavorites} />
              ) : (
                <EmptyState
                  icon={Star}
                  title={t('home.favoritesEmptyTitle')}
                  description={t('home.favoritesEmptyDescription')}
                  className="mt-3 border-0 bg-background/20 px-4 py-8"
                />
              )}
            </section>

            <section
              aria-labelledby="open-source-heading"
              data-testid="open-source-section"
              className="flex flex-col rounded-2xl border border-border/80 bg-card p-4 shadow-card"
            >
              <PanelHeader
                icon={<Github aria-hidden="true" className="h-5 w-5 text-foreground" />}
                titleId="open-source-heading"
                title={t('home.openSourceTitle')}
              />
              <div className="relative mt-3 flex-1 overflow-hidden">
                <div className="relative z-10 max-w-[68%]">
                  <p className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                    {t('home.openSourceHeadline')}
                  </p>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {t('home.openSourceDescription')}
                  </p>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: 'secondary', size: 'sm' }),
                      'mt-5 h-10 rounded-xl px-4 text-xs font-semibold',
                    )}
                    data-testid="open-source-button"
                  >
                    <Star aria-hidden="true" className="h-4 w-4 fill-current" />
                    {t('home.github')}
                  </a>
                </div>
                <Github
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-3 right-0 h-32 w-32 text-muted-foreground/15 sm:h-36 sm:w-36"
                />
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
