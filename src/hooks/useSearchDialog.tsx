import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface SearchDialogContextValue {
  open: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
}

const SearchDialogContext = createContext<SearchDialogContextValue | null>(null);

export function SearchDialogProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const openSearch = useCallback(() => setOpen(true), []);
  const closeSearch = useCallback(() => setOpen(false), []);
  const toggleSearch = useCallback(() => setOpen((current) => !current), []);

  // Global shortcut: Ctrl+K on Windows/Linux and Cmd+K on macOS.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const value = useMemo<SearchDialogContextValue>(
    () => ({ open, openSearch, closeSearch, toggleSearch }),
    [open, openSearch, closeSearch, toggleSearch],
  );

  return <SearchDialogContext.Provider value={value}>{children}</SearchDialogContext.Provider>;
}

export function useSearchDialog(): SearchDialogContextValue {
  const context = useContext(SearchDialogContext);
  if (!context) {
    throw new Error('useSearchDialog must be used inside <SearchDialogProvider>');
  }
  return context;
}
