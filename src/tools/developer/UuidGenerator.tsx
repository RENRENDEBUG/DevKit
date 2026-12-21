import { useState } from 'react';
import { Fingerprint } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { MAX_UUID_COUNT, MIN_UUID_COUNT } from '@/lib/limits';
import { getErrorMessage } from '@/lib/toolError';
import { generateUuids } from './uuidTools';

export function UuidGenerator() {
  const { t } = useI18n();
  const [countInput, setCountInput] = useState('5');
  const [uppercase, setUppercase] = useState(false);
  const [uuids, setUuids] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = () => {
    try {
      const count = Number(countInput);
      setUuids(generateUuids(count, uppercase));
      setError(null);
    } catch (generateError) {
      setUuids([]);
      setError(getErrorMessage(generateError, t));
    }
  };

  const handleUppercaseChange = (next: boolean) => {
    setUppercase(next);
    setUuids((current) => current.map((uuid) => (next ? uuid.toUpperCase() : uuid.toLowerCase())));
  };

  const handleClear = () => {
    setCountInput('5');
    setUuids([]);
    setError(null);
  };

  const copyValue = uuids.join('\n');

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={handleClear}
            disabled={uuids.length === 0 && error === null && countInput === '5' && !uppercase}
            data-testid="uuid-clear"
          />
        }
        contentClassName="space-y-4"
      >
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="w-full space-y-1.5 sm:w-48">
            <Label htmlFor="uuid-count">{t('toolUi.uuid-generator.count')}</Label>
            <Input
              id="uuid-count"
              type="number"
              inputMode="numeric"
              min={MIN_UUID_COUNT}
              max={MAX_UUID_COUNT}
              step={1}
              value={countInput}
              onChange={(event) => {
                setCountInput(event.target.value);
                setError(null);
              }}
              aria-label={t('toolUi.uuid-generator.count')}
              data-testid="uuid-count"
            />
          </div>
          <label
            htmlFor="uuid-uppercase"
            className="flex h-9 cursor-pointer items-center gap-2 text-sm text-muted-foreground"
          >
            <input
              id="uuid-uppercase"
              type="checkbox"
              checked={uppercase}
              onChange={(event) => handleUppercaseChange(event.target.checked)}
              className="h-4 w-4 rounded border-input accent-primary"
              data-testid="uuid-uppercase"
            />
            {t('toolUi.uuid-generator.uppercase')}
          </label>
          <Button onClick={handleGenerate} className="h-9" data-testid="uuid-generate">
            <Fingerprint aria-hidden="true" className="h-4 w-4" />
            {t('toolUi.uuid-generator.generate')}
          </Button>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          {t('toolPage.privacyLocal')}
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
            data-testid="uuid-copy"
          />
        }
      >
        {uuids.length > 0 ? (
          <pre
            className="max-h-[520px] overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-7 text-foreground"
            data-testid="uuid-output"
            aria-live="polite"
          >
            {copyValue}
          </pre>
        ) : (
          <EmptyState
            icon={Fingerprint}
            title={error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
