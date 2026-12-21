import Editor, { loader, type BeforeMount } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import { useTheme } from '@/hooks/useTheme';
import { useI18n } from '@/i18n';

interface MonacoEnvironment {
  getWorker: (moduleId: string, label: string) => Worker;
}

// Bundle Monaco and its workers locally; never load editor code from a CDN.
(self as unknown as { MonacoEnvironment: MonacoEnvironment }).MonacoEnvironment = {
  getWorker(_moduleId: string, label: string) {
    if (label === 'json') return new jsonWorker();
    return new editorWorker();
  },
};
loader.config({ monaco });

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  readOnly?: boolean;
  height?: string;
  ariaLabel?: string;
}

const defineDevKitTheme: BeforeMount = (monacoInstance) => {
  monacoInstance.editor.defineTheme('devkit-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#0e131a',
      'editor.foreground': '#e2e8f0',
      'editorLineNumber.foreground': '#4b586b',
      'editorLineNumber.activeForeground': '#9aa8bb',
      'editorGutter.background': '#0e131a',
      'editor.lineHighlightBackground': '#131b25',
      'editor.selectionBackground': '#1e3a5f',
      'editor.inactiveSelectionBackground': '#17283d',
      'editorIndentGuide.background1': '#1e2937',
      'editorIndentGuide.activeBackground1': '#344355',
      'editorCursor.foreground': '#58a6ff',
    },
  });
};

/**
 * Lazy-loaded Monaco editor wrapper. This module is imported only by pages
 * that need a full code editor, keeping the main bundle small.
 */
export default function CodeEditor({
  value,
  onChange,
  language = 'json',
  readOnly = false,
  height = '320px',
  ariaLabel,
}: CodeEditorProps) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-[#0e131a]" data-testid="code-editor">
      <Editor
        height={height}
        language={language}
        value={value}
        onChange={(nextValue) => onChange(nextValue ?? '')}
        theme={theme === 'dark' ? 'devkit-dark' : 'vs'}
        beforeMount={defineDevKitTheme}
        loading={
          <div
            role="status"
            className="flex h-full items-center justify-center text-xs text-muted-foreground"
          >
            {t('ui.working')}
          </div>
        }
        options={{
          readOnly,
          ariaLabel: ariaLabel ?? t('ui.input'),
          minimap: { enabled: false },
          fontSize: 13,
          lineHeight: 20,
          fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          fontLigatures: false,
          automaticLayout: true,
          wordWrap: 'on',
          tabSize: 2,
          insertSpaces: true,
          scrollBeyondLastLine: false,
          padding: { top: 12, bottom: 12 },
          lineNumbersMinChars: 3,
          renderLineHighlight: 'line',
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          fixedOverflowWidgets: true,
          scrollbar: {
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
            useShadows: false,
          },
        }}
      />
    </div>
  );
}
