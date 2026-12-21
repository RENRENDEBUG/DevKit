import { Alert } from '@/components/ui/alert';
import { TextTransformLayout } from '@/components/tools/TextTransformLayout';
import { useTextTransform } from '@/hooks/useTextTransform';
import { useI18n } from '@/i18n';
import { minifyJson } from './jsonTools';

export function JsonMinifier() {
  const { t } = useI18n();
  const { input, setInput, output, error, clear } = useTextTransform((value) => minifyJson(value));

  const saved = input.length > 0 && output ? Math.max(0, input.length - output.length) : 0;
  const percent = input.length > 0 ? Math.round((saved / input.length) * 100) : 0;

  return (
    <TextTransformLayout
      input={input}
      onInputChange={setInput}
      onClear={clear}
      output={output}
      error={error}
      inputTestId="json-minifier-input"
      outputTestId="json-minifier-output"
      clearTestId="json-minifier-clear"
      copyTestId="json-minifier-copy"
      inputPlaceholder={'{\n  "name": "DevKit",\n  "tools": 30\n}'}
    >
      {output ? (
        <Alert variant="success" data-testid="json-minifier-stats">
          <p>{t('toolUi.json-minifier.saved', { saved, percent })}</p>
        </Alert>
      ) : null}
    </TextTransformLayout>
  );
}
