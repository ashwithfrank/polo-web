import { degrees, PDFDocument } from '@cantoo/pdf-lib';

export interface PageChoice {
  /** Page number in the original file, starting at 0. */
  index: number;
  /** Extra quarter turns clockwise, 0 to 3. */
  turns: number;
}

/** Builds a new PDF from the chosen pages, in the given order. */
export async function buildPdf(source: PDFDocument, choices: PageChoice[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  const pages = await out.copyPages(source, choices.map((c) => c.index));
  pages.forEach((page, i) => {
    const angle = page.getRotation().angle + choices[i].turns * 90;
    page.setRotation(degrees(((angle % 360) + 360) % 360));
    out.addPage(page);
  });
  return out.save();
}
