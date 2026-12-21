import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';

interface ToolPanelProps {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  as?: 'section' | 'div';
}

/** A bounded card with an optional header used to structure tool workspaces. */
export function ToolPanel({
  title,
  description,
  actions,
  children,
  className,
  contentClassName,
  as: Component = 'section',
}: ToolPanelProps) {
  const hasHeader = Boolean(title || description || actions);

  return (
    <Card className={cn('overflow-hidden shadow-none', className)}>
      {hasHeader ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="min-w-0">
            {title ? (
              <h2 className="text-sm font-semibold tracking-tight text-card-foreground">{title}</h2>
            ) : null}
            {description ? (
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <Component className={cn('p-4 sm:p-5', contentClassName)}>{children}</Component>
    </Card>
  );
}
