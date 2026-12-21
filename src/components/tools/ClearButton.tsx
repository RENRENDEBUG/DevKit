import { Eraser } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

interface ClearButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  onClear: () => void;
  /** Override the default "Clear" label, e.g. for "Clear history". */
  label?: string;
}

/** Consistent clear/reset action used by every tool. */
export function ClearButton({
  onClear,
  label,
  variant = 'outline',
  size = 'sm',
  className,
  disabled,
  ...props
}: ClearButtonProps) {
  const { t } = useI18n();

  return (
    <Button
      variant={variant}
      size={size}
      onClick={onClear}
      disabled={disabled}
      className={cn(className)}
      {...props}
    >
      <Eraser aria-hidden="true" className="h-3.5 w-3.5" />
      {label ?? t('common.clear')}
    </Button>
  );
}
