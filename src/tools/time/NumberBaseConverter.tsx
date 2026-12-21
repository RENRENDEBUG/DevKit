import { useMemo, useState } from 'react';
import { Hash } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { getErrorMessage } from '@/lib/toolError';
import { convertBase } from './timeTools';

const BASES = Array.from({ length: 35 }, (_, index) => index + 2);

export function NumberBaseConverter() {
  const { t } = useI18n();
  const [value, setValue] = useState('');
  const [fromBase, setFromBase] = useState(10);
  const [toBase, setToBase] = useState(16);

  const result = useMemo<{ output: string; error: string | null }>(() => {
    if (value.trim().length === 0) return { output: '', error: null };
    try {
      return { output: convertBase(value, fromBase, toBase), error: null };
    } catch (error) {
      return { output: '', error: getErrorMessage(error, t) };
    }
  }, [fromBase, t, toBase, value]);

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setValue('')}
            disabled={value.length === 0}
            data-testid="number-base-clear"
          />
        }
        contentClassName="space-y-3"
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_150px_150px]">
          <div className="space-y-1.5">
            <Label htmlFor="number-base-value">{t('toolUi.number-base.value')}</Label>
            <Input
              id="number-base-value"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="255"
              maxLength={256}
              className="font-mono text-[13px]"
              autoComplete="off"
              spellCheck={false}
              data-testid="number-base-input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="number-base-from">{t('toolUi.number-base.fromBase')}</Label>
            <Select
              id="number-base-from"
              value={fromBase}
              onChange={(event) => setFromBase(Number(event.target.value))}
              className="font-mono text-xs"
              data-testid="number-base-from"
            >
              {BASES.map((base) => (
                <option key={base} value={base}>
                  {base}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="number-base-to">{t('toolUi.number-base.toBase')}</Label>
            <Select
              id="number-base-to"
              value={toBase}
              onChange={(event) => setToBase(Number(event.target.value))}
              className="font-mono text-xs"
              data-testid="number-base-to"
            >
              {BASES.map((base) => (
                <option key={base} value={base}>
                  {base}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          {t('toolUi.number-base.hint')}
        </p>
      </ToolPanel>

      {result.error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p>{result.error}</p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={result.output}
            label={t('ui.copyResult')}
            data-testid="number-base-copy"
          />
        }
      >
        {result.output ? (
          <pre
            className="max-h-[420px] overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-background p-3 font-mono text-sm leading-6 text-foreground"
            data-testid="number-base-output"
            aria-live="polite"
          >
            {result.output}
          </pre>
        ) : (
          <EmptyState
            icon={Hash}
            title={result.error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
