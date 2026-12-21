import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { TextTransformLayout } from '@/components/tools/TextTransformLayout';
import { useTextTransform } from '@/hooks/useTextTransform';
import { useI18n } from '@/i18n';
import { jsonToYaml, yamlToJson } from './jsonTools';

type Direction = 'yamlToJson' | 'jsonToYaml';

export function YamlConverter() {
  const { t } = useI18n();
  const [direction, setDirection] = useState<Direction>('yamlToJson');
  const { input, setInput, output, error, clear } = useTextTransform((value) =>
    direction === 'yamlToJson' ? yamlToJson(value) : jsonToYaml(value),
  );

  return (
    <TextTransformLayout
      input={input}
      onInputChange={setInput}
      onClear={clear}
      output={output}
      error={error}
      inputTestId="yaml-input"
      outputTestId="yaml-output"
      clearTestId="yaml-clear"
      copyTestId="yaml-copy"
      inputPlaceholder={
        direction === 'yamlToJson'
          ? 'name: DevKit\ntools:\n  - JSON\n  - YAML'
          : '{ "name": "DevKit", "tools": ["JSON", "YAML"] }'
      }
      options={
        <div className="flex flex-wrap items-center gap-2">
          <Label htmlFor="yaml-direction">{t('ui.operation')}</Label>
          <Select
            id="yaml-direction"
            value={direction}
            onChange={(event) => setDirection(event.target.value as Direction)}
            className="h-8 w-56 text-xs"
            data-testid="yaml-direction"
          >
            <option value="yamlToJson">{t('toolUi.yaml-converter.yamlToJson')}</option>
            <option value="jsonToYaml">{t('toolUi.yaml-converter.jsonToYaml')}</option>
          </Select>
        </div>
      }
    />
  );
}
