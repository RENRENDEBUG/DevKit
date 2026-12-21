import { useMemo, useState } from 'react';
import { GitCompare } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { MAX_TEXT_LENGTH } from '@/lib/limits';
import { getErrorMessage } from '@/lib/toolError';
import { diffJson, parseJson, type JsonDiffEntry, type JsonDiffKind } from './jsonTools';

type DiffSide = 'original' | 'modified';

interface ComparisonResult {
  entries: JsonDiffEntry[];
  error: { side: DiffSide; message: string } | null;
}

const BADGE_VARIANT: Record<JsonDiffKind, 'success' | 'destructive' | 'warning'> = {
  added: 'success',
  removed: 'destructive',
  changed: 'warning',
};

function displayValue(value: unknown): string {
  return JSON.stringify(value, null, 2) ?? String(value);
}

export function JsonDiff() {
  const { t } = useI18n();
  const [originalInput, setOriginalInput] = useState('');
  const [modifiedInput, setModifiedInput] = useState('');
  const hasBoth = originalInput.trim().length > 0 && modifiedInput.trim().length > 0;

  const comparison = useMemo<ComparisonResult>(() => {
    if (!hasBoth) return { entries: [], error: null };

    let original: unknown;
    try {
      original = parseJson(originalInput);
    } catch (error) {
      return { entries: [], error: { side: 'original', message: getErrorMessage(error, t) } };
    }

    let modified: unknown;
    try {
      modified = parseJson(modifiedInput);
    } catch (error) {
      return { entries: [], error: { side: 'modified', message: getErrorMessage(error, t) } };
    }

    return { entries: diffJson(original, modified), error: null };
  }, [hasBoth, modifiedInput, originalInput, t]);

  const kindLabel = (kind: JsonDiffKind): string => {
    if (kind === 'added') return t('toolUi.json-diff.added');
    if (kind === 'removed') return t('toolUi.json-diff.removed');
    return t('toolUi.json-diff.changed');
  };

  const copyValue = (() => {
    if (!hasBoth || comparison.error) return '';
    if (comparison.entries.length === 0) return t('toolUi.json-diff.identical');
    const sections = comparison.entries.map((entry) => {
      const lines = [`${kindLabel(entry.kind)} ${entry.path}`];
      if (entry.before !== undefined) lines.push(`- ${JSON.stringify(entry.before)}`);
      if (entry.after !== undefined) lines.push(`+ ${JSON.stringify(entry.after)}`);
      return lines.join('\n');
    });
    return `${t('toolUi.json-diff.summary', { count: comparison.entries.length })}\n\n${sections.join('\n\n')}`;
  })();

  const clearBoth = () => {
    setOriginalInput('');
    setModifiedInput('');
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <ToolPanel
          title={t('toolUi.json-diff.original')}
          actions={
            <ClearButton
              onClear={clearBoth}
              label={t('toolUi.json-diff.clearBoth')}
              disabled={originalInput.length === 0 && modifiedInput.length === 0}
              data-testid="json-diff-clear"
            />
          }
        >
          <Textarea
            value={originalInput}
            onChange={(event) => setOriginalInput(event.target.value)}
            placeholder={t('ui.inputPlaceholder')}
            aria-label={t('toolUi.json-diff.original')}
            maxLength={MAX_TEXT_LENGTH}
            rows={10}
            className="min-h-[200px]"
            data-testid="json-diff-original"
          />
        </ToolPanel>

        <ToolPanel title={t('toolUi.json-diff.modified')}>
          <Textarea
            value={modifiedInput}
            onChange={(event) => setModifiedInput(event.target.value)}
            placeholder={t('ui.inputPlaceholder')}
            aria-label={t('toolUi.json-diff.modified')}
            maxLength={MAX_TEXT_LENGTH}
            rows={10}
            className="min-h-[200px]"
            data-testid="json-diff-modified"
          />
        </ToolPanel>
      </div>

      {comparison.error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p className="break-words">
            <span className="font-medium text-foreground">
              {comparison.error.side === 'original'
                ? t('toolUi.json-diff.original')
                : t('toolUi.json-diff.modified')}
              :{' '}
            </span>
            {comparison.error.message}
          </p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton value={copyValue} label={t('ui.copyResult')} data-testid="json-diff-copy" />
        }
      >
        {!hasBoth ? (
          <EmptyState
            icon={GitCompare}
            title={t('ui.emptyTitle')}
            description={t('toolUi.json-diff.needBoth')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        ) : comparison.error ? (
          <EmptyState
            icon={GitCompare}
            title={t('ui.errorTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        ) : comparison.entries.length === 0 ? (
          <Alert variant="success" data-testid="json-diff-identical">
            <p>{t('toolUi.json-diff.identical')}</p>
          </Alert>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted-foreground" data-testid="json-diff-summary">
              {t('toolUi.json-diff.summary', { count: comparison.entries.length })}
            </p>
            <ul className="space-y-2" data-testid="json-diff-list">
              {comparison.entries.map((entry, index) => (
                <li
                  key={`${entry.path}-${index}`}
                  className="rounded-lg border border-border bg-background/50 p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={BADGE_VARIANT[entry.kind]}>{kindLabel(entry.kind)}</Badge>
                    <code className="break-all font-mono text-xs text-foreground">
                      {entry.path}
                    </code>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {entry.before !== undefined ? (
                      <div>
                        <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          {t('toolUi.json-diff.current')}
                        </p>
                        <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-md border border-destructive/25 bg-destructive/5 p-2.5 font-mono text-xs leading-5 text-foreground">
                          {displayValue(entry.before)}
                        </pre>
                      </div>
                    ) : null}
                    {entry.after !== undefined ? (
                      <div>
                        <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          {t('toolUi.json-diff.next')}
                        </p>
                        <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-md border border-success/25 bg-success/5 p-2.5 font-mono text-xs leading-5 text-foreground">
                          {displayValue(entry.after)}
                        </pre>
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </ToolPanel>
    </div>
  );
}
