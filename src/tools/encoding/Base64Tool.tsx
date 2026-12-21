import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { TextTransformLayout } from '@/components/tools/TextTransformLayout';
import { useTextTransform } from '@/hooks/useTextTransform';
import { useI18n } from '@/i18n';
import {
  decodeBase64,
  encodeBase64,
  type Base64Variant,
} from './encodingTools';

type Operation = 'encode' | 'decode';

export function Base64Tool() {
  const { t } = useI18n();
  const [operation, setOperation] = useState<Operation>('encode');
  const [variant, setVariant] = useState<Base64Variant>('standard');
  const { input, setInput, output, error, clear } = useTextTransform((value) =>
    operation === 'encode' ? encodeBase64(value, variant) : decodeBase64(value, variant),
  );

  return (
    <TextTransformLayout
      input={input}
      onInputChange={setInput}
      onClear={clear}
      output={output}
      error={error}
      inputTestId="base64-input"
      outputTestId="base64-output"
      clearTestId="base64-clear"
      copyTestId="base64-copy"
      inputPlaceholder={operation === 'encode' ? 'DevKit 开发者工具箱 🚀' : 'RGV2S2l0'}
      options={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="base64-operation">{t('ui.operation')}</Label>
            <Select
              id="base64-operation"
              value={operation}
              onChange={(event) => setOperation(event.target.value as Operation)}
              className="h-8 w-28 text-xs"
              data-testid="base64-operation"
            >
              <option value="encode">{t('ui.encode')}</option>
              <option value="decode">{t('ui.decode')}</option>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="base64-variant">{t('toolUi.base64.variant')}</Label>
            <Select
              id="base64-variant"
              value={variant}
              onChange={(event) => setVariant(event.target.value as Base64Variant)}
              className="h-8 w-44 text-xs"
              data-testid="base64-variant"
            >
              <option value="standard">{t('toolUi.base64.standard')}</option>
              <option value="base64url">{t('toolUi.base64.urlSafe')}</option>
            </Select>
          </div>
        </div>
      }
    />
  );
}
