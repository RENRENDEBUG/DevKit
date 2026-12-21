import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, Send } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { MAX_RESPONSE_BYTES, MAX_TEXT_LENGTH, MAX_URL_LENGTH } from '@/lib/limits';
import { getErrorMessage } from '@/lib/toolError';
import {
  executeApiRequest,
  isAbortError,
  methodAllowsBody,
  type ApiResponseData,
  type HttpMethod,
} from './apiTools';

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

function statusVariant(status: number): 'success' | 'default' | 'warning' | 'destructive' {
  if (status >= 500) return 'destructive';
  if (status >= 400) return 'warning';
  if (status >= 300) return 'default';
  return 'success';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ApiTester() {
  const { t } = useI18n();
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [url, setUrl] = useState('');
  const [headers, setHeaders] = useState('');
  const [body, setBody] = useState('');
  const [response, setResponse] = useState<ApiResponseData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const requestId = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const hasBody = methodAllowsBody(method);
  const hasAnyInput = url.length > 0 || headers.length > 0 || body.length > 0;

  const handleClear = () => {
    requestId.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setMethod('GET');
    setUrl('');
    setHeaders('');
    setBody('');
    setResponse(null);
    setError(null);
    setLoading(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const currentRequest = requestId.current + 1;
    requestId.current = currentRequest;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setResponse(null);

    const timeoutId = window.setTimeout(() => controller.abort(), 30_000);

    try {
      const result = await executeApiRequest(
        { method, url, headers, body: hasBody ? body : '' },
        { signal: controller.signal },
      );
      if (requestId.current !== currentRequest) return;
      setResponse(result);
    } catch (requestError) {
      if (requestId.current !== currentRequest) return;
      setResponse(null);
      if (isAbortError(requestError) || controller.signal.aborted) {
        setError(t('errors.requestTimeout'));
      } else {
        setError(getErrorMessage(requestError, t));
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (requestId.current === currentRequest) {
        setLoading(false);
        abortRef.current = null;
      }
    }
  };

  const copyValue = response
    ? `HTTP/1.1 ${response.status} ${response.statusText}\n${response.headers
        .map((header) => `${header.name}: ${header.value}`)
        .join('\n')}\n\n${response.body}`
    : '';

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4" data-testid="api-form">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <>
            <ClearButton
              onClear={handleClear}
              disabled={!hasAnyInput && !response && !error && !loading && method === 'GET'}
              data-testid="api-clear"
            />
            <Button
              type="submit"
              size="sm"
              disabled={loading || url.trim().length === 0}
              data-testid="api-send"
            >
              {loading ? (
                <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              {loading ? t('toolUi.api-tester.sending') : t('toolUi.api-tester.send')}
            </Button>
          </>
        }
        contentClassName="space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-[140px_minmax(0,1fr)]">
          <div className="space-y-1.5">
            <Label htmlFor="api-method">{t('toolUi.api-tester.method')}</Label>
            <Select
              id="api-method"
              value={method}
              onChange={(event) => setMethod(event.target.value as HttpMethod)}
              className="font-mono text-xs"
              data-testid="api-method"
            >
              {METHODS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="api-url">{t('toolUi.api-tester.url')}</Label>
            <Input
              id="api-url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://httpbin.org/get"
              maxLength={MAX_URL_LENGTH}
              className="font-mono text-xs"
              autoComplete="off"
              spellCheck={false}
              data-testid="api-url"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="api-headers">{t('toolUi.api-tester.headers')}</Label>
          <Textarea
            id="api-headers"
            value={headers}
            onChange={(event) => setHeaders(event.target.value)}
            placeholder={'Accept: application/json\nX-Request-Id: demo-123'}
            maxLength={20_000}
            rows={3}
            className="min-h-[84px]"
            data-testid="api-headers"
          />
        </div>

        {hasBody ? (
          <div className="space-y-1.5">
            <Label htmlFor="api-body">{t('toolUi.api-tester.body')}</Label>
            <Textarea
              id="api-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder={'{\n  "hello": "world"\n}'}
              maxLength={MAX_TEXT_LENGTH}
              rows={5}
              className="min-h-[120px]"
              data-testid="api-body"
            />
          </div>
        ) : null}

        <p className="text-xs leading-5 text-muted-foreground">
          {t('toolUi.api-tester.hint')}
        </p>
      </ToolPanel>

      {error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p className="break-words">{error}</p>
          <p className="mt-1.5 border-t border-destructive/20 pt-1.5 text-xs leading-5">
            {t('toolUi.api-tester.corsHint')}
          </p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={copyValue}
            label={t('ui.copyResult')}
            data-testid="api-copy"
          />
        }
        contentClassName="space-y-4"
      >
        {loading ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-sm text-muted-foreground"
          >
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            {t('toolUi.api-tester.sending')}
          </div>
        ) : response ? (
          <div className="space-y-4" data-testid="api-result">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Badge
                variant={statusVariant(response.status)}
                className="font-mono text-xs tabular-nums"
                data-testid="api-status"
              >
                {response.status} {response.statusText}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {t('toolUi.api-tester.duration')}:{' '}
                <span className="font-mono text-foreground">{Math.round(response.durationMs)} ms</span>
              </span>
              <span className="text-xs text-muted-foreground">
                {t('toolUi.api-tester.size')}:{' '}
                <span className="font-mono text-foreground">{formatSize(response.sizeBytes)}</span>
              </span>
            </div>

            {response.truncated ? (
              <Alert variant="warning">
                <p>
                  {t('toolUi.api-tester.truncated', {
                    limit: MAX_RESPONSE_BYTES / (1024 * 1024),
                  })}
                </p>
              </Alert>
            ) : null}

            <details className="rounded-lg border border-border bg-background/40" open>
              <summary className="cursor-pointer select-none px-3 py-2 text-xs font-medium text-foreground">
                {t('toolUi.api-tester.responseHeaders')} ({response.headers.length})
              </summary>
              <pre className="max-h-60 overflow-auto whitespace-pre-wrap break-all border-t border-border px-3 py-2 font-mono text-xs leading-5 text-muted-foreground">
                {response.headers.map((header) => `${header.name}: ${header.value}`).join('\n')}
              </pre>
            </details>

            <section>
              <h3 className="mb-2 text-xs font-medium text-muted-foreground">
                {t('toolUi.api-tester.responseBody')}
              </h3>
              {response.body.length > 0 ? (
                <pre
                  className="max-h-[520px] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 font-mono text-xs leading-6 text-foreground"
                  data-testid="api-body-output"
                >
                  {response.body}
                </pre>
              ) : (
                <p className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
                  {t('toolUi.api-tester.emptyBody')}
                </p>
              )}
            </section>
          </div>
        ) : (
          <EmptyState
            icon={Send}
            title={t('ui.emptyTitle')}
            description={t('toolUi.api-tester.noResponse')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </form>
  );
}
