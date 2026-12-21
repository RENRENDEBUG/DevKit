import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { TextTransformLayout } from '@/components/tools/TextTransformLayout';
import { useTextTransform } from '@/hooks/useTextTransform';
import { useI18n } from '@/i18n';
import { decodeUrl, encodeUrl, type UrlScope } from './encodingTools';

type Operation = 'encode' | 'decode';

export function UrlEncoder() {
  const { t } = useI18n();
  const [operation, setOperation] = useState<Operation>('encode');
  const [scope, setScope] = useState<UrlScope>('component');
  const { input, setInput, output, error, clear } = useTextTransform((value) =>
    operation === 'encode' ? encodeUrl(value, scope) : decodeUrl(value, scope),
  );

  return (
    <TextTransformLayout
      input={input}
      onInputChange={setInput}
      onClear={clear}
      output={output}
      error={error}
      inputTestId="url-encoder-input"
      outputTestId="url-encoder-output"
      clearTestId="url-encoder-clear"
      copyTestId="url-encoder-copy"
      inputPlaceholder={
        operation === 'encode'
          ? 'https://example.com/search?q=hello world&lang=中文'
          : 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world'
      }
      options={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="url-operation">{t('ui.operation')}</Label>
            <Select
              id="url-operation"
              value={operation}
              onChange={(event) => setOperation(event.target.value as Operation)}
              className="h-8 w-28 text-xs"
              data-testid="url-operation"
            >
              <option value="encode">{t('ui.encode')}</option>
              <option value="decode">{t('ui.decode')}</option>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="url-scope">{t('toolUi.url-encoder.scope')}</Label>
            <Select
              id="url-scope"
              value={scope}
              onChange={(event) => setScope(event.target.value as UrlScope)}
              className="h-8 w-60 text-xs"
              data-testid="url-scope"
            >
              <option value="component">{t('toolUi.url-encoder.component')}</option>
              <option value="uri">{t('toolUi.url-encoder.fullUri')}</option>
            </Select>
          </div>
        </div>
      }
    />
  );
}
