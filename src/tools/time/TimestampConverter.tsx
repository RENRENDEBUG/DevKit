import { useMemo, useState } from 'react';
import { Clock } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { TimestampFieldList } from '@/components/tools/TimestampFieldList';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { getErrorMessage } from '@/lib/toolError';
import {
  getTimestampFields,
  parseTimestampInput,
  type TimestampFields,
  type TimestampUnit,
} from './timeTools';

interface TimestampResult {
  fields: TimestampFields | null;
  error: string | null;
}

export function TimestampConverter() {
  const { t, locale } = useI18n();
  const [input, setInput] = useState('');
  const [unit, setUnit] = useState<TimestampUnit>('auto');

  const result = useMemo<TimestampResult>(() => {
    if (input.trim().length === 0) return { fields: null, error: null };
    try {
      return {
        fields: getTimestampFields(parseTimestampInput(input, unit), locale),
        error: null,
      };
    } catch (error) {
      return { fields: null, error: getErrorMessage(error, t) };
    }
  }, [input, locale, t, unit]);

  const copyValue = result.fields
    ? [
        `${t('toolUi.timestamp-converter.unixSeconds')}: ${result.fields.unixSeconds}`,
        `${t('toolUi.timestamp-converter.unixMilliseconds')}: ${result.fields.unixMilliseconds}`,
        `${t('toolUi.timestamp-converter.iso')}: ${result.fields.iso}`,
        `${t('toolUi.timestamp-converter.utc')}: ${result.fields.utc}`,
        `${t('toolUi.timestamp-converter.local')}: ${result.fields.local}`,
      ].join('\n')
    : '';

  const useCurrentTime = () => {
    setInput(String(Math.floor(Date.now() / 1000)));
    setUnit('auto');
  };

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={useCurrentTime}
              data-testid="timestamp-now"
            >
              <Clock aria-hidden="true" className="h-3.5 w-3.5" />
              {t('toolUi.timestamp-converter.now')}
            </Button>
            <ClearButton
              onClear={() => {
                setInput('');
                setUnit('auto');
              }}
              disabled={input.length === 0 && unit === 'auto'}
              data-testid="timestamp-clear"
            />
          </>
        }
        contentClassName="space-y-3"
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px]">
          <div className="space-y-1.5">
            <Label htmlFor="timestamp-input">{t('ui.input')}</Label>
            <Input
              id="timestamp-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="1700000000 / 2024-01-01T00:00:00Z"
              className="font-mono text-[13px]"
              autoComplete="off"
              spellCheck={false}
              data-testid="timestamp-input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="timestamp-unit">{t('toolUi.timestamp-converter.unit')}</Label>
            <Select
              id="timestamp-unit"
              value={unit}
              onChange={(event) => setUnit(event.target.value as TimestampUnit)}
              className="font-mono text-xs"
              data-testid="timestamp-unit"
            >
              <option value="auto">{t('toolUi.timestamp-converter.auto')}</option>
              <option value="seconds">{t('toolUi.timestamp-converter.seconds')}</option>
              <option value="milliseconds">{t('toolUi.timestamp-converter.milliseconds')}</option>
              <option value="date">{t('toolUi.timestamp-converter.dateString')}</option>
            </Select>
          </div>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          {t('toolUi.timestamp-converter.hint')}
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
            value={copyValue}
            label={t('ui.copyResult')}
            data-testid="timestamp-copy"
          />
        }
      >
        {result.fields ? (
          <div data-testid="timestamp-output">
            <TimestampFieldList fields={result.fields} />
          </div>
        ) : (
          <EmptyState
            icon={Clock}
            title={result.error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
