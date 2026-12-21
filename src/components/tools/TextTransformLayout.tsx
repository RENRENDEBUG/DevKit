import type { ReactNode } from 'react';
import { Alert } from '@/components/ui/alert';
import { EmptyState } from '@/components/common/EmptyState';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/i18n';
import { FileText } from 'lucide-react';
import { MAX_TEXT_LENGTH } from '@/lib/limits';
import { cn } from '@/lib/cn';
import { ClearButton } from './ClearButton';
import { CopyButton } from './CopyButton';
import { ToolPanel } from './ToolPanel';

interface TextTransformLayoutProps {
  input: string;
  onInputChange: (value: string) => void;
  onClear: () => void;
  output: string;
  error: string | null;
  /** Extra controls rendered between the input header and the textarea. */
  options?: ReactNode;
  inputLabel?: string;
  outputLabel?: string;
  inputPlaceholder?: string;
  outputTestId?: string;
  inputTestId?: string;
  clearTestId?: string;
  copyTestId?: string;
  inputAriaLabel?: string;
  maxLength?: number;
  inputRows?: number;
  outputRows?: number;
  inputHint?: ReactNode;
  outputHint?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  errorTitle?: string;
  inputClassName?: string;
  children?: ReactNode;
  /** Render custom output content instead of the default preformatted block. */
  outputContent?: ReactNode;
  /** Hides the output panel entirely (for tools with a bespoke results area). */
  hideOutputPanel?: boolean;
}

/**
 * Consistent input → error → output workspace used by text transformation
 * tools. It guarantees a clear button, copy button, error notice and empty state.
 */
export function TextTransformLayout({
  input,
  onInputChange,
  onClear,
  output,
  error,
  options,
  inputLabel,
  outputLabel,
  inputPlaceholder,
  outputTestId = 'tool-output',
  inputTestId = 'tool-input',
  clearTestId = 'tool-clear',
  copyTestId,
  inputAriaLabel,
  maxLength = MAX_TEXT_LENGTH,
  inputRows = 12,
  inputHint,
  outputHint,
  emptyTitle,
  emptyDescription,
  errorTitle,
  inputClassName,
  children,
  outputContent,
  hideOutputPanel = false,
}: TextTransformLayoutProps) {
  const { t } = useI18n();
  const labelIn = inputLabel ?? t('ui.input');
  const labelOut = outputLabel ?? t('ui.output');

  return (
    <div className="space-y-4">
      <ToolPanel
        title={labelIn}
        actions={
          <ClearButton
            onClear={onClear}
            disabled={input.length === 0}
            data-testid={clearTestId}
          />
        }
        contentClassName="space-y-3"
      >
        {options}
        <Textarea
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder={inputPlaceholder ?? t('ui.inputPlaceholder')}
          aria-label={inputAriaLabel ?? labelIn}
          maxLength={maxLength}
          rows={inputRows}
          className={cn('min-h-[200px]', inputClassName)}
          data-testid={inputTestId}
        />
        {inputHint}
      </ToolPanel>

      {error ? (
        <Alert variant="error" title={errorTitle ?? t('ui.errorTitle')} data-testid="tool-error">
          <p className="whitespace-pre-wrap break-words">{error}</p>
        </Alert>
      ) : null}

      {hideOutputPanel ? null : (
        <ToolPanel
          title={labelOut}
          actions={
            <CopyButton
              value={output}
              label={t('ui.copyResult')}
              data-testid={copyTestId ?? 'tool-copy'}
            />
          }
          contentClassName="space-y-0"
        >
          {outputContent ? (
            outputContent
          ) : output ? (
            <pre
              className="max-h-[520px] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-6 text-foreground"
              data-testid={outputTestId}
              aria-live="polite"
            >
              {output}
            </pre>
          ) : (
            <EmptyState
              icon={FileText}
              title={error ? t('ui.errorTitle') : (emptyTitle ?? t('ui.emptyTitle'))}
              description={
                error ? t('ui.emptyDescription') : (emptyDescription ?? t('ui.emptyDescription'))
              }
              className="border-0 bg-background/30 px-4 py-8"
            />
          )}
          {outputHint}
        </ToolPanel>
      )}

      {children}
    </div>
  );
}
