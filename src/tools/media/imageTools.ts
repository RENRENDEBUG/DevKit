import {
  MAX_IMAGE_BYTES,
  MAX_IMAGE_DIMENSION,
  MAX_IMAGE_TO_BASE64_BYTES,
} from '@/lib/limits';
import { ToolError } from '@/lib/toolError';

export const COMPRESSIBLE_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const BASE64_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
] as const;

export type ImageOutputType = 'image/jpeg' | 'image/png' | 'image/webp';
export type OutputFormatChoice = 'keep' | ImageOutputType;

export interface CompressedImage {
  blob: Blob;
  width: number;
  height: number;
}

function megabytes(bytes: number): number {
  return bytes / (1024 * 1024);
}

export function validateCompressibleImage(file: File): void {
  if (!(COMPRESSIBLE_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    throw new ToolError('errors.invalidImage');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new ToolError('errors.imageTooLarge', { limit: megabytes(MAX_IMAGE_BYTES) });
  }
}

export function validateBase64Image(file: File): void {
  if (!(BASE64_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    throw new ToolError('errors.unsupportedFileType');
  }
  if (file.size > MAX_IMAGE_TO_BASE64_BYTES) {
    throw new ToolError('errors.imageTooLarge', { limit: megabytes(MAX_IMAGE_TO_BASE64_BYTES) });
  }
}

export function resolveOutputType(fileType: string, choice: OutputFormatChoice): ImageOutputType {
  if (choice !== 'keep') return choice;
  if (fileType === 'image/png' || fileType === 'image/webp' || fileType === 'image/jpeg') {
    return fileType;
  }
  return 'image/png';
}

export function compressionPercent(originalBytes: number, newBytes: number): number {
  if (originalBytes <= 0) return 0;
  return Math.round((1 - newBytes / originalBytes) * 100);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Build a safe download name with the extension matching the output MIME type. */
export function compressedFileName(originalName: string, outputType: ImageOutputType): string {
  const base = originalName
    .replace(/\.[^.]+$/, '')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .trim();
  const extension = outputType === 'image/jpeg' ? 'jpg' : outputType === 'image/webp' ? 'webp' : 'png';
  return `${base || 'image'}-compressed.${extension}`;
}

export async function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new ToolError('errors.fileReadFailed'));
    };
    reader.onerror = () => reject(new ToolError('errors.fileReadFailed'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Compress/resize an image entirely in the browser with a canvas.
 * Canvas re-encoding means quality mainly applies to JPEG and WebP; PNG stays
 * lossless, while resizing can still reduce its size.
 */
export async function compressImage(
  file: File,
  options: { quality: number; maxWidth: number | null; outputType: ImageOutputType },
): Promise<CompressedImage> {
  validateCompressibleImage(file);

  if (typeof createImageBitmap !== 'function') {
    throw new ToolError('errors.imageProcessFailed');
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ToolError('errors.imageProcessFailed');
  }

  try {
    if (bitmap.width > MAX_IMAGE_DIMENSION || bitmap.height > MAX_IMAGE_DIMENSION) {
      throw new ToolError('errors.imageTooLargeDimensions', { limit: MAX_IMAGE_DIMENSION });
    }

    const scale =
      options.maxWidth && options.maxWidth > 0 ? Math.min(1, options.maxWidth / bitmap.width) : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new ToolError('errors.imageProcessFailed');

    if (options.outputType === 'image/jpeg') {
      // JPEG has no transparency: paint a white background instead of black.
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, width, height);

    const quality = Math.min(1, Math.max(0.05, options.quality));
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new ToolError('errors.imageProcessFailed'));
        },
        options.outputType,
        quality,
      );
    });

    return { blob, width, height };
  } catch (error) {
    if (error instanceof ToolError) throw error;
    throw new ToolError('errors.imageProcessFailed');
  } finally {
    bitmap.close();
  }
}
