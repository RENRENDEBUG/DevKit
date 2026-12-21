import { useEffect, useMemo, useState } from 'react';
import { Clock } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { TimestampFieldList } from '@/components/tools/TimestampFieldList';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { getTimestampFields, type TimestampFields } from './timeTools';

export function UnixTime() {
  const { t, locale } = useI18n();
  const [now, setNow] = useState<Date | null>(null);
  const [customInput, setCustomInput] = useState('');

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const { fields, error } = useMemo<{ fields: TimestampFields | null; error: string | null }>(() => {
    if (customInput.length === 0) {
      return now ? { fields: getTimestampFields(now, locale), error: null } : { fields: null, error: null };
    }
    const customDate = new Date(customInput);
    if (Number.isNaN(customDate.getTime())) {
      return { fields: null, error: t('errors.invalidTimestamp') };
    }
    return { fields: getTimestampFields(customDate, locale), error: null };
  }, [customInput, locale, now, t]);

  const copyValue = fields
    ? [
        `${t('toolUi.timestamp-converter.unixSeconds')}: ${fields.unixSeconds}`,
        `${t('toolUi.timestamp-converter.unixMilliseconds')}: ${fields.unixMilliseconds}`,
        `${t('toolUi.timestamp-converter.iso')}: ${fields.iso}`,
        `${t('toolUi.timestamp-converter.utc')}: ${fields.utc}`,
        `${t('toolUi.timestamp-converter.local')}: ${fields.local}`,
      ].join('\n')
    : '';

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setCustomInput('')}
            disabled={customInput.length === 0}
            data-testid="unix-clear"
          />
        }
        contentClassName="space-y-3"
      >
        <div className="space-y-1.5">
          <Label htmlFor="unix-custom-date">{t('toolUi.unix-time.customDate')}</Label>
          <Input
            id="unix-custom-date"
            type="datetime-local"
            step={1}
            value={customInput}
            onChange={(event) => setCustomInput(event.target.value)}
            className="w-full max-w-xs font-mono text-xs"
            data-testid="unix-custom-date"
          />
          <p className="text-xs leading-5 text-muted-foreground">
            {t('toolUi.unix-time.customDateHint')}
          </p>
        </div>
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
            data-testid="unix-copy"
          />
        }
        contentClassName="space-y-3"
      >
        {fields ? (
          <div className="space-y-3" data-testid="unix-output">
            {customInput.length === 0 ? (
              <Badge variant="success" className="gap-1.5" data-testid="unix-live">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" />
                {t('toolUi.unix-time.live')}
              </Badge>
            ) : null}
            <TimestampFieldList fields={fields} />
          </div>
        ) : (
          <EmptyState
            icon={Clock}
            title={error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={
              error ? t('ui.emptyDescription') : t('toolUi.unix-time.readingClock')
            }
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
