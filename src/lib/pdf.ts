import { PDFDocument } from '@cantoo/pdf-lib';
import { prepare } from './image';

export interface PageOptions {
  size: 'a4' | 'letter' | 'fit';
  orientation: 'auto' | 'portrait' | 'landscape';
  /** In points (72 per inch). */
  margin: number;
}

const SIZES = { a4: [595.28, 841.89], letter: [612, 792] } as const;

export async function imagesToPdf(
  images: { file: File; turns: number }[],
  { size, orientation, margin }: PageOptions,
  onProgress: (done: number) => void,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();

  for (const [i, { file, turns }] of images.entries()) {
    let image;
    try {
      const { type, bytes } = await prepare(file, turns);
      image = type === 'png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    } catch {
      throw new Error(`Could not read "${file.name}". Remove it and try again.`);
    }

    let pageW: number;
    let pageH: number;
    if (size === 'fit') {
      // Treat pixels as 96 per inch, and stay within the PDF page limit.
      const scale = Math.min(0.75, (14400 - margin * 2) / Math.max(image.width, image.height));
      pageW = image.width * scale + margin * 2;
      pageH = image.height * scale + margin * 2;
    } else {
      const [short, long] = SIZES[size];
      const landscape =
        orientation === 'landscape' || (orientation === 'auto' && image.width > image.height);
      [pageW, pageH] = landscape ? [long, short] : [short, long];
    }

    const scale = Math.min((pageW - margin * 2) / image.width, (pageH - margin * 2) / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    doc.addPage([pageW, pageH]).drawImage(image, {
      x: (pageW - width) / 2,
      y: (pageH - height) / 2,
      width,
      height,
    });

    onProgress(i + 1);
    await new Promise((r) => setTimeout(r)); // let the screen update
  }

  return doc.save();
}
