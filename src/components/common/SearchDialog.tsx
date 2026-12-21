import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search, SearchX, X } from 'lucide-react';
import { useSearchDialog } from '@/hooks/useSearchDialog';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { searchTools } from '@/lib/search';
import { getCategoryName, getToolDescription, getToolName } from '@/lib/toolText';
import { getToolTone } from '@/tools/accents';
import { getCategoryById } from '@/tools/categories';
import { tools } from '@/tools/registry';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
      {children}
    </kbd>
  );
}

/**
 * Global command-palette style search. Opens with Ctrl+K / Cmd+K, supports
 * arrow-key navigation, Enter to open and Escape to close.
 */
export function SearchDialog() {
  const { open, closeSearch } = useSearchDialog();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () =>
      searchTools(tools, query, (tool) => ({
        name: getToolName(tool, t),
        description: getToolDescription(tool, t),
      })),
    [query, t],
  );

  // Reset the query and remember/restore focus whenever the dialog opens.
  useEffect(() => {
    if (!open) return;

    const previous =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery('');
    setActiveIndex(0);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 0);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      if (previous?.isConnected) previous.focus();
    };
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const active = document.getElementById(`search-result-${activeIndex}`);
    active?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const activeTool = results[activeIndex];

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeSearch();
      return;
    }

    if (event.key === 'Tab') {
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length > 0) setActiveIndex((index) => (index + 1) % results.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((index) => (index - 1 + results.length) % results.length);
      }
      return;
    }

    if (
      event.key === 'Enter' &&
      event.target instanceof HTMLInputElement &&
      activeTool
    ) {
      event.preventDefault();
      closeSearch();
      navigate(activeTool.path);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-start justify-center p-3 pt-[8vh] sm:p-6 sm:pt-[12vh]">
      <div
        className="absolute inset-0 animate-fade-in bg-slate-950/70 backdrop-blur-[2px]"
        aria-hidden="true"
        onClick={closeSearch}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-dialog-title"
        onKeyDown={handleKeyDown}
        className="relative flex max-h-[76vh] w-full max-w-2xl animate-slide-up flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
        data-testid="search-dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
          <div>
            <h2 id="search-dialog-title" className="text-sm font-semibold">
              {t('search.dialogTitle')}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t('search.dialogDescription')}
            </p>
          </div>
          <button
            type="button"
            onClick={closeSearch}
            aria-label={t('common.close')}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 border-b border-border px-4 sm:px-5">
          <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('search.placeholder')}
            aria-label={t('search.inputLabel')}
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-autocomplete="list"
            aria-activedescendant={activeTool ? `search-result-${activeIndex}` : undefined}
            autoComplete="off"
            spellCheck={false}
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/70 sm:text-sm"
            data-testid="search-input"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={t('common.clear')}
              className="grid h-7 w-7 shrink-0 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                <SearchX aria-hidden="true" className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-medium text-foreground">{t('search.noResults')}</p>
              <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                {t('search.noResultsHint')}
              </p>
            </div>
          ) : (
            <ul
              id="search-results"
              role="listbox"
              aria-label={t('search.dialogTitle')}
              className="space-y-0.5"
            >
              {results.map((tool, index) => {
                const category = getCategoryById(tool.category);
                const Icon = tool.icon;
                const tone = getToolTone(tool.id, tool.category);
                const active = index === activeIndex;
                return (
                  <li key={tool.id} role="presentation">
                    <button
                      type="button"
                      id={`search-result-${index}`}
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => {
                        closeSearch();
                        navigate(tool.path);
                      }}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        active ? 'bg-muted' : 'hover:bg-muted/60',
                      )}
                      data-testid="search-result"
                      data-tool-id={tool.id}
                    >
                      <span
                        className={cn(
                          'mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg shadow-md',
                          tone.tile,
                        )}
                      >
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-3">
                          <span className="truncate text-sm font-medium">{getToolName(tool, t)}</span>
                          {category ? (
                            <span className="hidden shrink-0 text-[11px] text-muted-foreground sm:inline">
                              {getCategoryName(category, t)}
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 line-clamp-1 text-xs leading-5 text-muted-foreground">
                          {getToolDescription(tool, t)}
                        </span>
                      </span>
                      {active ? (
                        <CornerDownLeft
                          aria-hidden="true"
                          className="mt-1 hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:block"
                        />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground sm:px-5">
          <span>{t('search.results', { count: results.length })}</span>
          <div className="hidden items-center gap-3 sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              {t('search.hintNavigate')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>↵</Kbd>
              {t('search.hintSelect')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>Esc</Kbd>
              {t('search.hintClose')}
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
