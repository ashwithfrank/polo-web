import '../ui/shell';
import { fileDrop } from '../ui/file-drop';
import { download, safeName } from '../lib/download';
import type { Source } from '../lib/merge';

interface Item extends Source {
  file: File;
}

const LARGE = 150 * 1024 * 1024;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const list = $('list');
const work = $('work');
const status = $('status');
const make = $<HTMLButtonElement>('make');

let items: Item[] = [];
let busy = false;
let dragged: Item | null = null;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const fileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

async function add(files: File[]) {
  if (busy || files.length === 0) return;
  busy = true;
  make.disabled = true;
  status.textContent = 'Reading…';
  const problems: string[] = [];
  try {
    const { openPdf } = await import('../lib/merge');
    for (const file of files) {
      try {
        items.push({ file, ...(await openPdf(file)) });
      } catch (error) {
        problems.push((error as Error).message);
      }
    }
    if (items.reduce((sum, item) => sum + item.file.size, 0) > LARGE) {
      problems.push('These files are very large. A phone may run out of memory.');
    }
    status.textContent = problems.join(' ');
  } catch {
    status.textContent = 'Could not load the PDF tool. Reload the page and try again.';
  } finally {
    busy = false;
    render();
  }
}

function move(from: number, to: number) {
  if (to < 0 || to >= items.length) return;
  items.splice(to, 0, ...items.splice(from, 1));
  render();
}

function button(text: string, label: string, action: () => void, disabled = false) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = text;
  el.title = label;
  el.setAttribute('aria-label', label);
  el.disabled = disabled;
  el.addEventListener('click', () => !busy && action());
  return el;
}

function render() {
  work.hidden = items.length === 0;
  const pages = items.reduce((sum, item) => sum + item.pages, 0);
  make.textContent = items.length < 2 ? 'Add at least 2 PDFs' : `Merge PDFs (${plural(pages, 'page')})`;
  make.disabled = busy || items.length < 2;

  list.replaceChildren(
    ...items.map((item, i) => {
      const li = document.createElement('li');
      li.draggable = true;
      const name = item.file.name;

      const info = document.createElement('div');
      info.className = 'info';
      const detail = document.createElement('small');
      detail.textContent = `${plural(item.pages, 'page')}, ${fileSize(item.file.size)}`;
      info.append(`${i + 1}. ${name}`, detail);

      const tools = document.createElement('div');
      tools.className = 'tools';
      tools.append(
        button('↑', `Move ${name} up`, () => move(i, i - 1), i === 0),
        button('↓', `Move ${name} down`, () => move(i, i + 1), i === items.length - 1),
        button('✕', `Remove ${name}`, () => {
          items.splice(i, 1);
          render();
        }),
      );

      li.addEventListener('dragstart', (e) => {
        dragged = item;
        e.dataTransfer!.setData('text/plain', name);
      });
      li.addEventListener('dragend', () => (dragged = null));
      li.addEventListener('dragover', (e) => dragged && e.preventDefault());
      li.addEventListener('drop', (e) => {
        if (!dragged || busy) return;
        e.preventDefault();
        move(items.indexOf(dragged), i);
      });

      li.append(info, tools);
      return li;
    }),
  );
}

make.addEventListener('click', async () => {
  busy = true;
  make.disabled = true;
  status.textContent = 'Starting…';
  try {
    const { mergePdfs } = await import('../lib/merge');
    const data = await mergePdfs(
      items,
      (done) => (status.textContent = `Adding file ${done} of ${items.length}…`),
    );
    const name = `${safeName($<HTMLInputElement>('name').value, 'merged')}.pdf`;
    download(data, name, 'application/pdf');
    status.textContent = `Saved ${name} to your downloads.`;
  } catch {
    status.textContent = 'Could not merge these files. One of them may be damaged.';
  } finally {
    busy = false;
    make.disabled = items.length < 2;
  }
});

$('clear').addEventListener('click', () => {
  if (busy) return;
  items = [];
  status.textContent = '';
  render();
});

fileDrop($('drop'), $<HTMLInputElement>('files'), add);
