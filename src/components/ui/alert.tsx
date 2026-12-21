import type { HTMLAttributes, ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const alertVariants = cva('flex gap-3 rounded-lg border px-4 py-3 text-sm leading-6', {
  variants: {
    variant: {
      info: 'border-primary/25 bg-primary/5 text-foreground',
      success: 'border-success/30 bg-success/5 text-foreground',
      warning: 'border-warning/35 bg-warning/10 text-foreground',
      error: 'border-destructive/35 bg-destructive/10 text-foreground',
    },
  },
  defaultVariants: {
    variant: 'info',
  },
});

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
} as const;

export interface AlertProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>,
    VariantProps<typeof alertVariants> {
  title?: ReactNode;
}

/** Accessible inline notice used for privacy notes, warnings and errors. */
export function Alert({ className, variant = 'info', title, children, ...props }: AlertProps) {
  const Icon = icons[variant ?? 'info'];
  const isAssertive = variant === 'error' || variant === 'warning';

  return (
    <div
      role={isAssertive ? 'alert' : 'status'}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          'mt-0.5 h-4 w-4 shrink-0',
          variant === 'info' && 'text-primary',
          variant === 'success' && 'text-success',
          variant === 'warning' && 'text-warning',
          variant === 'error' && 'text-destructive',
        )}
      />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-medium text-foreground">{title}</p> : null}
        {children ? <div className={cn('text-muted-foreground', title && 'mt-0.5')}>{children}</div> : null}
      </div>
    </div>
  );
}
