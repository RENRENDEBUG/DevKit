import { useMemo, useState } from 'react';
import { Ruler } from 'lucide-react';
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
import {
  BYTE_UNITS,
  convertByteValue,
  type ByteConversion,
  type ByteUnitId,
} from './timeTools';

export function ByteConverter() {
  const { t, locale } = useI18n();
  const [input, setInput] = useState('');
  const [fromUnit, setFromUnit] = useState<ByteUnitId>('MB');

  const formatter = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }),
    [locale],
  );

  const result = useMemo<{ conversions: ByteConversion[] | null; error: string | null }>(() => {
    if (input.trim().length === 0) return { conversions: null, error: null };
    try {
      return { conversions: convertByteValue(input, fromUnit), error: null };
    } catch (error) {
      return { conversions: null, error: getErrorMessage(error, t) };
    }
  }, [fromUnit, input, t]);

  const copyValue = result.conversions
    ? result.conversions.map((conversion) => `${formatter.format(conversion.value)} ${conversion.unit}`).join('\n')
    : '';

  const decimalUnits = result.conversions?.filter((conversion) => {
    const unit = BYTE_UNITS.find((item) => item.id === conversion.unit);
    return unit?.system !== 'binary';
  });
  const binaryUnits = result.conversions?.filter((conversion) => {
    const unit = BYTE_UNITS.find((item) => item.id === conversion.unit);
    return unit?.system === 'binary';
  });

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setInput('')}
            disabled={input.length === 0}
            data-testid="byte-converter-clear"
          />
        }
        contentClassName="space-y-3"
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
          <div className="space-y-1.5">
            <Label htmlFor="byte-value">{t('toolUi.byte-converter.value')}</Label>
            <Input
              id="byte-value"
              type="text"
              inputMode="decimal"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="1.5"
              maxLength={32}
              className="font-mono text-[13px]"
              autoComplete="off"
              data-testid="byte-converter-input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="byte-unit">{t('toolUi.byte-converter.fromUnit')}</Label>
            <Select
              id="byte-unit"
              value={fromUnit}
              onChange={(event) => setFromUnit(event.target.value as ByteUnitId)}
              className="font-mono text-xs"
              data-testid="byte-converter-unit"
            >
              {BYTE_UNITS.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.id}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          {t('toolUi.byte-converter.decimal')} · {t('toolUi.byte-converter.binary')}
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
            data-testid="byte-converter-copy"
          />
        }
        contentClassName="space-y-4"
      >
        {result.conversions ? (
          <div className="space-y-4" data-testid="byte-converter-output">
            {[
              { title: t('toolUi.byte-converter.decimal'), items: decimalUnits ?? [] },
              { title: t('toolUi.byte-converter.binary'), items: binaryUnits ?? [] },
            ].map((group) => (
              <section key={group.title}>
                <h3 className="mb-2 text-xs font-medium text-muted-foreground">{group.title}</h3>
                <dl className="grid gap-x-6 sm:grid-cols-2">
                  {group.items.map((conversion) => (
                    <div
                      key={conversion.unit}
                      className="flex items-baseline justify-between gap-3 border-b border-border/70 py-2"
                    >
                      <dt className="font-mono text-xs text-muted-foreground">{conversion.unit}</dt>
                      <dd
                        className="break-all text-right font-mono text-xs text-foreground"
                        data-testid={`byte-value-${conversion.unit}`}
                      >
                        {formatter.format(conversion.value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Ruler}
            title={result.error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
