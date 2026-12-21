import { useMemo, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { MAX_CRON_RESULTS } from '@/lib/limits';
import { getErrorMessage } from '@/lib/toolError';
import {
  parseCronExpression,
  type CronFieldName,
  type CronParseResult,
} from './timeTools';

export function CronParser() {
  const { t, locale } = useI18n();
  const [expression, setExpression] = useState('');

  const fieldLabel = (name: CronFieldName): string => {
    switch (name) {
      case 'minute':
        return t('toolUi.cron-parser.minute');
      case 'hour':
        return t('toolUi.cron-parser.hour');
      case 'dayOfMonth':
        return t('toolUi.cron-parser.dayOfMonth');
      case 'month':
        return t('toolUi.cron-parser.month');
      case 'dayOfWeek':
        return t('toolUi.cron-parser.dayOfWeek');
    }
  };

  const result = useMemo<{ parsed: CronParseResult | null; error: string | null }>(() => {
    if (expression.trim().length === 0) return { parsed: null, error: null };
    try {
      return { parsed: parseCronExpression(expression, MAX_CRON_RESULTS, new Date()), error: null };
    } catch (error) {
      return { parsed: null, error: getErrorMessage(error, t) };
    }
  }, [expression, t]);

  const formatRun = (date: Date) =>
    date.toLocaleString(locale, { dateStyle: 'full', timeStyle: 'long' });

  const copyValue = result.parsed
    ? [
        ...result.parsed.fields.map((field) => `${fieldLabel(field.name)}: ${field.value}`),
        '',
        t('toolUi.cron-parser.nextRuns'),
        ...result.parsed.runs.map((run, index) => `${index + 1}. ${formatRun(run)}`),
      ].join('\n')
    : '';

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setExpression('')}
            disabled={expression.length === 0}
            data-testid="cron-clear"
          />
        }
        contentClassName="space-y-3"
      >
        <div className="space-y-1.5">
          <Label htmlFor="cron-expression">{t('ui.input')}</Label>
          <Input
            id="cron-expression"
            value={expression}
            onChange={(event) => setExpression(event.target.value)}
            placeholder="*/15 * * * *"
            maxLength={200}
            className="font-mono text-[13px]"
            autoComplete="off"
            spellCheck={false}
            data-testid="cron-input"
          />
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          {t('toolUi.cron-parser.formatHint')}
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
            data-testid="cron-copy"
          />
        }
        contentClassName="space-y-5"
      >
        {result.parsed ? (
          <div className="space-y-5" data-testid="cron-output">
            <section>
              <h3 className="mb-2 text-xs font-medium text-muted-foreground">
                {t('toolUi.cron-parser.fields')}
              </h3>
              <dl
                className="grid grid-cols-2 gap-2 sm:grid-cols-5"
                data-testid="cron-fields"
              >
                {result.parsed.fields.map((field) => (
                  <div
                    key={field.name}
                    className="rounded-lg border border-border bg-background/50 px-3 py-2"
                  >
                    <dt className="text-[11px] text-muted-foreground">{fieldLabel(field.name)}</dt>
                    <dd className="mt-0.5 break-all font-mono text-sm text-foreground">
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section>
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xs font-medium text-muted-foreground">
                  {t('toolUi.cron-parser.nextRuns')}
                </h3>
                <span className="text-[11px] text-muted-foreground">
                  {t('toolUi.cron-parser.timezoneHint')}
                </span>
              </div>
              <ol className="space-y-1.5" data-testid="cron-runs">
                {result.parsed.runs.map((run, index) => (
                  <li
                    key={`${run.toISOString()}-${index}`}
                    className="flex items-start gap-3 rounded-lg border border-border bg-background/50 px-3 py-2.5"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted text-[11px] font-medium tabular-nums text-muted-foreground">
                      {index + 1}
                    </span>
                    <span className="break-words text-sm leading-5 text-foreground">
                      {formatRun(run)}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        ) : (
          <EmptyState
            icon={CalendarClock}
            title={result.error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
