import { useMemo, useState } from 'react';
import { ListTree } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { getErrorMessage } from '@/lib/toolError';
import { parseRawHeaders, type ParsedHeaderBlock } from './networkTools';

interface ParseState {
  block: ParsedHeaderBlock | null;
  error: string | null;
}

export function HttpHeaderParser() {
  const { t } = useI18n();
  const [rawInput, setRawInput] = useState('');

  const state = useMemo<ParseState>(() => {
    if (rawInput.trim().length === 0) return { block: null, error: null };
    try {
      return { block: parseRawHeaders(rawInput), error: null };
    } catch (error) {
      return { block: null, error: getErrorMessage(error, t) };
    }
  }, [rawInput, t]);

  const copyValue = state.block
    ? JSON.stringify(
        {
          ...(state.block.startLine ? { startLine: state.block.startLine } : {}),
          headers: state.block.headers,
        },
        null,
        2,
      )
    : '';

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setRawInput('')}
            disabled={rawInput.length === 0}
            data-testid="header-clear"
          />
        }
      >
        <Textarea
          value={rawInput}
          onChange={(event) => setRawInput(event.target.value)}
          placeholder={t('toolUi.http-header-parser.placeholder')}
          aria-label={t('ui.input')}
          maxLength={50_000}
          rows={10}
          className="min-h-[200px]"
          data-testid="header-input"
        />
      </ToolPanel>

      {state.error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p>{state.error}</p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={copyValue}
            label={t('toolUi.http-header-parser.copyJson')}
            data-testid="header-copy"
          />
        }
        contentClassName="space-y-3"
      >
        {state.block ? (
          <div className="space-y-3" data-testid="header-output">
            {state.block.startLine ? (
              <p className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/40 px-3 py-2 text-xs">
                <span className="font-medium text-muted-foreground">
                  {t('toolUi.http-header-parser.startLine')}:
                </span>
                <code className="break-all font-mono text-foreground">{state.block.startLine}</code>
              </p>
            ) : null}

            {state.block.headers.length === 0 ? (
              <EmptyState
                icon={ListTree}
                title={t('toolUi.http-header-parser.noHeaders')}
                className="border-0 bg-background/30 px-4 py-8"
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-muted/50">
                    <tr>
                      <th
                        scope="col"
                        className="w-[32%] border-b border-border px-3 py-2 font-medium text-muted-foreground"
                      >
                        {t('toolUi.http-header-parser.name')}
                      </th>
                      <th
                        scope="col"
                        className="border-b border-border px-3 py-2 font-medium text-muted-foreground"
                      >
                        {t('toolUi.http-header-parser.value')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {state.block.headers.map((header, index) => (
                      <tr key={`${header.name}-${index}`} data-testid="header-row">
                        <td className="break-all px-3 py-2 align-top font-mono font-medium text-foreground">
                          {header.name}
                        </td>
                        <td className="break-all px-3 py-2 align-top font-mono text-muted-foreground">
                          {header.value || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            icon={ListTree}
            title={state.error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
