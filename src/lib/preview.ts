// The "legacy" build of pdf.js also works on older phone browsers.
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { toBlob } from './redraw';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

GlobalWorkerOptions.workerSrc = workerUrl;

const assets = `${import.meta.env.BASE_URL}pdfjs/`;

/** Opens a PDF for drawing small page pictures. */
export async function openPreview(data: ArrayBuffer) {
  const task = getDocument({
    data,
    cMapUrl: `${assets}cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${assets}standard_fonts/`,
    wasmUrl: `${assets}wasm/`,
  });
  const pdf = await task.promise;

  return {
    pages: pdf.numPages,
    /** Draws one page at a given resolution, on white. */
    async picture(index: number, dpi: number, format: 'jpg' | 'png'): Promise<Blob> {
      const page = await pdf.getPage(index + 1);
      const base = page.getViewport({ scale: 1 });
      // PDF units are 1/72 inch. Very large pages are capped to save memory.
      const scale = Math.min(dpi / 72, Math.sqrt(16_000_000 / (base.width * base.height)));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      try {
        await page.render({ canvas, viewport, intent: 'print' }).promise;
        return await toBlob(canvas, format, 0.92);
      } finally {
        canvas.width = canvas.height = 0;
        page.cleanup();
      }
    },
    async thumbnail(index: number, size = 320): Promise<string> {
      const page = await pdf.getPage(index + 1);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: size / Math.max(base.width, base.height) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport }).promise;
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
      canvas.width = canvas.height = 0;
      page.cleanup();
      if (!blob) throw new Error('No preview');
      return URL.createObjectURL(blob);
    },
    close: () => task.destroy(),
  };
}
