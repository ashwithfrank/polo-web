import '../ui/shell';
import { fileDrop } from '../ui/file-drop';
import { deliver, fileSize } from '../lib/download';
import { useDefault } from '../lib/settings';
import { redraw, MIME, type Format } from '../lib/redraw';

interface Item {
  file: File;
  result?: { name: string; blob: Blob };
  error?: string;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const list = $('list');
const status = $('status');
const make = $<HTMLButtonElement>('make');
const zip = $<HTMLButtonElement>('zip');
const format = $<HTMLSelectElement>('format');
const quality = $<HTMLInputElement>('quality');
const max = $<HTMLSelectElement>('max');

let items: Item[] = [];
let busy = false;

function outputFormat(file: File): Format {
  if (format.value !== 'same') return format.value as Format;
  if (file.type === 'image/jpeg') return 'jpg';
  if (file.type === 'image/webp') return 'webp';
  return 'png';
}

function render() {
  $('work').hidden = items.length === 0;
  make.disabled = busy;
  make.textContent = `Convert ${items.length} ${items.length === 1 ? 'image' : 'images'}`;
  zip.hidden = items.filter((i) => i.result).length < 2;

  list.replaceChildren(
    ...items.map((item) => {
      const li = document.createElement('li');
      const info = document.createElement('div');
      info.className = 'info';
      const detail = document.createElement('small');
      detail.textContent = fileSize(item.file.size);
      if (item.result) {
        const change = Math.round((item.result.blob.size / item.file.size - 1) * 100);
        detail.textContent += ` → ${fileSize(item.result.blob.size)} (${change > 0 ? '+' : ''}${change}%)`;
      }
      if (item.error) detail.textContent = item.error;
      info.append(item.result?.name ?? item.file.name, detail);
      li.append(info);

      if (item.result) {
        const { name, blob } = item.result;
        const get = document.createElement('button');
        get.type = 'button';
        get.className = 'btn small';
        get.textContent = 'Download';
        get.addEventListener('click', () => deliver(status, blob, name, blob.type));
        li.append(get);
      }
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn quiet small';
      remove.textContent = '✕';
      remove.setAttribute('aria-label', `Remove ${item.file.name}`);
      remove.addEventListener('click', () => {
        if (busy) return;
        items = items.filter((other) => other !== item);
        render();
      });
      li.append(remove);
      return li;
    }),
  );
}

/** Old results no longer match once an option changes. */
function outdated() {
  items.forEach((item) => {
    delete item.result;
    delete item.error;
  });
  status.textContent = '';
  render();
}

function add(files: File[]) {
  if (busy) return;
  const images = files.filter((f) => f.type.startsWith('image/'));
  items.push(...images.map((file) => ({ file })));
  status.textContent = images.length < files.length ? 'Files that are not pictures were skipped.' : '';
  render();
}

function lock(on: boolean) {
  busy = on;
  format.disabled = quality.disabled = max.disabled = on;
}

make.addEventListener('click', async () => {
  lock(true);
  render();
  let failed = 0;
  for (const [i, item] of items.entries()) {
    status.textContent = `Converting ${i + 1} of ${items.length}…`;
    const type = outputFormat(item.file);
    try {
      const blob = await redraw(item.file, type, Number(quality.value) / 100, Number(max.value));
      const stem = item.file.name.replace(/\.[^.]+$/, '') || 'image';
      item.result = { name: `${stem}.${type}`, blob };
      delete item.error;
    } catch (error) {
      failed++;
      delete item.result;
      item.error =
        error instanceof Error && error.message.startsWith('This browser cannot save')
          ? error.message
          : 'This browser cannot open this picture.';
    }
  }
  lock(false);
  const done = items.filter((i) => i.result);
  status.textContent = failed ? `${done.length} converted, ${failed} failed.` : 'Done.';
  render();
  if (items.length === 1 && done.length === 1) {
    const { name, blob } = done[0].result!;
    deliver(status, blob, name, MIME[outputFormat(items[0].file)]);
  }
});

zip.addEventListener('click', async () => {
  if (busy) return;
  try {
    const { zipFiles } = await import('../lib/zip');
    const data = await zipFiles(items.flatMap((i) => i.result ?? []));
    deliver(status, data, 'images.zip', 'application/zip');
  } catch {
    status.textContent = 'Could not make the ZIP. Try fewer pictures.';
  }
});

$('clear').addEventListener('click', () => {
  if (busy) return;
  items = [];
  status.textContent = '';
  render();
});

const showQuality = () => ($('quality-value').textContent = quality.value);
useDefault('format', 'format');
useDefault('quality', 'quality');
showQuality();
quality.addEventListener('input', showQuality);
[format, quality, max].forEach((el) => el.addEventListener('change', outdated));

fileDrop($('drop'), $<HTMLInputElement>('files'), add);
