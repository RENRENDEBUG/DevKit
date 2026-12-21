import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { TextTransformLayout } from '@/components/tools/TextTransformLayout';
import { useTextTransform } from '@/hooks/useTextTransform';
import { useI18n } from '@/i18n';
import { textToUnicodeEscapes, unicodeEscapesToText } from './encodingTools';

type Direction = 'toEscapes' | 'fromEscapes';

export function UnicodeConverter() {
  const { t } = useI18n();
  const [direction, setDirection] = useState<Direction>('toEscapes');
  const [nonAsciiOnly, setNonAsciiOnly] = useState(false);
  const { input, setInput, output, error, clear } = useTextTransform((value) =>
    direction === 'toEscapes'
      ? textToUnicodeEscapes(value, nonAsciiOnly)
      : unicodeEscapesToText(value),
  );

  return (
    <TextTransformLayout
      input={input}
      onInputChange={setInput}
      onClear={clear}
      output={output}
      error={error}
      inputTestId="unicode-input"
      outputTestId="unicode-output"
      clearTestId="unicode-clear"
      copyTestId="unicode-copy"
      inputPlaceholder={
        direction === 'toEscapes' ? 'Hello 开发者 🚀' : '\\u0048\\u0069\\u4F60\\u597D'
      }
      options={
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Label htmlFor="unicode-direction">{t('ui.operation')}</Label>
            <Select
              id="unicode-direction"
              value={direction}
              onChange={(event) => setDirection(event.target.value as Direction)}
              className="h-8 w-56 text-xs"
              data-testid="unicode-direction"
            >
              <option value="toEscapes">{t('toolUi.unicode-converter.toEscapes')}</option>
              <option value="fromEscapes">{t('toolUi.unicode-converter.fromEscapes')}</option>
            </Select>
          </div>
          {direction === 'toEscapes' ? (
            <label
              htmlFor="unicode-non-ascii"
              className="flex w-fit cursor-pointer items-center gap-2 text-xs text-muted-foreground"
            >
              <input
                id="unicode-non-ascii"
                type="checkbox"
                checked={nonAsciiOnly}
                onChange={(event) => setNonAsciiOnly(event.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
                data-testid="unicode-non-ascii"
              />
              {t('toolUi.unicode-converter.nonAsciiOnly')}
            </label>
          ) : null}
        </div>
      }
    />
  );
}
