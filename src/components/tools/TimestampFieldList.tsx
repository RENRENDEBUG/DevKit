import { useI18n } from '@/i18n';
import type { TimestampFields } from '@/tools/time/timeTools';
import { CopyButton } from './CopyButton';

/** Shared definition list for timestamp values used by both time tools. */
export function TimestampFieldList({ fields }: { fields: TimestampFields }) {
  const { t } = useI18n();
  const rows = [
    {
      key: 'seconds',
      label: t('toolUi.timestamp-converter.unixSeconds'),
      value: String(fields.unixSeconds),
    },
    {
      key: 'milliseconds',
      label: t('toolUi.timestamp-converter.unixMilliseconds'),
      value: String(fields.unixMilliseconds),
    },
    { key: 'iso', label: t('toolUi.timestamp-converter.iso'), value: fields.iso },
    { key: 'utc', label: t('toolUi.timestamp-converter.utc'), value: fields.utc },
    { key: 'local', label: t('toolUi.timestamp-converter.local'), value: fields.local },
  ];

  return (
    <dl
      className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background/40"
      data-testid="timestamp-fields"
    >
      {rows.map((row) => (
        <div
          key={row.key}
          className="grid gap-1 px-3 py-2.5 sm:grid-cols-[minmax(0,210px)_minmax(0,1fr)_auto] sm:items-center sm:gap-3"
        >
          <dt className="text-xs font-medium text-muted-foreground">{row.label}</dt>
          <dd
            className="break-all font-mono text-xs leading-5 text-foreground"
            data-testid={`timestamp-field-${row.key}`}
          >
            {row.value}
          </dd>
          <CopyButton
            value={row.value}
            variant="ghost"
            size="icon-sm"
            className="justify-self-start"
            data-testid={`timestamp-copy-${row.key}`}
          />
        </div>
      ))}
    </dl>
  );
}
