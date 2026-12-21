import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { getCategoryName, getToolDescription, getToolName } from '@/lib/toolText';
import { getCategoryById } from '@/tools/categories';
import type { ToolDefinition } from '@/tools/types';

interface ToolCardProps {
  tool: ToolDefinition;
}

/**
 * Registry-driven tool card used on the homepage, category pages and
 * favorites/recent sections. The star button is a sibling of the link so the
 * whole card is clickable without nesting interactive elements.
 */
export function ToolCard({ tool }: ToolCardProps) {
  const { t } = useI18n();
  const { isFavorite, toggleFavorite } = useToolPreferences();
  const category = getCategoryById(tool.category);
  const Icon = tool.icon;
  const favorite = isFavorite(tool.id);
  const name = getToolName(tool, t);
  const PlannedBadge = tool.status === 'planned';

  return (
    <article
      data-testid="tool-card"
      data-tool-id={tool.id}
      className="group relative flex h-full flex-col rounded-xl border border-border bg-card shadow-card transition-colors hover:border-primary/40 hover:bg-muted/10 focus-within:border-primary/60"
    >
      <Link
        to={tool.path}
        aria-label={t('home.openTool', { name })}
        className="flex h-full flex-col rounded-xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="flex items-start pr-8">
          <span
            className={cn(
              'grid h-10 w-10 shrink-0 place-items-center rounded-lg',
              category?.surfaceClass,
              category?.iconClass,
            )}
          >
            <Icon aria-hidden="true" className="h-5 w-5" />
          </span>
        </div>

        <h3 className="mt-4 pr-4 text-sm font-semibold leading-5 tracking-tight text-card-foreground">
          {name}
        </h3>
        <p className="mt-1.5 line-clamp-2 min-h-12 text-sm leading-6 text-muted-foreground">
          {getToolDescription(tool, t)}
        </p>

        <div className="mt-auto flex items-center gap-1.5 pt-4 text-[11px] text-muted-foreground">
          {category ? (
            <span className="truncate font-medium uppercase tracking-wider">
              {getCategoryName(category, t)}
            </span>
          ) : null}
          {PlannedBadge ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate text-warning">{t('toolPage.comingSoonBadge')}</span>
            </>
          ) : null}
          <ArrowUpRight
            aria-hidden="true"
            className="ml-auto h-4 w-4 shrink-0 opacity-50 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
          />
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggleFavorite(tool.id)}
        aria-label={
          favorite
            ? t('home.favoriteRemove', { name })
            : t('home.favoriteAdd', { name })
        }
        aria-pressed={favorite}
        title={
          favorite
            ? t('home.favoriteRemove', { name })
            : t('home.favoriteAdd', { name })
        }
        className={cn(
          'absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          favorite
            ? 'text-warning hover:bg-warning/10'
            : 'text-muted-foreground hover:bg-muted hover:text-warning',
        )}
        data-testid={`favorite-${tool.id}`}
      >
        <Star
          aria-hidden="true"
          className={cn('h-4 w-4', favorite && 'fill-current')}
        />
      </button>
    </article>
  );
}
