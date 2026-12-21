import { useMemo, useState } from 'react';
import { Pipette } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { getErrorMessage } from '@/lib/toolError';
import { convertColor, type ColorConversion } from './colorTools';

interface ColorResult {
  conversion: ColorConversion | null;
  error: string | null;
}

export function ColorConverter() {
  const { t } = useI18n();
  const [input, setInput] = useState('');

  const result = useMemo<ColorResult>(() => {
    if (input.trim().length === 0) return { conversion: null, error: null };
    try {
      return { conversion: convertColor(input), error: null };
    } catch (error) {
      return { conversion: null, error: getErrorMessage(error, t) };
    }
  }, [input, t]);

  const conversion = result.conversion;
  const rows = conversion
    ? [
        { key: 'hex', label: t('toolUi.color-converter.hex'), value: conversion.hex },
        { key: 'rgb', label: t('toolUi.color-converter.rgb'), value: conversion.cssRgb },
        { key: 'hsl', label: t('toolUi.color-converter.hsl'), value: conversion.cssHsl },
        {
          key: 'hsv',
          label: t('toolUi.color-converter.hsv'),
          value: `hsv(${conversion.hsv.h}, ${conversion.hsv.s}%, ${conversion.hsv.v}%)`,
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
            data-testid="color-clear"
          />
        }
        contentClassName="space-y-3"
      >
        <div className="space-y-1.5">
          <Label htmlFor="color-input">{t('toolUi.color-converter.value')}</Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={conversion ? conversion.hex.toLowerCase() : '#000000'}
              onChange={(event) => setInput(event.target.value.toUpperCase())}
              aria-label={t('toolUi.color-converter.pick')}
              className="h-9 w-12 shrink-0 cursor-pointer rounded-md border border-input bg-background p-1"
              data-testid="color-picker"
            />
            <Input
              id="color-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="#2563EB"
              aria-label={t('ui.input')}
              maxLength={64}
              className="font-mono text-[13px]"
              autoComplete="off"
              spellCheck={false}
              data-testid="color-input"
            />
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            {t('toolUi.color-converter.hint')}
          </p>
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
            data-testid="color-copy"
          />
        }
        contentClassName="space-y-4"
      >
        {conversion ? (
          <div className="space-y-4" data-testid="color-output">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-3">
              <span
                className="h-12 w-12 shrink-0 rounded-lg border border-border"
                style={{ backgroundColor: conversion.hex }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-mono text-sm font-medium text-foreground">{conversion.hex}</p>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                  {conversion.cssRgb}
                </p>
              </div>
            </div>

            <dl className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background/40">
              {rows.map((row) => (
                <div
                  key={row.key}
                  className="grid gap-1 px-3 py-2.5 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-center sm:gap-3"
                >
                  <dt className="text-xs font-medium text-muted-foreground">{row.label}</dt>
                  <dd
                    className="break-all font-mono text-xs leading-5 text-foreground"
                    data-testid={`color-${row.key}`}
                  >
                    {row.value}
                  </dd>
                  <CopyButton
                    value={row.value}
                    variant="ghost"
                    size="icon-sm"
                    className="justify-self-start"
                    data-testid={`color-copy-${row.key}`}
                  />
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <EmptyState
            icon={Pipette}
            title={result.error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('toolUi.color-converter.hint')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
