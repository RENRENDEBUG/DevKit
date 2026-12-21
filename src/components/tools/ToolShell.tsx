import { Suspense, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, LockKeyhole } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { getCategoryName, getToolDescription, getToolName } from '@/lib/toolText';
import { getToolTone } from '@/tools/accents';
import { getCategoryById } from '@/tools/categories';
import type { ToolDefinition } from '@/tools/types';
import { ToolErrorBoundary } from './ToolErrorBoundary';
import { ToolSkeleton } from './ToolSkeleton';

interface ToolShellProps {
  tool: ToolDefinition;
}

/**
 * Shared page chrome for every tool: breadcrumb, title, description, privacy
 * notice, lazy component boundary and error boundary.
 */
export function ToolShell({ tool }: ToolShellProps) {
  const { t } = useI18n();
  const { addRecent } = useToolPreferences();
  const category = getCategoryById(tool.category);
  const name = getToolName(tool, t);
  const description = getToolDescription(tool, t);
  const Icon = tool.icon;
  const CategoryIcon = category?.icon;
  const ToolComponent = tool.component;
  const tone = getToolTone(tool.id, tool.category);

  useDocumentMeta(`${name} — DevKit`, description);

  useEffect(() => {
    addRecent(tool.id);
  }, [addRecent, tool.id]);

  const privacyText =
    tool.privacy === 'local'
      ? t('toolPage.privacyLocal')
      : tool.privacy === 'doh'
        ? t('toolPage.privacyDns')
        : t('toolPage.privacyApi');

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <nav
        aria-label={t('toolPage.breadcrumb')}
        className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Home aria-hidden="true" className="h-3.5 w-3.5" />
          {t('common.home')}
        </Link>
        {category ? (
          <>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 opacity-60" />
            <Link
              to={category.path}
              className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {getCategoryName(category, t)}
            </Link>
          </>
        ) : null}
        <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 opacity-60" />
        <span className="truncate text-foreground/80" aria-current="page">
          {name}
        </span>
      </nav>

      <header className="flex items-start gap-4">
        <span
          className={cn(
            'grid h-12 w-12 shrink-0 place-items-center rounded-2xl sm:h-14 sm:w-14',
            tone.tile,
          )}
        >
          <Icon aria-hidden="true" className="h-6 w-6 sm:h-7 sm:w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {name}
            </h1>
            {category ? (
              <Badge variant="outline">{getCategoryName(category, t)}</Badge>
            ) : null}
            {tool.status === 'planned' ? (
              <Badge variant="warning">{t('toolPage.comingSoonBadge')}</Badge>
            ) : null}
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            {description}
          </p>
          {category ? (
            <Link
              to={category.path}
              className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
            >
              {CategoryIcon ? <CategoryIcon aria-hidden="true" className="h-3.5 w-3.5" /> : null}
              {t('home.viewAll')}
            </Link>
          ) : null}
        </div>
      </header>

      <div className="mt-5">
        {tool.privacy === 'local' ? (
          <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
            <LockKeyhole aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              <span className="font-medium text-foreground/80">
                {t('toolPage.privacyHelper')}:
              </span>{' '}
              {privacyText}
            </span>
          </p>
        ) : (
          <Alert variant="warning" title={t('toolPage.privacyHelper')}>
            <p>{privacyText}</p>
          </Alert>
        )}
      </div>

      <div className="mt-6">
        <ToolErrorBoundary>
          <Suspense fallback={<ToolSkeleton />}>
            <ToolComponent />
          </Suspense>
        </ToolErrorBoundary>
      </div>
    </div>
  );
}
