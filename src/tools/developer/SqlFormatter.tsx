import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { TextTransformLayout } from '@/components/tools/TextTransformLayout';
import { useTextTransform } from '@/hooks/useTextTransform';
import { useI18n } from '@/i18n';
import {
  formatSqlQuery,
  type SqlCase,
  type SqlDialect,
  type SqlIndent,
} from './formatterTools';

const DIALECTS: { value: SqlDialect; label: string }[] = [
  { value: 'sql', label: 'SQL' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'sqlite', label: 'SQLite' },
  { value: 'tsql', label: 'T-SQL' },
];

export function SqlFormatter() {
  const { t } = useI18n();
  const [dialect, setDialect] = useState<SqlDialect>('sql');
  const [keywordCase, setKeywordCase] = useState<SqlCase>('upper');
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const indentValue: SqlIndent = indent === 'tab' ? 'tab' : indent === '4' ? 4 : 2;

  const { input, setInput, output, error, clear } = useTextTransform((value) =>
    formatSqlQuery(value, { dialect, keywordCase, indent: indentValue }),
  );

  return (
    <TextTransformLayout
      input={input}
      onInputChange={setInput}
      onClear={clear}
      output={output}
      error={error}
      inputTestId="sql-input"
      outputTestId="sql-output"
      clearTestId="sql-clear"
      copyTestId="sql-copy"
      inputPlaceholder="select u.id, u.name from users u where u.active = 1 order by u.name desc"
      options={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="sql-dialect">{t('toolUi.sql-formatter.dialect')}</Label>
            <Select
              id="sql-dialect"
              value={dialect}
              onChange={(event) => setDialect(event.target.value as SqlDialect)}
              className="h-8 w-32 text-xs"
              data-testid="sql-dialect"
            >
              {DIALECTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="sql-case">{t('toolUi.sql-formatter.keywordCase')}</Label>
            <Select
              id="sql-case"
              value={keywordCase}
              onChange={(event) => setKeywordCase(event.target.value as SqlCase)}
              className="h-8 w-32 text-xs"
              data-testid="sql-case"
            >
              <option value="upper">{t('toolUi.sql-formatter.uppercase')}</option>
              <option value="lower">{t('toolUi.sql-formatter.lowercase')}</option>
              <option value="preserve">{t('toolUi.sql-formatter.preserve')}</option>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="sql-indent">{t('ui.indent')}</Label>
            <Select
              id="sql-indent"
              value={indent}
              onChange={(event) => setIndent(event.target.value as '2' | '4' | 'tab')}
              className="h-8 w-32 text-xs"
              data-testid="sql-indent"
            >
              <option value="2">{t('ui.spaces2')}</option>
              <option value="4">{t('ui.spaces4')}</option>
              <option value="tab">{t('ui.tab')}</option>
            </Select>
          </div>
        </div>
      }
    />
  );
}
