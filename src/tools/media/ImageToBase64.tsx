import { useRef, useState, type ChangeEvent } from 'react';
import { ImageUp, Loader2 } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { MAX_IMAGE_TO_BASE64_BYTES } from '@/lib/limits';
import { getErrorMessage } from '@/lib/toolError';
import { formatFileSize, readBlobAsDataUrl, validateBase64Image } from './imageTools';

const LIMIT_MB = MAX_IMAGE_TO_BASE64_BYTES / (1024 * 1024);

export function ImageToBase64() {
  const { t } = useI18n();
  const [file, setFile] = useState<File | null>(null);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const readId = useRef(0);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0] ?? null;
    const currentRead = readId.current + 1;
    readId.current = currentRead;

    setDataUrl(null);
    setError(null);
    setReading(false);

    if (!next) {
      setFile(null);
      return;
    }

    try {
      validateBase64Image(next);
    } catch (validationError) {
      setFile(null);
      setError(getErrorMessage(validationError, t));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setFile(next);
    setReading(true);
    try {
      const url = await readBlobAsDataUrl(next);
      if (readId.current !== currentRead) return;
      setDataUrl(url);
    } catch (readError) {
      if (readId.current !== currentRead) return;
      setFile(null);
      setDataUrl(null);
      setError(getErrorMessage(readError, t));
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      if (readId.current === currentRead) setReading(false);
    }
  };

  const handleClear = () => {
    readId.current += 1;
    setFile(null);
    setDataUrl(null);
    setError(null);
    setReading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <ClearButton
            onClear={handleClear}
            disabled={!file && !dataUrl && !error && !reading}
            data-testid="image-base64-clear"
          />
        }
        contentClassName="space-y-3"
      >
        <div className="space-y-1.5">
          <Label htmlFor="image-base64-file">{t('toolUi.image-to-base64.file')}</Label>
          <input
            ref={fileInputRef}
            id="image-base64-file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            onChange={(event) => void handleFileChange(event)}
            className="block w-full cursor-pointer rounded-lg border border-input bg-background text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-border file:bg-muted file:px-3 file:py-2.5 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            data-testid="image-base64-file"
          />
          <p className="text-xs leading-5 text-muted-foreground">
            {file
              ? `${file.name} · ${file.type} · ${formatFileSize(file.size)}`
              : t('toolUi.image-to-base64.emptyHint', { limit: LIMIT_MB })}
          </p>
          <p className="text-xs leading-5 text-muted-foreground">
            {t('toolUi.image-to-base64.hint')}
          </p>
        </div>
      </ToolPanel>

      {error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p>{error}</p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('ui.output')}
        actions={
          <CopyButton
            value={dataUrl ?? ''}
            label={t('toolUi.image-to-base64.copyDataUrl')}
            data-testid="image-base64-copy"
          />
        }
        contentClassName="space-y-4"
      >
        {reading ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-sm text-muted-foreground"
          >
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            {t('ui.working')}
          </div>
        ) : dataUrl && file ? (
          <div className="space-y-4" data-testid="image-base64-result">
            <div>
              <h3 className="mb-2 text-xs font-medium text-muted-foreground">
                {t('toolUi.image-to-base64.preview')}
              </h3>
              <img
                src={dataUrl}
                alt={t('toolUi.image-to-base64.previewAlt', { name: file.name })}
                className="max-h-64 w-auto max-w-full rounded-lg border border-border bg-muted/20 object-contain"
                data-testid="image-base64-preview"
              />
            </div>
            <Textarea
              readOnly
              value={dataUrl}
              rows={8}
              aria-label={t('ui.output')}
              className="break-all text-xs"
              data-testid="image-base64-output"
            />
          </div>
        ) : (
          <EmptyState
            icon={ImageUp}
            title={t('ui.emptyTitle')}
            description={t('toolUi.image-to-base64.emptyHint', { limit: LIMIT_MB })}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
