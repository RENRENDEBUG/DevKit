import { useEffect, useMemo, useState } from 'react';
import { Hash, Loader2 } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { MAX_TEXT_LENGTH } from '@/lib/limits';
import { getErrorMessage } from '@/lib/toolError';
import {
  computeHashes,
  HASH_ALGORITHMS,
  type HashAlgorithm,
  type HashResult,
} from './hashTools';

export function HashGenerator() {
  const { t } = useI18n();
  const [input, setInput] = useState('');
  const [selected, setSelected] = useState<HashAlgorithm[]>([...HASH_ALGORITHMS]);
  const [results, setResults] = useState<HashResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hashing, setHashing] = useState(false);

  useEffect(() => {
    if (input.length === 0) {
      setResults(null);
      setError(null);
      setHashing(false);
      return;
    }

    let cancelled = false;
    setResults(null);
    setError(null);
    setHashing(true);

    const timer = window.setTimeout(() => {
      void computeHashes(input, selected)
        .then((next) => {
          if (cancelled) return;
          setResults(next);
        })
        .catch((hashingError: unknown) => {
          if (cancelled) return;
          setResults(null);
          setError(getErrorMessage(hashingError, t));
        })
        .finally(() => {
          if (!cancelled) setHashing(false);
        });
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [input, selected, t]);

  const toggleAlgorithm = (algorithm: HashAlgorithm) => {
    setSelected((current) => {
      if (current.includes(algorithm)) {
        if (current.length === 1) return current;
        return current.filter((item) => item !== algorithm);
      }
      return HASH_ALGORITHMS.filter((item) => item === algorithm || current.includes(item));
    });
  };

  const copyValue = useMemo(
    () => (results ? results.map((entry) => `${entry.algorithm}: ${entry.hash}`).join('\n') : ''),
    [results],
  );

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setInput('')}
            disabled={input.length === 0}
            data-testid="hash-clear"
          />
        }
        contentClassName="space-y-4"
      >
        <Textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t('ui.inputPlaceholder')}
          aria-label={t('ui.input')}
          maxLength={MAX_TEXT_LENGTH}
          rows={9}
          className="min-h-[180px]"
          data-testid="hash-input"
        />
        <p className="text-right text-[11px] tabular-nums text-muted-foreground">
          {t('ui.charCount', { count: input.length, max: MAX_TEXT_LENGTH })}
        </p>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t('toolUi.hash-generator.algorithms')}</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {HASH_ALGORITHMS.map((algorithm, index) => {
              const checked = selected.includes(algorithm);
              return (
                <label
                  key={algorithm}
                  htmlFor={`hash-option-${index}`}
                  className="flex cursor-pointer items-center gap-2 font-mono text-xs text-muted-foreground"
                >
                  <input
                    id={`hash-option-${index}`}
                    type="checkbox"
                    checked={checked}
                    disabled={checked && selected.length === 1}
                    onChange={() => toggleAlgorithm(algorithm)}
                    className="h-4 w-4 rounded border-input accent-primary disabled:cursor-not-allowed disabled:opacity-60"
                    data-testid={`hash-option-${algorithm}`}
                  />
                  {algorithm}
                </label>
              );
            })}
          </div>
        </fieldset>
        <p className="text-xs leading-5 text-muted-foreground">
          {t('toolUi.hash-generator.hint')}
        </p>
      </ToolPanel>

      {error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p>{error}</p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={copyValue}
            label={t('ui.copyResult')}
            data-testid="hash-copy"
          />
        }
      >
        {hashing ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-sm text-muted-foreground"
          >
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            {t('ui.working')}
          </div>
        ) : results ? (
          <ul
            className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background/40"
            data-testid="hash-output"
          >
            {results.map((entry) => (
              <li
                key={entry.algorithm}
                className="grid gap-1.5 px-3 py-3 sm:grid-cols-[92px_minmax(0,1fr)_auto] sm:items-center sm:gap-3"
              >
                <span className="font-mono text-xs font-medium text-muted-foreground">
                  {entry.algorithm}
                </span>
                <code
                  className="break-all font-mono text-xs leading-5 text-foreground"
                  data-testid={`hash-${entry.algorithm}`}
                >
                  {entry.hash}
                </code>
                <CopyButton
                  value={entry.hash}
                  variant="ghost"
                  size="icon-sm"
                  className="justify-self-start"
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={Hash}
            title={error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('toolUi.hash-generator.emptyHint')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
