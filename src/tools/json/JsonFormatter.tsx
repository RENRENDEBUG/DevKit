import { Suspense, lazy, useState } from 'react';
import { FileJson } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useTextTransform } from '@/hooks/useTextTransform';
import { useI18n } from '@/i18n';
import { MAX_TEXT_LENGTH } from '@/lib/limits';
import { formatJson, type JsonIndent } from './jsonTools';

// Monaco lives in its own chunk and is fetched only when this page is visited.
const CodeEditor = lazy(() => import('@/components/editor/CodeEditor'));

export function JsonFormatter() {
  const { t } = useI18n();
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const indentValue: JsonIndent = indent === 'tab' ? '\t' : indent === '4' ? 4 : 2;
  const { input, setInput, output, error, clear } = useTextTransform((value) =>
    formatJson(value, indentValue),
  );
  const handleEditorChange = (value: string) => setInput(value.slice(0, MAX_TEXT_LENGTH));

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton onClear={clear} disabled={input.length === 0} data-testid="json-clear" />
        }
        contentClassName="space-y-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Label htmlFor="json-indent">{t('ui.indent')}</Label>
          <Select
            id="json-indent"
            value={indent}
            onChange={(event) => setIndent(event.target.value as '2' | '4' | 'tab')}
            className="h-8 w-36 text-xs"
            data-testid="json-indent"
          >
            <option value="2">{t('ui.spaces2')}</option>
            <option value="4">{t('ui.spaces4')}</option>
            <option value="tab">{t('ui.tab')}</option>
          </Select>
        </div>

        <div data-testid="json-editor">
          <Suspense
            fallback={
              <div
                role="status"
                className="flex h-[320px] items-center justify-center rounded-lg border border-border bg-muted/20 text-xs text-muted-foreground"
              >
                {t('ui.working')}
              </div>
            }
          >
            <CodeEditor
              value={input}
              onChange={handleEditorChange}
              language="json"
              height="320px"
              ariaLabel={t('ui.input')}
            />
          </Suspense>
        </div>
        <p className="text-right text-[11px] tabular-nums text-muted-foreground">
          {t('ui.charCount', { count: input.length, max: MAX_TEXT_LENGTH })}
        </p>
      </ToolPanel>

      {error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p className="whitespace-pre-wrap break-words">{error}</p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={output}
            label={t('ui.copyResult')}
            data-testid="json-copy"
          />
        }
      >
        {output ? (
          <pre
            className="max-h-[520px] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 font-mono text-[13px] leading-6 text-foreground"
            data-testid="json-output"
            aria-live="polite"
          >
            {output}
          </pre>
        ) : (
          <EmptyState
            icon={FileJson}
            title={error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
