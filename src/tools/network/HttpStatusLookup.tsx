import { useMemo, useState } from 'react';
import { SearchX } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { searchHttpStatuses } from './networkTools';
import type { HttpStatusEntry } from './httpStatusData';

type StatusVariant = 'secondary' | 'success' | 'default' | 'warning' | 'destructive';

function statusVariant(code: number): StatusVariant {
  if (code >= 500) return 'destructive';
  if (code >= 400) return 'warning';
  if (code >= 300) return 'default';
  if (code >= 200) return 'success';
  return 'secondary';
}

export function HttpStatusLookup() {
  const { t, language } = useI18n();
  const [query, setQuery] = useState('');

  const results = useMemo(() => searchHttpStatuses(query, language), [language, query]);
  const descriptionFor = (entry: HttpStatusEntry) => entry.description[language];

  const copyValue = results
    .map((entry) => `${entry.code} ${entry.name} — ${descriptionFor(entry)}`)
    .join('\n');

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={() => setQuery('')}
            disabled={query.length === 0}
            data-testid="http-status-clear"
          />
        }
      >
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('toolUi.http-status.searchPlaceholder')}
          aria-label={t('ui.input')}
          maxLength={120}
          autoComplete="off"
          spellCheck={false}
          data-testid="http-status-search"
        />
      </ToolPanel>

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={copyValue}
            label={t('ui.copyResult')}
            data-testid="http-status-copy"
          />
        }
      >
        {results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={t('toolUi.http-status.noResults')}
            className="border-0 bg-background/30 px-4 py-8"
          />
        ) : (
          <ul
            className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background/40"
            data-testid="http-status-list"
          >
            {results.map((entry) => {
              const description = descriptionFor(entry);
              return (
                <li
                  key={entry.code}
                  className="flex items-start gap-3 px-3 py-2.5"
                  data-testid={`http-status-${entry.code}`}
                >
                  <Badge
                    variant={statusVariant(entry.code)}
                    className="mt-0.5 w-12 shrink-0 justify-center font-mono tabular-nums"
                  >
                    {entry.code}
                  </Badge>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-5 text-foreground">{entry.name}</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</p>
                  </div>
                  <CopyButton
                    value={`${entry.code} ${entry.name} — ${description}`}
                    variant="ghost"
                    size="icon-sm"
                    className="shrink-0"
                    data-testid={`http-status-copy-${entry.code}`}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </ToolPanel>
    </div>
  );
}
