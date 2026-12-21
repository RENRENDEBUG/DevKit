import type { ReactNode } from 'react';
import { SearchDialogProvider } from '@/hooks/useSearchDialog';
import { ThemeProvider } from '@/hooks/useTheme';
import { ToolPreferencesProvider } from '@/hooks/useToolPreferences';
import { I18nProvider } from '@/i18n';

/** All global client-side providers, in dependency order. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <ThemeProvider>
        <ToolPreferencesProvider>
          <SearchDialogProvider>{children}</SearchDialogProvider>
        </ToolPreferencesProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}
