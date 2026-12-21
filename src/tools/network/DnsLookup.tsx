import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, Radar } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { getErrorMessage } from '@/lib/toolError';
import { isAbortError } from './apiTools';
import {
  lookupDns,
  type DnsLookupResult,
  type DnsProvider,
  type DnsRecordType,
} from './networkTools';

const RECORD_TYPES: DnsRecordType[] = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SOA', 'CAA'];
const PROVIDERS: DnsProvider[] = ['cloudflare', 'google', 'alidns'];

export function DnsLookup() {
  const { t } = useI18n();
  const [domain, setDomain] = useState('');
  const [recordType, setRecordType] = useState<DnsRecordType>('A');
  const [provider, setProvider] = useState<DnsProvider>('cloudflare');
  const [result, setResult] = useState<DnsLookupResult | null>(null);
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

  const providerLabel = (value: DnsProvider) => {
    if (value === 'cloudflare') return t('toolUi.dns-lookup.cloudflare');
    if (value === 'google') return t('toolUi.dns-lookup.google');
    return t('toolUi.dns-lookup.alidns');
  };

  const handleClear = () => {
    requestId.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setDomain('');
    setRecordType('A');
    setProvider('cloudflare');
    setResult(null);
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
    setResult(null);
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 12_000);

    try {
      const data = await lookupDns(domain, recordType, provider, controller.signal);
      if (requestId.current !== currentRequest) return;
      setResult(data);
    } catch (lookupError) {
      if (requestId.current !== currentRequest) return;
      setResult(null);
      if (timedOut) setError(t('errors.dnsTimeout'));
      else if (isAbortError(lookupError)) return;
      else setError(getErrorMessage(lookupError, t));
    } finally {
      window.clearTimeout(timeoutId);
      if (requestId.current === currentRequest) {
        setLoading(false);
        abortRef.current = null;
      }
    }
  };

  const copyValue = result
    ? [
        `${result.domain} ${result.type} — ${providerLabel(result.provider)}`,
        t('toolUi.dns-lookup.status', { status: result.status }),
        ...result.answers.map(
          (answer) =>
            `${answer.type} ${answer.name} ${answer.data} (${t('toolUi.dns-lookup.ttl', { ttl: answer.ttl })})`,
        ),
      ].join('\n')
    : '';

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <>
            <ClearButton
              onClear={handleClear}
              disabled={
                domain.length === 0 &&
                !result &&
                !error &&
                !loading &&
                recordType === 'A' &&
                provider === 'cloudflare'
              }
              data-testid="dns-clear"
            />
            <Button
              type="submit"
              size="sm"
              disabled={loading || domain.trim().length === 0}
              data-testid="dns-lookup"
            >
              {loading ? (
                <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Radar aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              {loading ? t('toolUi.dns-lookup.lookingUp') : t('toolUi.dns-lookup.lookup')}
            </Button>
          </>
        }
        contentClassName="space-y-3"
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px_170px]">
          <div className="space-y-1.5">
            <Label htmlFor="dns-domain">{t('toolUi.dns-lookup.domain')}</Label>
            <Input
              id="dns-domain"
              value={domain}
              onChange={(event) => setDomain(event.target.value)}
              placeholder="example.com"
              maxLength={253}
              className="font-mono text-[13px]"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              data-testid="dns-domain"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dns-type">{t('toolUi.dns-lookup.recordType')}</Label>
            <Select
              id="dns-type"
              value={recordType}
              onChange={(event) => setRecordType(event.target.value as DnsRecordType)}
              className="font-mono text-xs"
              data-testid="dns-type"
            >
              {RECORD_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dns-provider">{t('toolUi.dns-lookup.provider')}</Label>
            <Select
              id="dns-provider"
              value={provider}
              onChange={(event) => setProvider(event.target.value as DnsProvider)}
              className="text-xs"
              data-testid="dns-provider"
            >
              {PROVIDERS.map((item) => (
                <option key={item} value={item}>
                  {providerLabel(item)}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </ToolPanel>

      {error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p>{error}</p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('toolUi.dns-lookup.answers')}
        actions={
          <CopyButton
            value={copyValue}
            label={t('ui.copyResult')}
            data-testid="dns-copy"
          />
        }
        contentClassName="space-y-3"
      >
        {loading ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-sm text-muted-foreground"
          >
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            {t('toolUi.dns-lookup.lookingUp')}
          </div>
        ) : result ? (
          <div className="space-y-3" data-testid="dns-output">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant={result.status === 0 ? 'success' : 'warning'} className="font-mono">
                {t('toolUi.dns-lookup.status', { status: result.status })}
              </Badge>
              <span>{t('toolUi.dns-lookup.answerCount', { count: result.answers.length })}</span>
            </div>
            {result.answers.length === 0 ? (
              <EmptyState
                icon={Radar}
                title={t('toolUi.dns-lookup.noRecords')}
                className="border-0 bg-background/30 px-4 py-8"
              />
            ) : (
              <ul className="space-y-2">
                {result.answers.map((answer, index) => (
                  <li
                    key={`${answer.name}-${answer.type}-${index}`}
                    className="rounded-lg border border-border bg-background/50 p-3"
                    data-testid="dns-answer"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="font-mono">
                        {answer.type}
                      </Badge>
                      <code className="min-w-0 break-all font-mono text-xs text-foreground">
                        {answer.name}
                      </code>
                      <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">
                        {t('toolUi.dns-lookup.ttl', { ttl: answer.ttl })}
                      </span>
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap break-all font-mono text-xs leading-5 text-foreground">
                      {answer.data}
                    </pre>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <EmptyState
            icon={Radar}
            title={error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('toolUi.dns-lookup.emptyHint')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </form>
  );
}
