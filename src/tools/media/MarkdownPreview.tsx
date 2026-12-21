import { useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FileText, ImageOff } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';

const MARKDOWN_LIMIT = 100_000;

/**
 * Raw HTML is intentionally never enabled (no rehype-raw). Remote images are
 * also blocked: rendering one would silently contact a third-party server.
 */
const markdownComponents: Components = {
  a: ({ node: _node, ...props }) => (
    <a {...props} target="_blank" rel="noopener noreferrer nofollow" />
  ),
  img: ({ node: _node, alt }) => (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted px-2 py-0.5 align-middle text-xs text-muted-foreground"
      role="img"
      aria-label={alt ?? undefined}
    >
      <ImageOff aria-hidden="true" className="h-3.5 w-3.5" />
      {alt}
    </span>
  ),
};

export function MarkdownPreview() {
  const { t } = useI18n();
  const [input, setInput] = useState('');

  const hasContent = input.trim().length > 0;

  return (
    <div className="space-y-4">
      <Alert variant="info" data-testid="markdown-safety">
        <p>{t('toolUi.markdown-preview.safety')}</p>
      </Alert>

      <div className="grid gap-4 xl:grid-cols-2 xl:items-start">
        <ToolPanel
          title={t('ui.input')}
          actions={
            <>
              <CopyButton
                value={input}
                label={t('toolUi.markdown-preview.copyMarkdown')}
                data-testid="markdown-copy"
              />
              <ClearButton
                onClear={() => setInput('')}
                disabled={input.length === 0}
                data-testid="markdown-clear"
              />
            </>
          }
          contentClassName="space-y-3"
        >
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={
              '# DevKit\n\nA **fast**, local-first toolbox.\n\n- 30 tools\n- [x] Open source\n\n```js\nconst tools = 30;\n```'
            }
            aria-label={t('ui.input')}
            maxLength={MARKDOWN_LIMIT}
            rows={16}
            className="min-h-[360px]"
            data-testid="markdown-input"
          />
          <p className="text-right text-[11px] tabular-nums text-muted-foreground">
            {t('ui.charCount', { count: input.length, max: MARKDOWN_LIMIT })}
          </p>
        </ToolPanel>

        <ToolPanel title={t('toolUi.markdown-preview.preview')} contentClassName="min-h-[300px]">
          {hasContent ? (
            <div
              className="markdown-body max-h-[640px] overflow-auto rounded-lg border border-border bg-background p-4"
              data-testid="markdown-preview"
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
              >
                {input}
              </ReactMarkdown>
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title={t('ui.emptyTitle')}
              description={t('toolUi.markdown-preview.hint')}
              className="border-0 bg-background/30 px-4 py-10"
            />
          )}
        </ToolPanel>
      </div>
    </div>
  );
}
