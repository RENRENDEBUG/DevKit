import { Link, NavLink } from 'react-router-dom';
import {
  ExternalLink,
  Github,
  History,
  LayoutGrid,
  Star,
} from 'lucide-react';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { GITHUB_URL } from '@/lib/site';
import { getCategoryName } from '@/lib/toolText';
import { categories } from '@/tools/categories';
import { tools } from '@/tools/registry';

const itemBase =
  'flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** Shared navigation content rendered in the desktop sidebar and mobile drawer. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
  const { favorites, recent } = useToolPreferences();

  const countFor = (categoryId: string) =>
    tools.filter((tool) => tool.category === categoryId).length;

  return (
    <nav aria-label={t('nav.primary')} className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {t('nav.categories')}
        </p>
        <ul className="space-y-0.5">
          <li>
            <NavLink
              to="/"
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  itemBase,
                  isActive
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                )
              }
              data-testid="nav-all-tools"
            >
              <LayoutGrid aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="truncate">{t('nav.allTools')}</span>
              <span className="ml-auto rounded bg-background/80 px-1.5 py-0.5 text-[11px] font-normal tabular-nums text-muted-foreground">
                {tools.length}
              </span>
            </NavLink>
          </li>
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <li key={category.id}>
                <NavLink
                  to={category.path}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      itemBase,
                      isActive
                        ? 'bg-muted text-foreground'
                        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                    )
                  }
                  data-testid={`nav-category-${category.id}`}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn('h-4 w-4 shrink-0', category.iconClass)}
                  />
                  <span className="truncate">{getCategoryName(category, t)}</span>
                  <span className="ml-auto rounded bg-background/80 px-1.5 py-0.5 text-[11px] font-normal tabular-nums text-muted-foreground">
                    {countFor(category.id)}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {t('nav.workspace')}
        </p>
        <ul className="space-y-0.5">
          <li>
            <Link
              to="/#favorites"
              onClick={onNavigate}
              className={cn(itemBase, 'text-muted-foreground hover:bg-muted/60 hover:text-foreground')}
              data-testid="nav-favorites"
            >
              <Star aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="truncate">{t('nav.favorites')}</span>
              {favorites.length > 0 ? (
                <span className="ml-auto rounded bg-background/80 px-1.5 py-0.5 text-[11px] font-normal tabular-nums text-muted-foreground">
                  {favorites.length}
                </span>
              ) : null}
            </Link>
          </li>
          <li>
            <Link
              to="/#recent"
              onClick={onNavigate}
              className={cn(itemBase, 'text-muted-foreground hover:bg-muted/60 hover:text-foreground')}
              data-testid="nav-recent"
            >
              <History aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="truncate">{t('nav.recent')}</span>
              {recent.length > 0 ? (
                <span className="ml-auto rounded bg-background/80 px-1.5 py-0.5 text-[11px] font-normal tabular-nums text-muted-foreground">
                  {recent.length}
                </span>
              ) : null}
            </Link>
          </li>
        </ul>
      </div>

      <div className="border-t border-border p-3">
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Github aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className="truncate">{t('nav.github')}</span>
          <ExternalLink aria-hidden="true" className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </a>
        <p className="mt-2.5 px-1 text-[11px] leading-5 text-muted-foreground">
          {t('footer.license')}
        </p>
      </div>
    </nav>
  );
}
