import { Check, Copy, X } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { useCopy } from '@/hooks/useCopy';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

interface CopyButtonProps
  extends Omit<ButtonProps, 'value' | 'onClick' | 'children' | 'variant' | 'size'> {
  value: string;
  label?: string;
  copiedLabel?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
}

/** Copy-to-clipboard button with accessible, translated success and failure states. */
export function CopyButton({
  value,
  label,
  copiedLabel,
  variant = 'outline',
  size = 'sm',
  className,
  disabled,
  ...props
}: CopyButtonProps) {
  const { status, copy } = useCopy();
  const { t } = useI18n();
  const idleLabel = label ?? t('common.copy');
  const iconOnly = size === 'icon' || size === 'icon-sm';

  const icon =
    status === 'copied' ? (
      <Check aria-hidden="true" className="h-3.5 w-3.5 text-success" />
    ) : status === 'error' ? (
      <X aria-hidden="true" className="h-3.5 w-3.5 text-destructive" />
    ) : (
      <Copy aria-hidden="true" className="h-3.5 w-3.5" />
    );

  const statusLabel =
    status === 'copied'
      ? (copiedLabel ?? t('common.copied'))
      : status === 'error'
        ? t('common.copyFailed')
        : idleLabel;

  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => void copy(value)}
      disabled={disabled ?? !value}
      className={cn(className)}
      aria-live="polite"
      aria-label={iconOnly ? statusLabel : undefined}
      title={iconOnly ? statusLabel : undefined}
      {...props}
    >
      {icon}
      {iconOnly ? null : statusLabel}
    </Button>
  );
}
