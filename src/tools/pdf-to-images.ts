import '../ui/shell';
import { fileDrop } from '../ui/file-drop';
import { deliver } from '../lib/download';
import { parsePages } from '../lib/ranges';

type Preview = Awaited<ReturnType<typeof import('../lib/preview').openPreview>>;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const status = $('status');
const make = $<HTMLButtonElement>('make');

let pdf: Preview | null = null;
let stem = 'page';
let busy = false;

async function open(files: File[]) {
  const file = files[0];
  if (busy || !file) return;
  busy = true;
  make.disabled = true;
  status.textContent = 'Reading…';
  try {
    const { openPreview } = await import('../lib/preview');
    const next = await openPreview(await file.arrayBuffer());
    void pdf?.close();
    pdf = next;
    stem = file.name.replace(/\.pdf$/i, '') || 'page';
    $('work').hidden = false;
    status.textContent = `"${file.name}" has ${next.pages} ${next.pages === 1 ? 'page' : 'pages'}.`;
  } catch (error) {
    status.textContent =
      (error as Error).name === 'PasswordException'
        ? `"${file.name}" needs a password, so it cannot be opened here.`
        : `"${file.name}" is not a PDF that can be read.`;
  } finally {
    busy = false;
    make.disabled = false;
  }
}

make.addEventListener('click', async () => {
  if (busy || !pdf) return;
  const chosen = parsePages($<HTMLInputElement>('pages').value, pdf.pages);
  if (!chosen) {
    status.textContent = `Write pages like 1-3, 5. This PDF has ${pdf.pages}.`;
    return;
  }
  const format = $<HTMLSelectElement>('format').value as 'jpg' | 'png';
  const dpi = Number($<HTMLSelectElement>('dpi').value);
  busy = true;
  make.disabled = true;
  try {
    const files: { name: string; blob: Blob }[] = [];
    for (const [i, index] of chosen.entries()) {
      status.textContent = `Drawing page ${i + 1} of ${chosen.length}…`;
      files.push({ name: `${stem}-${index + 1}.${format}`, blob: await pdf.picture(index, dpi, format) });
    }
    if (files.length === 1) {
      deliver(status, files[0].blob, files[0].name, files[0].blob.type);
    } else {
      const { zipFiles } = await import('../lib/zip');
      deliver(status, await zipFiles(files), `${stem}-images.zip`, 'application/zip');
    }
  } catch {
    status.textContent = 'Could not finish. Try fewer pages or a lower sharpness.';
  } finally {
    busy = false;
    make.disabled = false;
  }
});

fileDrop($('drop'), $<HTMLInputElement>('files'), open);
