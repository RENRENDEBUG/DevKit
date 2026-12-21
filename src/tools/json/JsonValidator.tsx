import { useMemo, useState } from 'react';
import { FileCheck2 } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { MAX_TEXT_LENGTH } from '@/lib/limits';
import { validateJson } from './jsonTools';

export function JsonValidator() {
  const { t } = useI18n();
  const [input, setInput] = useState('');

  const result = useMemo(() => (input.length === 0 ? null : validateJson(input)), [input]);

  const position =
    result && !result.valid && result.line !== undefined && result.column !== undefined
      ? `${t('toolUi.json-validator.line')} ${result.line}, ${t('toolUi.json-validator.column')} ${result.column}`
      : null;

  const summary = !result
    ? ''
    : result.valid
      ? `${t('toolUi.json-validator.validTitle')}\n${t('toolUi.json-validator.validDescription')}`
      : `${t('ui.errorTitle')}${position ? `\n${position}` : ''}\n${result.message ?? ''}`;

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setInput('')}
            disabled={input.length === 0}
            data-testid="json-validator-clear"
          />
        }
      >
        <Textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t('ui.inputPlaceholder')}
          aria-label={t('ui.input')}
          maxLength={MAX_TEXT_LENGTH}
          rows={12}
          className="min-h-[220px]"
          data-testid="json-validator-input"
        />
      </ToolPanel>

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={summary}
            label={t('ui.copyResult')}
            data-testid="json-validator-copy"
          />
        }
      >
        {!result ? (
          <EmptyState
            icon={FileCheck2}
            title={t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        ) : result.valid ? (
          <Alert
            variant="success"
            title={t('toolUi.json-validator.validTitle')}
            data-testid="json-validator-valid"
          >
            <p>{t('toolUi.json-validator.validDescription')}</p>
          </Alert>
        ) : (
          <Alert
            variant="error"
            title={t('ui.errorTitle')}
            data-testid="tool-error"
          >
            {position ? (
              <p className="font-medium text-foreground" data-testid="json-validator-location">
                {position}
              </p>
            ) : null}
            <p className="mt-1 break-words font-mono text-xs">{result.message}</p>
          </Alert>
        )}
      </ToolPanel>
    </div>
  );
}
