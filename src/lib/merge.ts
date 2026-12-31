import { PDFDocument } from '@cantoo/pdf-lib';

export interface Source {
  doc: PDFDocument;
  pages: number;
}

/** Opens a PDF, with a readable message if it cannot be used. */
export async function openPdf(file: File): Promise<Source> {
  try {
    const doc = await PDFDocument.load(await file.arrayBuffer());
    const pages = doc.getPageCount();
    if (pages === 0) throw new Error('empty');
    return { doc, pages };
  } catch (error) {
    const locked = error instanceof Error && /encrypted/i.test(error.message);
    throw new Error(
      locked
        ? `"${file.name}" is password-protected or restricted, so it was not added.`
        : `"${file.name}" is not a PDF that can be read.`,
    );
  }
}

/** Copies every page of every source, in order, into one new PDF. */
export async function mergePdfs(
  sources: Source[],
  onProgress: (done: number) => void,
): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const [i, { doc }] of sources.entries()) {
    for (const page of await out.copyPages(doc, doc.getPageIndices())) out.addPage(page);
    onProgress(i + 1);
    await new Promise((r) => setTimeout(r)); // let the screen update
  }
  return out.save();
}
