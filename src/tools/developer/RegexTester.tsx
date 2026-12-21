import { useEffect, useMemo, useState } from 'react';
import { Loader2, Regex as RegexIcon, SearchX } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { MAX_REGEX_MATCHES, MAX_SMALL_TEXT_LENGTH } from '@/lib/limits';
import {
  MAX_PATTERN_LENGTH,
  type RegexRunResult,
  type RegexWorkerRequest,
  type RegexWorkerResponse,
} from './regexTools';

interface RunState {
  result: RegexRunResult | null;
  error: string | null;
  running: boolean;
}

const IDLE: RunState = { result: null, error: null, running: false };

export function RegexTester() {
  const { t } = useI18n();
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [testString, setTestString] = useState('');
  const [run, setRun] = useState<RunState>(IDLE);

  useEffect(() => {
    if (pattern.length === 0) {
      setRun(IDLE);
      return;
    }

    setRun((previous) => ({ ...previous, running: true, error: null }));

    let worker: Worker | null = null;
    let timeoutId: number | null = null;

    const debounceId = window.setTimeout(() => {
      try {
        worker = new Worker(new URL('./regex.worker.ts', import.meta.url), { type: 'module' });
      } catch {
        setRun({ result: null, error: t('errors.unexpected'), running: false });
        return;
      }

      timeoutId = window.setTimeout(() => {
        worker?.terminate();
        worker = null;
        // Catastrophic backtracking is stopped in the worker, never on the UI thread.
        setRun({ result: null, error: t('errors.regexTimeout'), running: false });
      }, 1_000);

      worker.onmessage = (event: MessageEvent<RegexWorkerResponse>) => {
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        worker?.terminate();
        worker = null;
        const data = event.data;
        if (data.ok) {
          setRun({ result: data.result, error: null, running: false });
        } else {
          setRun({ result: null, error: t(data.key, data.params), running: false });
        }
      };

      worker.onerror = () => {
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        worker?.terminate();
        worker = null;
        setRun({ result: null, error: t('errors.unexpected'), running: false });
      };

      const request: RegexWorkerRequest = { pattern, flags, input: testString };
      worker.postMessage(request);
    }, 180);

    return () => {
      window.clearTimeout(debounceId);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      worker?.terminate();
    };
  }, [flags, pattern, t, testString]);

  const result = run.result;

  const copyValue = useMemo(() => {
    if (!result) return '';
    const lines = result.matches.map((match, index) => {
      const details = [`${t('toolUi.regex-tester.matchResult', { index: index + 1 })}: ${match.match}`];
      details.push(`  ${t('toolUi.regex-tester.indexLabel', { index: match.index })}`);
      if (match.groups.length > 0) {
        details.push(
          `  ${t('toolUi.regex-tester.groups')}: ${match.groups
            .map((group) => JSON.stringify(group))
            .join(', ')}`,
        );
      }
      return details.join('\n');
    });
    return `${t('toolUi.regex-tester.matchCount', { count: result.matches.length })}\n\n${lines.join('\n\n')}`;
  }, [result, t]);

  const handleClear = () => {
    setPattern('');
    setFlags('g');
    setTestString('');
  };

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={handleClear}
            disabled={pattern.length === 0 && testString.length === 0 && flags === 'g'}
            data-testid="regex-clear"
          />
        }
        contentClassName="space-y-3"
      >
        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
          <div className="space-y-1.5">
            <Label htmlFor="regex-pattern">{t('toolUi.regex-tester.pattern')}</Label>
            <Input
              id="regex-pattern"
              value={pattern}
              onChange={(event) => setPattern(event.target.value)}
              placeholder="\\b\\w+@\\w+\\.\\w+\\b"
              aria-label={t('toolUi.regex-tester.pattern')}
              className="font-mono text-[13px]"
              maxLength={MAX_PATTERN_LENGTH}
              autoComplete="off"
              spellCheck={false}
              data-testid="regex-pattern"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="regex-flags">{t('toolUi.regex-tester.flags')}</Label>
            <Input
              id="regex-flags"
              value={flags}
              onChange={(event) => setFlags(event.target.value.trim())}
              placeholder="gi"
              aria-label={t('toolUi.regex-tester.flags')}
              className="font-mono text-[13px]"
              maxLength={10}
              autoComplete="off"
              spellCheck={false}
              data-testid="regex-flags"
            />
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">{t('toolUi.regex-tester.flagsHint')}</p>

        <div className="space-y-1.5">
          <Label htmlFor="regex-test-string">{t('toolUi.regex-tester.testString')}</Label>
          <Textarea
            id="regex-test-string"
            value={testString}
            onChange={(event) => setTestString(event.target.value)}
            placeholder="Contact ada@example.com or dev@test.com"
            aria-label={t('toolUi.regex-tester.testString')}
            maxLength={MAX_SMALL_TEXT_LENGTH}
            rows={7}
            className="min-h-[140px]"
            data-testid="regex-test-string"
          />
          <p className="text-right text-[11px] tabular-nums text-muted-foreground">
            {t('ui.charCount', { count: testString.length, max: MAX_SMALL_TEXT_LENGTH })}
          </p>
        </div>
      </ToolPanel>

      {run.error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p>{run.error}</p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('toolUi.regex-tester.matchesTitle')}
        actions={
          <CopyButton
            value={copyValue}
            label={t('ui.copyResult')}
            data-testid="regex-copy"
          />
        }
        contentClassName="space-y-3"
      >
        {run.running ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-sm text-muted-foreground"
          >
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            {t('ui.working')}
          </div>
        ) : pattern.length === 0 ? (
          <EmptyState
            icon={RegexIcon}
            title={t('ui.emptyTitle')}
            description={t('toolUi.regex-tester.enterPattern')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        ) : !result ? (
          <EmptyState
            icon={SearchX}
            title={t('ui.errorTitle')}
            description={t('ui.emptyDescription')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        ) : result.matches.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={t('toolUi.regex-tester.noMatches')}
            description={t('toolUi.regex-tester.noMatchesHint')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        ) : (
          <div className="space-y-3" data-testid="regex-matches">
            {result.truncated ? (
              <Alert variant="warning">
                <p>{t('errors.regexTooManyMatches', { limit: MAX_REGEX_MATCHES })}</p>
              </Alert>
            ) : null}
            <p className="text-xs text-muted-foreground">
              {t('toolUi.regex-tester.matchCount', { count: result.matches.length })}
            </p>
            <ul className="space-y-2">
              {result.matches.map((match, index) => {
                const groupEntries = [
                  ...match.groups.map((value, groupIndex) => ({
                    label: `$${groupIndex + 1}`,
                    value,
                  })),
                  ...Object.entries(match.namedGroups ?? {})
                    .filter((entry): entry is [string, string] => entry[1] !== undefined)
                    .map(([name, value]) => ({ label: name, value })),
                ];

                return (
                  <li
                    key={`${match.index}-${index}`}
                    className="rounded-lg border border-border bg-background/50 p-3"
                    data-testid="regex-match"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-foreground">
                        {t('toolUi.regex-tester.matchResult', { index: index + 1 })}
                      </span>
                      <span className="text-[11px] tabular-nums text-muted-foreground">
                        {t('toolUi.regex-tester.indexLabel', { index: match.index })}
                      </span>
                    </div>
                    <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-md border border-primary/20 bg-primary/5 p-2.5 font-mono text-xs leading-5 text-foreground">
                      {match.match.length > 0 ? match.match : t('toolUi.regex-tester.emptyGroup')}
                    </pre>
                    {groupEntries.length > 0 ? (
                      <div className="mt-2">
                        <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          {t('toolUi.regex-tester.groups')}
                        </p>
                        <dl className="flex flex-wrap gap-2">
                          {groupEntries.map((entry, groupIndex) => (
                            <div
                              key={`${entry.label}-${groupIndex}`}
                              className="flex max-w-full items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-xs"
                            >
                              <dt className="shrink-0 font-mono text-muted-foreground">{entry.label}</dt>
                              <dd className="min-w-0 break-all font-mono text-foreground">
                                {entry.value.length > 0 ? (
                                  entry.value
                                ) : (
                                  <span className="italic text-muted-foreground">
                                    {t('toolUi.regex-tester.emptyGroup')}
                                  </span>
                                )}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </ToolPanel>
    </div>
  );
}
