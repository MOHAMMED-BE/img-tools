import Compressor from 'compressorjs';

export type OutputMime = 'image/jpeg' | 'image/png' | 'image/webp';

export const OUTPUT_FORMATS: { label: string; value: OutputMime }[] = [
  { label: 'JPEG', value: 'image/jpeg' },
  { label: 'WebP', value: 'image/webp' },
  { label: 'PNG', value: 'image/png' },
];

export function compressFile(
  file: File,
  quality: number,
  mimeType: OutputMime
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    new Compressor(file, {
      quality,
      mimeType,
      success: resolve,
      error: reject,
    });
  });
}

export function toCompressedFilename(originalName: string, mimeType: OutputMime): string {
  const ext = mimeType === 'image/jpeg' ? 'jpg' : mimeType.split('/')[1];
  const dotIndex = originalName.lastIndexOf('.');
  const base = dotIndex !== -1 ? originalName.slice(0, dotIndex) : originalName;
  return `${base}.${ext}`;
}

export function savingsPct(original: number, compressed: number): string {
  if (original === 0) return '0%';
  const pct = ((original - compressed) / original) * 100;
  return `${pct >= 0 ? '-' : '+'}${Math.abs(pct).toFixed(1)}%`;
}
