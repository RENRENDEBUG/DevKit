import { useMemo, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { getErrorMessage } from '@/lib/toolError';
import { decodeJwt, type DecodedJwt } from './encodingTools';

interface DecodeState {
  decoded: DecodedJwt | null;
  error: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pretty(value: unknown): string {
  return JSON.stringify(value, null, 2) ?? String(value);
}

function JsonSegment({
  title,
  value,
  copyTestId,
  contentTestId,
}: {
  title: string;
  value: unknown;
  copyTestId: string;
  contentTestId: string;
}) {
  const text = pretty(value);
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
        <CopyButton value={text} variant="ghost" size="sm" data-testid={copyTestId} />
      </div>
      <pre
        className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 font-mono text-xs leading-5"
        data-testid={contentTestId}
      >
        {text}
      </pre>
    </section>
  );
}

/**
 * JWT inspector. This page intentionally performs no signature verification:
 * it only Base64URL-decodes the header and payload and warns the user that the
 * resulting claims are unverified.
 */
export function JwtDecoder() {
  const { t } = useI18n();
  const [input, setInput] = useState('');

  const state = useMemo<DecodeState>(() => {
    if (input.trim().length === 0) return { decoded: null, error: null };
    try {
      return { decoded: decodeJwt(input), error: null };
    } catch (error) {
      return { decoded: null, error: getErrorMessage(error, t) };
    }
  }, [input, t]);

  const payload = isRecord(state.decoded?.payload) ? state.decoded?.payload : null;
  const now = Math.floor(Date.now() / 1000);
  const expired = typeof payload?.exp === 'number' && payload.exp < now;
  const notYetValid = typeof payload?.nbf === 'number' && payload.nbf > now;

  const copyValue = state.decoded
    ? pretty({
        header: state.decoded.header,
        payload: state.decoded.payload,
        signature: { value: state.decoded.signature, verified: false },
      })
    : '';

  return (
    <div className="space-y-4">
      <Alert variant="warning" data-testid="jwt-warning">
        <p>{t('toolUi.jwt-decoder.warning')}</p>
      </Alert>

      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setInput('')}
            disabled={input.length === 0}
            data-testid="jwt-clear"
          />
        }
      >
        <Textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature"
          aria-label={t('ui.input')}
          maxLength={50_000}
          rows={6}
          className="min-h-[140px]"
          data-testid="jwt-input"
        />
      </ToolPanel>

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={copyValue}
            label={t('ui.copyResult')}
            data-testid="jwt-copy"
          />
        }
        contentClassName="space-y-6"
      >
        {state.error ? (
          <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
            <p>{state.error}</p>
          </Alert>
        ) : !state.decoded ? (
          <EmptyState
            icon={KeyRound}
            title={t('ui.emptyTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        ) : (
          <div className="space-y-6" data-testid="jwt-decoded">
            {expired ? (
              <Alert variant="warning" data-testid="jwt-expired">
                <p>{t('toolUi.jwt-decoder.expired')}</p>
              </Alert>
            ) : null}
            {notYetValid ? (
              <Alert variant="warning" data-testid="jwt-not-yet-valid">
                <p>{t('toolUi.jwt-decoder.notYetValid')}</p>
              </Alert>
            ) : null}

            <JsonSegment
              title={t('toolUi.jwt-decoder.header')}
              value={state.decoded.header}
              copyTestId="jwt-copy-header"
              contentTestId="jwt-header"
            />
            <JsonSegment
              title={t('toolUi.jwt-decoder.payload')}
              value={state.decoded.payload}
              copyTestId="jwt-copy-payload"
              contentTestId="jwt-payload"
            />

            <section>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold tracking-tight">
                  {t('toolUi.jwt-decoder.signature')}
                </h3>
                <CopyButton
                  value={state.decoded.signature}
                  variant="ghost"
                  size="sm"
                  data-testid="jwt-copy-signature"
                />
              </div>
              {state.decoded.signature ? (
                <pre
                  className="overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-background p-3 font-mono text-xs leading-5 text-muted-foreground"
                  data-testid="jwt-signature"
                >
                  {state.decoded.signature}
                </pre>
              ) : (
                <p className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
                  — 
                </p>
              )}
            </section>
          </div>
        )}
      </ToolPanel>
    </div>
  );
}
