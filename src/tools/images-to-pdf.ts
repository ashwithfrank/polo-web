import '../ui/shell';
import { fileDrop } from '../ui/file-drop';
import { deliver, safeName } from '../lib/download';
import { useDefault } from '../lib/settings';
import type { PageOptions } from '../lib/pdf';

interface Item {
  file: File;
  url: string;
  /** Quarter turns clockwise, 0 to 3. */
  turns: number;
}

const LARGE = 150 * 1024 * 1024;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const list = $('list');
const work = $('work');
const status = $('status');
const make = $<HTMLButtonElement>('make');
const size = $<HTMLSelectElement>('size');
const orientation = $<HTMLSelectElement>('orientation');

let items: Item[] = [];
let busy = false;
let dragged: Item | null = null;

async function add(files: File[]) {
  if (busy) return;
  const skipped: string[] = [];
  for (const file of files) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
      items.push({ file, url, turns: 0 });
    } catch {
      URL.revokeObjectURL(url);
      skipped.push(file.name);
    }
  }
  render();

  const total = items.reduce((sum, item) => sum + item.file.size, 0);
  status.textContent = [
    skipped.length ? `This browser cannot open: ${skipped.join(', ')}.` : '',
    total > LARGE ? 'These pictures are very large. A phone may run out of memory.' : '',
  ].join(' ').trim();
}

function move(from: number, to: number) {
  if (to < 0 || to >= items.length) return;
  items.splice(to, 0, ...items.splice(from, 1));
  render();
}

function remove(item: Item) {
  URL.revokeObjectURL(item.url);
  items = items.filter((other) => other !== item);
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
  make.textContent = `Create PDF (${items.length} ${items.length === 1 ? 'page' : 'pages'})`;

  list.replaceChildren(
    ...items.map((item, i) => {
      const li = document.createElement('li');
      li.draggable = true;

      const frame = document.createElement('div');
      frame.className = 'frame';
      const img = document.createElement('img');
      img.src = item.url;
      img.alt = '';
      img.draggable = false;
      img.style.rotate = `${item.turns * 90}deg`;
      frame.append(img);

      const label = document.createElement('p');
      label.className = 'label';
      label.textContent = `${i + 1}. ${item.file.name}`;

      const tools = document.createElement('div');
      tools.className = 'tools';
      const name = item.file.name;
      tools.append(
        button('←', `Move ${name} earlier`, () => move(i, i - 1), i === 0),
        button('→', `Move ${name} later`, () => move(i, i + 1), i === items.length - 1),
        button('↻', `Rotate ${name}`, () => {
          item.turns = (item.turns + 1) % 4;
          render();
        }),
        button('✕', `Remove ${name}`, () => remove(item)),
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

      li.append(frame, label, tools);
      return li;
    }),
  );
}

make.addEventListener('click', async () => {
  busy = true;
  make.disabled = true;
  status.textContent = 'Starting…';
  try {
    const { imagesToPdf } = await import('../lib/pdf');
    const data = await imagesToPdf(
      items,
      {
        size: size.value as PageOptions['size'],
        orientation: orientation.value as PageOptions['orientation'],
        margin: Number($<HTMLSelectElement>('margin').value),
      },
      (done) => (status.textContent = `Adding page ${done} of ${items.length}…`),
    );
    const name = `${safeName($<HTMLInputElement>('name').value, 'images')}.pdf`;
    deliver(status, data, name, 'application/pdf');
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : 'Something went wrong.';
  } finally {
    busy = false;
    make.disabled = false;
  }
});

useDefault('size', 'page-size');
useDefault('margin', 'margin');
size.addEventListener('change', () => (orientation.disabled = size.value === 'fit'));
// Browsers can restore the old choice after "back", so match it on load.
orientation.disabled = size.value === 'fit';

$('clear').addEventListener('click', () => {
  if (busy) return;
  items.forEach((item) => URL.revokeObjectURL(item.url));
  items = [];
  status.textContent = '';
  render();
});

fileDrop($('drop'), $<HTMLInputElement>('files'), add);
