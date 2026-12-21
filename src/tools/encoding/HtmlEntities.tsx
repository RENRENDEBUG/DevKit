import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { TextTransformLayout } from '@/components/tools/TextTransformLayout';
import { useTextTransform } from '@/hooks/useTextTransform';
import { useI18n } from '@/i18n';
import { decodeHtmlEntities, encodeHtmlEntities } from './encodingTools';

type Operation = 'encode' | 'decode';

export function HtmlEntities() {
  const { t } = useI18n();
  const [operation, setOperation] = useState<Operation>('encode');
  const { input, setInput, output, error, clear } = useTextTransform((value) =>
    operation === 'encode' ? encodeHtmlEntities(value) : decodeHtmlEntities(value),
  );

  return (
    <TextTransformLayout
      input={input}
      onInputChange={setInput}
      onClear={clear}
      output={output}
      error={error}
      inputTestId="html-entities-input"
      outputTestId="html-entities-output"
      clearTestId="html-entities-clear"
      copyTestId="html-entities-copy"
      inputPlaceholder={
        operation === 'encode'
          ? '<p class="note">Hello & welcome</p>'
          : '&lt;p class=&quot;note&quot;&gt;Hello &amp; welcome&lt;/p&gt;'
      }
      options={
        <div className="flex flex-wrap items-center gap-2">
          <Label htmlFor="html-entities-operation">{t('ui.operation')}</Label>
          <Select
            id="html-entities-operation"
            value={operation}
            onChange={(event) => setOperation(event.target.value as Operation)}
            className="h-8 w-28 text-xs"
            data-testid="html-entities-operation"
          >
            <option value="encode">{t('ui.encode')}</option>
            <option value="decode">{t('ui.decode')}</option>
          </Select>
        </div>
      }
    />
  );
}
