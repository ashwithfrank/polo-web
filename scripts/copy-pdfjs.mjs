// pdf.js needs these data files to draw some PDFs (scans, unembedded fonts, Asian text).
// They are copied from the package into public/ so the site serves them itself.
import { cpSync, rmSync } from 'node:fs';

const from = new URL('../node_modules/pdfjs-dist/', import.meta.url);
const to = new URL('../public/pdfjs/', import.meta.url);

rmSync(to, { recursive: true, force: true });
for (const folder of ['cmaps', 'standard_fonts', 'wasm']) {
  cpSync(new URL(`${folder}/`, from), new URL(`${folder}/`, to), { recursive: true });
}
