import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { readStorage, writeStorage } from '@/lib/storage';
import { isKnownToolId } from '@/tools/registry';

const STORAGE_KEY = 'devkit-preferences';
const MAX_RECENT = 8;

interface PreferencesState {
  favorites: string[];
  recent: string[];
}

interface ToolPreferencesContextValue extends PreferencesState {
  toggleFavorite: (toolId: string) => void;
  addRecent: (toolId: string) => void;
  clearRecent: () => void;
  isFavorite: (toolId: string) => boolean;
}

const ToolPreferencesContext = createContext<ToolPreferencesContextValue | null>(null);

function normalizeIds(value: unknown, limit?: number): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && isKnownToolId(item) && !result.includes(item)) {
      result.push(item);
    }
  }
  return typeof limit === 'number' ? result.slice(0, limit) : result;
}

function parseStoredPreferences(raw: string | null): PreferencesState {
  if (!raw) return { favorites: [], recent: [] };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { favorites: [], recent: [] };
    }
    const record = parsed as Record<string, unknown>;
    return {
      favorites: normalizeIds(record.favorites),
      recent: normalizeIds(record.recent, MAX_RECENT),
    };
  } catch {
    return { favorites: [], recent: [] };
  }
}

function getInitialPreferences(): PreferencesState {
  return parseStoredPreferences(readStorage(STORAGE_KEY));
}

export function ToolPreferencesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PreferencesState>(getInitialPreferences);

  useEffect(() => {
    writeStorage(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const toggleFavorite = useCallback((toolId: string) => {
    if (!isKnownToolId(toolId)) return;
    setState((current) => {
      const exists = current.favorites.includes(toolId);
      return {
        ...current,
        favorites: exists
          ? current.favorites.filter((id) => id !== toolId)
          : [toolId, ...current.favorites],
      };
    });
  }, []);

  const addRecent = useCallback((toolId: string) => {
    if (!isKnownToolId(toolId)) return;
    setState((current) => {
      if (current.recent[0] === toolId) return current;
      return {
        ...current,
        recent: [toolId, ...current.recent.filter((id) => id !== toolId)].slice(0, MAX_RECENT),
      };
    });
  }, []);

  const clearRecent = useCallback(() => {
    setState((current) => (current.recent.length === 0 ? current : { ...current, recent: [] }));
  }, []);

  const value = useMemo<ToolPreferencesContextValue>(
    () => ({
      ...state,
      toggleFavorite,
      addRecent,
      clearRecent,
      isFavorite: (toolId: string) => state.favorites.includes(toolId),
    }),
    [state, toggleFavorite, addRecent, clearRecent],
  );

  return (
    <ToolPreferencesContext.Provider value={value}>{children}</ToolPreferencesContext.Provider>
  );
}

export function useToolPreferences(): ToolPreferencesContextValue {
  const context = useContext(ToolPreferencesContext);
  if (!context) {
    throw new Error('useToolPreferences must be used inside <ToolPreferencesProvider>');
  }
  return context;
}
