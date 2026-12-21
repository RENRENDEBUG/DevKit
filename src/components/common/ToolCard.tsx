import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { getToolDescription, getToolName } from '@/lib/toolText';
import { getToolTone } from '@/tools/accents';
import type { ToolDefinition } from '@/tools/types';

interface ToolCardProps {
  tool: ToolDefinition;
}

/**
 * Registry-driven tool card used on the homepage and category pages. The star
 * button is a sibling of the link so the card is clickable without nesting
 * interactive elements.
 */
export function ToolCard({ tool }: ToolCardProps) {
  const { t } = useI18n();
  const { isFavorite, toggleFavorite } = useToolPreferences();
  const Icon = tool.icon;
  const favorite = isFavorite(tool.id);
  const name = getToolName(tool, t);
  const tone = getToolTone(tool.id, tool.category);

  return (
    <article
      data-testid="tool-card"
      data-tool-id={tool.id}
      className="group relative h-full"
    >
      <Link
        to={tool.path}
        aria-label={t('home.openTool', { name })}
        className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="flex items-start">
          <span
            className={cn(
              'grid h-10 w-10 shrink-0 place-items-center rounded-xl shadow-lg',
              tone.tile,
            )}
          >
            <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
          </span>
        </div>

        <h3 className="mt-3 pr-7 text-[15px] font-semibold leading-5 tracking-tight text-card-foreground">
          {name}
        </h3>
        <div className="mt-1 flex flex-1 items-end justify-between gap-3">
          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {getToolDescription(tool, t)}
          </p>
          <span
            aria-hidden="true"
            className="mb-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border/80 bg-background/40 text-muted-foreground transition-colors group-hover:border-primary/50 group-hover:bg-primary group-hover:text-primary-foreground"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggleFavorite(tool.id)}
        aria-label={
          favorite ? t('home.favoriteRemove', { name }) : t('home.favoriteAdd', { name })
        }
        aria-pressed={favorite}
        title={favorite ? t('home.favoriteRemove', { name }) : t('home.favoriteAdd', { name })}
        className={cn(
          'absolute right-2.5 top-2.5 z-10 grid h-7 w-7 place-items-center rounded-lg opacity-0 transition-all duration-150 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 max-sm:opacity-100 [@media(hover:none)]:opacity-100',
          favorite
            ? 'text-warning hover:bg-warning/10'
            : 'text-muted-foreground hover:bg-muted hover:text-warning',
        )}
        data-testid={`favorite-${tool.id}`}
      >
        <Star aria-hidden="true" className={cn('h-4 w-4', favorite && 'fill-current')} />
      </button>
    </article>
  );
}
