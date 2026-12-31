/** Phones run out of memory on very large canvases. */
const MAX_PIXELS = 16_000_000;

export type Format = 'jpg' | 'png' | 'webp';
export const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const;

export function toBlob(canvas: HTMLCanvasElement, format: Format, quality: number): Promise<Blob> {
  return new Promise((done, fail) =>
    canvas.toBlob(
      // Browsers that cannot write a format hand back a PNG instead.
      (blob) => (blob?.type === MIME[format] ? done(blob) : fail(new Error(`This browser cannot save ${format.toUpperCase()}.`))),
      MIME[format],
      quality,
    ),
  );
}

/** Redraws a picture upright, optionally smaller, in the chosen format. */
export async function redraw(file: File, format: Format, quality: number, maxSide: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(
    1,
    Math.sqrt(MAX_PIXELS / (bitmap.width * bitmap.height)),
    maxSide ? maxSide / Math.max(bitmap.width, bitmap.height) : 1,
  );
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d')!;
  if (format === 'jpg') {
    ctx.fillStyle = '#fff'; // JPG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  try {
    return await toBlob(canvas, format, quality);
  } finally {
    canvas.width = canvas.height = 0;
  }
}
