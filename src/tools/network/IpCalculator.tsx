import { useMemo, useState } from 'react';
import { Network } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { getErrorMessage } from '@/lib/toolError';
import { calculateIpv4Cidr, type IpCalculation } from './networkTools';

interface IpResult {
  data: IpCalculation | null;
  error: string | null;
}

export function IpCalculator() {
  const { t, locale } = useI18n();
  const [input, setInput] = useState('');

  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
    [locale],
  );

  const result = useMemo<IpResult>(() => {
    if (input.trim().length === 0) return { data: null, error: null };
    try {
      return { data: calculateIpv4Cidr(input), error: null };
    } catch (error) {
      return { data: null, error: getErrorMessage(error, t) };
    }
  }, [input, t]);

  const rows = result.data
    ? [
        { key: 'network', label: t('toolUi.ip-calculator.network'), value: result.data.network },
        {
          key: 'broadcast',
          label: t('toolUi.ip-calculator.broadcast'),
          value: result.data.broadcast,
        },
        { key: 'netmask', label: t('toolUi.ip-calculator.netmask'), value: result.data.netmask },
        { key: 'wildcard', label: t('toolUi.ip-calculator.wildcard'), value: result.data.wildcard },
        { key: 'firstHost', label: t('toolUi.ip-calculator.firstHost'), value: result.data.firstHost },
        { key: 'lastHost', label: t('toolUi.ip-calculator.lastHost'), value: result.data.lastHost },
        {
          key: 'total',
          label: t('toolUi.ip-calculator.totalAddresses'),
          value: numberFormatter.format(result.data.totalAddresses),
        },
        {
          key: 'usable',
          label: t('toolUi.ip-calculator.usableHosts'),
          value: numberFormatter.format(result.data.usableHosts),
        },
      ]
    : [];

  const copyValue = rows.map((row) => `${row.label}: ${row.value}`).join('\n');

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setInput('')}
            disabled={input.length === 0}
            data-testid="ip-clear"
          />
        }
        contentClassName="space-y-3"
      >
        <div className="space-y-1.5">
          <Label htmlFor="ip-cidr">{t('toolUi.ip-calculator.cidr')}</Label>
          <Input
            id="ip-cidr"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={t('toolUi.ip-calculator.placeholder')}
            maxLength={64}
            className="max-w-sm font-mono text-[13px]"
            autoComplete="off"
            spellCheck={false}
            data-testid="ip-input"
          />
        </div>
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
            data-testid="ip-copy"
          />
        }
      >
        {result.data ? (
          <dl
            className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background/40"
            data-testid="ip-output"
          >
            {rows.map((row) => (
              <div
                key={row.key}
                className="grid gap-1 px-3 py-2.5 sm:grid-cols-[minmax(0,210px)_minmax(0,1fr)_auto] sm:items-center sm:gap-3"
              >
                <dt className="text-xs font-medium text-muted-foreground">{row.label}</dt>
                <dd
                  className="break-all font-mono text-xs leading-5 text-foreground"
                  data-testid={`ip-${row.key}`}
                >
                  {row.value}
                </dd>
                <CopyButton
                  value={row.value}
                  variant="ghost"
                  size="icon-sm"
                  className="justify-self-start"
                />
              </div>
            ))}
          </dl>
        ) : (
          <EmptyState
            icon={Network}
            title={result.error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('toolUi.ip-calculator.placeholder')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
