import { useRef, useState, type ReactNode } from 'react';
import { FileCode2, Loader2, Play, type LucideIcon } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/i18n';
import { MAX_TEXT_LENGTH } from '@/lib/limits';
import { getErrorMessage } from '@/lib/toolError';
import { ClearButton } from './ClearButton';
import { CopyButton } from './CopyButton';
import { ToolPanel } from './ToolPanel';

interface AsyncFormatToolProps {
  format: (input: string) => Promise<string>;
  /** Prefix for data-testid values, e.g. "js-formatter". */
  testIdPrefix: string;
  placeholder?: string;
  options?: ReactNode;
  emptyIcon?: LucideIcon;
}

/**
 * Explicit-action async formatter used by the JavaScript and CSS tools. The
 * heavy formatter modules are only downloaded when the user presses Format.
 */
export function AsyncFormatTool({
  format,
  testIdPrefix,
  placeholder,
  options,
  emptyIcon: EmptyIcon = FileCode2,
}: AsyncFormatToolProps) {
  const { t } = useI18n();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const runId = useRef(0);

  const handleInputChange = (value: string) => {
    setInput(value);
    // Never leave a stale formatted result next to edited input.
    setOutput('');
    setError(null);
  };

  const handleFormat = async () => {
    if (input.length === 0) return;
    const currentRun = runId.current + 1;
    runId.current = currentRun;
    setLoading(true);
    setError(null);
    try {
      const formatted = await format(input);
      if (runId.current !== currentRun) return;
      setOutput(formatted);
    } catch (formatError) {
      if (runId.current !== currentRun) return;
      setOutput('');
      setError(getErrorMessage(formatError, t));
    } finally {
      if (runId.current === currentRun) setLoading(false);
    }
  };

  const handleClear = () => {
    runId.current += 1;
    setInput('');
    setOutput('');
    setError(null);
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <>
            <ClearButton
              onClear={handleClear}
              disabled={input.length === 0 && output.length === 0 && error === null}
              data-testid={`${testIdPrefix}-clear`}
            />
            <Button
              size="sm"
              onClick={() => void handleFormat()}
              disabled={input.length === 0 || loading}
              data-testid={`${testIdPrefix}-format`}
            >
              {loading ? (
                <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              {loading ? t('ui.working') : t('ui.format')}
            </Button>
          </>
        }
        contentClassName="space-y-3"
      >
        {options}
        <Textarea
          value={input}
          onChange={(event) => handleInputChange(event.target.value)}
          placeholder={placeholder ?? t('ui.inputPlaceholder')}
          aria-label={t('ui.input')}
          maxLength={MAX_TEXT_LENGTH}
          rows={12}
          className="min-h-[240px]"
          data-testid={`${testIdPrefix}-input`}
        />
        <p className="text-right text-[11px] tabular-nums text-muted-foreground">
          {t('ui.charCount', { count: input.length, max: MAX_TEXT_LENGTH })}
        </p>
      </ToolPanel>

      {error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-5">
            {error}
          </pre>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={output}
            label={t('ui.copyResult')}
            data-testid={`${testIdPrefix}-copy`}
          />
        }
      >
        {loading ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-sm text-muted-foreground"
          >
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            {t('ui.working')}
          </div>
        ) : output ? (
          <pre
            className="max-h-[520px] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-6 text-foreground"
            data-testid={`${testIdPrefix}-output`}
            aria-live="polite"
          >
            {output}
          </pre>
        ) : (
          <EmptyState
            icon={EmptyIcon}
            title={error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
