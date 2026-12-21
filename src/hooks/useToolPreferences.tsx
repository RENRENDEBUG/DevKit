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
  /** Epoch milliseconds for each recent tool, used for relative timestamps. */
  recentUsedAt: Record<string, number>;
}

interface ToolPreferencesContextValue extends PreferencesState {
  toggleFavorite: (toolId: string) => void;
  addRecent: (toolId: string) => void;
  clearRecent: () => void;
  clearFavorites: () => void;
  resetPreferences: () => void;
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

function normalizeRecentUsedAt(value: unknown, recentIds: string[]): Record<string, number> {
  const result: Record<string, number> = {};
  const source =
    typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
  for (const id of recentIds) {
    const timestamp = source[id];
    if (typeof timestamp === 'number' && Number.isFinite(timestamp)) {
      result[id] = timestamp;
    } else {
      // Migration path for preferences saved before timestamps were recorded.
      result[id] = Date.now();
    }
  }
  return result;
}

function parseStoredPreferences(raw: string | null): PreferencesState {
  if (!raw) return { favorites: [], recent: [], recentUsedAt: {} };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { favorites: [], recent: [], recentUsedAt: {} };
    }
    const record = parsed as Record<string, unknown>;
    const recent = normalizeIds(record.recent, MAX_RECENT);
    return {
      favorites: normalizeIds(record.favorites),
      recent,
      recentUsedAt: normalizeRecentUsedAt(record.recentUsedAt, recent),
    };
  } catch {
    return { favorites: [], recent: [], recentUsedAt: {} };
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
      const now = Date.now();
      const previous = current.recentUsedAt[toolId];
      // React StrictMode can mount a page's effect twice in development.
      if (current.recent[0] === toolId && typeof previous === 'number' && now - previous < 2_000) {
        return current;
      }

      const recent = [toolId, ...current.recent.filter((id) => id !== toolId)].slice(
        0,
        MAX_RECENT,
      );
      const recentUsedAt: Record<string, number> = {};
      for (const id of recent) {
        recentUsedAt[id] = id === toolId ? now : (current.recentUsedAt[id] ?? now);
      }
      return { ...current, recent, recentUsedAt };
    });
  }, []);

  const clearRecent = useCallback(() => {
    setState((current) =>
      current.recent.length === 0 && Object.keys(current.recentUsedAt).length === 0
        ? current
        : { ...current, recent: [], recentUsedAt: {} },
    );
  }, []);

  const clearFavorites = useCallback(() => {
    setState((current) =>
      current.favorites.length === 0 ? current : { ...current, favorites: [] },
    );
  }, []);

  const resetPreferences = useCallback(() => {
    setState((current) =>
      current.favorites.length === 0 &&
      current.recent.length === 0 &&
      Object.keys(current.recentUsedAt).length === 0
        ? current
        : { favorites: [], recent: [], recentUsedAt: {} },
    );
  }, []);

  const value = useMemo<ToolPreferencesContextValue>(
    () => ({
      ...state,
      toggleFavorite,
      addRecent,
      clearRecent,
      clearFavorites,
      resetPreferences,
      isFavorite: (toolId: string) => state.favorites.includes(toolId),
    }),
    [state, toggleFavorite, addRecent, clearRecent, clearFavorites, resetPreferences],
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
