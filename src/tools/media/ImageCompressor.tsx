import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Download, ImageDown, Loader2 } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { ClearButton } from '@/components/tools/ClearButton';
import { CopyButton } from '@/components/tools/CopyButton';
import { ToolPanel } from '@/components/tools/ToolPanel';
import { useI18n } from '@/i18n';
import { MAX_IMAGE_BYTES } from '@/lib/limits';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/lib/toolError';
import {
  compressedFileName,
  compressionPercent,
  compressImage,
  formatFileSize,
  readBlobAsDataUrl,
  resolveOutputType,
  validateCompressibleImage,
  type OutputFormatChoice,
} from './imageTools';

interface CompressionResult {
  blob: Blob;
  dataUrl: string;
  previewUrl: string;
  width: number;
  height: number;
  fileName: string;
  originalSize: number;
}

const MAX_WIDTH_OPTIONS = ['2560', '1920', '1280', '800', '512'] as const;
const LIMIT_MB = MAX_IMAGE_BYTES / (1024 * 1024);

export function ImageCompressor() {
  const { t } = useI18n();
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.8);
  const [maxWidth, setMaxWidth] = useState<'original' | (typeof MAX_WIDTH_OPTIONS)[number]>('original');
  const [formatChoice, setFormatChoice] = useState<OutputFormatChoice>('keep');
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const runId = useRef(0);

  useEffect(
    () => () => {
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    },
    [result],
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0] ?? null;
    setResult(null);
    setError(null);

    if (!next) {
      setFile(null);
      return;
    }

    try {
      validateCompressibleImage(next);
      setFile(next);
    } catch (validationError) {
      setFile(null);
      setError(getErrorMessage(validationError, t));
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCompress = async () => {
    if (!file || compressing) return;
    const currentRun = runId.current + 1;
    runId.current = currentRun;
    setCompressing(true);
    setError(null);
    try {
      const outputType = resolveOutputType(file.type, formatChoice);
      const compressed = await compressImage(file, {
        quality,
        maxWidth: maxWidth === 'original' ? null : Number(maxWidth),
        outputType,
      });
      const dataUrl = await readBlobAsDataUrl(compressed.blob);
      if (runId.current !== currentRun) return;
      setResult({
        blob: compressed.blob,
        dataUrl,
        previewUrl: URL.createObjectURL(compressed.blob),
        width: compressed.width,
        height: compressed.height,
        fileName: compressedFileName(file.name, outputType),
        originalSize: file.size,
      });
    } catch (compressionError) {
      if (runId.current !== currentRun) return;
      setResult(null);
      setError(getErrorMessage(compressionError, t));
    } finally {
      if (runId.current === currentRun) setCompressing(false);
    }
  };

  const handleClear = () => {
    runId.current += 1;
    setFile(null);
    setResult(null);
    setError(null);
    setQuality(0.8);
    setMaxWidth('original');
    setFormatChoice('keep');
    setCompressing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const percent = result ? compressionPercent(result.originalSize, result.blob.size) : 0;
  const summaryValues = result
    ? {
        percent: Math.abs(percent),
        before: formatFileSize(result.originalSize),
        after: formatFileSize(result.blob.size),
      }
    : null;

  return (
    <div className="space-y-4">
      <ToolPanel
        title={t('ui.input')}
        actions={
          <>
            <ClearButton
              onClear={handleClear}
              disabled={!file && !result && !error && !compressing}
              data-testid="image-compressor-clear"
            />
            <Button
              size="sm"
              onClick={() => void handleCompress()}
              disabled={!file || compressing}
              data-testid="image-compressor-run"
            >
              {compressing ? (
                <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImageDown aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              {compressing
                ? t('toolUi.image-compressor.compressing')
                : t('toolUi.image-compressor.compress')}
            </Button>
          </>
        }
        contentClassName="space-y-4"
      >
        <div className="space-y-1.5">
          <Label htmlFor="image-compressor-file">{t('toolUi.image-compressor.file')}</Label>
          <input
            ref={fileInputRef}
            id="image-compressor-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={compressing}
            onChange={handleFileChange}
            className="block w-full cursor-pointer rounded-lg border border-input bg-background text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-border file:bg-muted file:px-3 file:py-2.5 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            data-testid="image-compressor-file"
          />
          <p className="text-xs leading-5 text-muted-foreground">
            {file
              ? `${file.name} · ${formatFileSize(file.size)}`
              : t('toolUi.image-compressor.emptyHint', { limit: LIMIT_MB })}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="image-compressor-quality">{t('toolUi.image-compressor.quality')}</Label>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {Math.round(quality * 100)}%
              </span>
            </div>
            <input
              id="image-compressor-quality"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={quality}
              onChange={(event) => setQuality(Number(event.target.value))}
              className="h-2 w-full cursor-pointer accent-primary"
              data-testid="image-compressor-quality"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="image-compressor-max-width">{t('toolUi.image-compressor.maxWidth')}</Label>
            <Select
              id="image-compressor-max-width"
              value={maxWidth}
              onChange={(event) =>
                setMaxWidth(event.target.value as 'original' | (typeof MAX_WIDTH_OPTIONS)[number])
              }
              className="text-xs"
              data-testid="image-compressor-max-width"
            >
              <option value="original">{t('toolUi.image-compressor.originalWidth')}</option>
              {MAX_WIDTH_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value} px
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="image-compressor-format">{t('toolUi.image-compressor.outputFormat')}</Label>
            <Select
              id="image-compressor-format"
              value={formatChoice}
              onChange={(event) => setFormatChoice(event.target.value as OutputFormatChoice)}
              className="text-xs"
              data-testid="image-compressor-format"
            >
              <option value="keep">{t('toolUi.image-compressor.keepFormat')}</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP</option>
              <option value="image/png">PNG</option>
            </Select>
          </div>
        </div>
      </ToolPanel>

      {error ? (
        <Alert variant="error" title={t('ui.errorTitle')} data-testid="tool-error">
          <p>{error}</p>
        </Alert>
      ) : null}

      <ToolPanel
        title={t('toolUi.image-compressor.result')}
        actions={
          <>
            <CopyButton
              value={result?.dataUrl ?? ''}
              label={t('toolUi.image-compressor.copyDataUrl')}
              data-testid="image-compressor-copy"
            />
            {result ? (
              <a
                href={result.previewUrl}
                download={result.fileName}
                className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                data-testid="image-compressor-download"
              >
                <Download aria-hidden="true" className="h-3.5 w-3.5" />
                {t('toolUi.image-compressor.download')}
              </a>
            ) : null}
          </>
        }
        contentClassName="space-y-4"
      >
        {compressing ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-sm text-muted-foreground"
          >
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            {t('toolUi.image-compressor.compressing')}
          </div>
        ) : result ? (
          <div className="space-y-4" data-testid="image-compressor-output">
            <img
              src={result.previewUrl}
              alt=""
              className="max-h-80 w-auto max-w-full rounded-lg border border-border bg-muted/20 object-contain"
              data-testid="image-compressor-preview"
            />

            {summaryValues ? (
              <Alert variant={percent >= 0 ? 'success' : 'warning'} data-testid="image-compressor-summary">
                <p>
                  {percent >= 0
                    ? t('toolUi.image-compressor.saved', summaryValues)
                    : t('toolUi.image-compressor.increased', summaryValues)}
                </p>
              </Alert>
            ) : null}

            <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
              <div className="bg-card px-3 py-2.5">
                <dt className="text-[11px] text-muted-foreground">
                  {t('toolUi.image-compressor.original')}
                </dt>
                <dd className="mt-0.5 font-mono text-xs text-foreground">
                  {formatFileSize(result.originalSize)}
                </dd>
              </div>
              <div className="bg-card px-3 py-2.5">
                <dt className="text-[11px] text-muted-foreground">
                  {t('toolUi.image-compressor.compressed')}
                </dt>
                <dd className="mt-0.5 font-mono text-xs text-foreground">
                  {formatFileSize(result.blob.size)}
                </dd>
              </div>
              <div className="bg-card px-3 py-2.5">
                <dt className="text-[11px] text-muted-foreground">
                  {t('toolUi.image-compressor.result')}
                </dt>
                <dd className="mt-0.5 font-mono text-xs text-foreground">
                  {t('toolUi.image-compressor.dimensions', {
                    width: result.width,
                    height: result.height,
                  })}
                </dd>
              </div>
            </dl>
            <p className="break-all font-mono text-[11px] text-muted-foreground">{result.fileName}</p>
          </div>
        ) : (
          <EmptyState
            icon={ImageDown}
            title={error ? t('ui.errorTitle') : t('ui.emptyTitle')}
            description={t('toolUi.image-compressor.emptyHint', { limit: LIMIT_MB })}
            className="border-0 bg-background/30 px-4 py-8"
          />
        )}
      </ToolPanel>
    </div>
  );
}
