import '../ui/shell';
import { fileDrop } from '../ui/file-drop';
import { download, safeName } from '../lib/download';
import type { Source } from '../lib/merge';
import type { PageChoice } from '../lib/organise';

interface Page extends PageChoice {
  selected: boolean;
  el: HTMLLIElement;
  img: HTMLImageElement;
  box: HTMLInputElement;
  buttons: HTMLButtonElement[];
}

type Preview = Awaited<ReturnType<typeof import('../lib/preview').openPreview>>;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const list = $('list');
list.className = 'thumbs pages';
const work = $('work');
const status = $('status');

let source: Source | null = null;
let preview: Preview | null = null;
let pages: Page[] = [];
let all: Page[] = [];
let busy = false;
let dragged: Page | null = null;
let observer: IntersectionObserver | null = null;
let drawing = Promise.resolve();

/** Draws page pictures one at a time, and only for pages near the screen. */
function watch() {
  observer?.disconnect();
  const current = preview;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries.filter((e) => e.isIntersecting)) {
        const page = all.find((p) => p.el === entry.target)!;
        observer!.unobserve(page.el);
        drawing = drawing.then(async () => {
          if (!current || current !== preview) return; // another file was opened
          try {
            page.img.src = await current.thumbnail(page.index);
          } catch {
            page.img.alt = 'No preview';
          }
        });
      }
    },
    { rootMargin: '300px' },
  );
  all.forEach((page) => observer!.observe(page.el));
}

function button(text: string, action: () => void) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = text;
  el.addEventListener('click', () => !busy && action());
  return el;
}

function createPage(index: number): Page {
  const el = document.createElement('li');
  el.draggable = true;

  const frame = document.createElement('div');
  frame.className = 'frame';
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  frame.append(img);

  const label = document.createElement('label');
  label.className = 'label';
  const box = document.createElement('input');
  box.type = 'checkbox';
  label.append(box, `Page ${index + 1}`);

  const page: Page = { index, turns: 0, selected: false, el, img, box, buttons: [] };
  page.buttons = [
    button('←', () => move(page, pages.indexOf(page) - 1)),
    button('→', () => move(page, pages.indexOf(page) + 1)),
    button('↻', () => {
      page.turns = (page.turns + 1) % 4;
      render();
    }),
    button('✕', () => {
      pages = pages.filter((p) => p !== page);
      render();
    }),
  ];
  ['Move earlier', 'Move later', 'Rotate', 'Delete'].forEach((what, i) => {
    page.buttons[i].title = what;
    page.buttons[i].setAttribute('aria-label', `${what}: page ${index + 1}`);
  });
  const tools = document.createElement('div');
  tools.className = 'tools';
  tools.append(...page.buttons);

  const toggle = () => {
    if (busy) return;
    page.selected = !page.selected;
    render();
  };
  box.addEventListener('change', toggle);
  frame.addEventListener('click', toggle);

  el.addEventListener('dragstart', (e) => {
    dragged = page;
    e.dataTransfer!.setData('text/plain', String(index + 1));
  });
  el.addEventListener('dragend', () => (dragged = null));
  el.addEventListener('dragover', (e) => dragged && e.preventDefault());
  el.addEventListener('drop', (e) => {
    if (!dragged || busy) return;
    e.preventDefault();
    move(dragged, pages.indexOf(page));
  });

  el.append(frame, label, tools);
  return page;
}

function move(page: Page, to: number) {
  if (to < 0 || to >= pages.length) return;
  pages.splice(pages.indexOf(page), 1);
  pages.splice(to, 0, page);
  render();
}

function render() {
  const chosen = pages.filter((p) => p.selected).length;
  pages.forEach((page, i) => {
    page.el.classList.toggle('selected', page.selected);
    page.box.checked = page.selected;
    page.img.style.rotate = `${page.turns * 90}deg`;
    page.buttons[0].disabled = i === 0;
    page.buttons[1].disabled = i === pages.length - 1;
  });

  // Moving an element drops keyboard focus, so put it back afterwards.
  const focused = document.activeElement as HTMLElement | null;
  list.replaceChildren(...pages.map((p) => p.el));
  if (focused && list.contains(focused)) focused.focus();

  const count = `${pages.length} ${pages.length === 1 ? 'page' : 'pages'}`;
  $<HTMLButtonElement>('make').textContent = `Save PDF (${count})`;
  $<HTMLButtonElement>('make').disabled = busy || pages.length === 0;
  $<HTMLButtonElement>('extract').textContent = chosen ? `Save selected only (${chosen})` : 'Save selected only';
  $<HTMLButtonElement>('extract').disabled = busy || chosen === 0;
  $<HTMLButtonElement>('rotate').disabled = chosen === 0;
  $<HTMLButtonElement>('delete').disabled = chosen === 0;
  $<HTMLButtonElement>('all').textContent = chosen && chosen === pages.length ? 'Select none' : 'Select all';
}

async function open(files: File[]) {
  const file = files[0];
  if (busy || !file) return;
  busy = true;
  status.textContent = 'Reading…';
  try {
    const [{ openPdf }, { openPreview }] = await Promise.all([
      import('../lib/merge'),
      import('../lib/preview'),
    ]);
    const next = await openPdf(file);
    const nextPreview = await openPreview(await file.arrayBuffer());

    all.forEach((p) => p.img.src && URL.revokeObjectURL(p.img.src));
    void preview?.close();
    source = next;
    preview = nextPreview;
    all = Array.from({ length: next.pages }, (_, i) => createPage(i));
    pages = [...all];
    work.hidden = false;
    $<HTMLInputElement>('name').value = `${file.name.replace(/\.pdf$/i, '')}-edited`;
    status.textContent = files.length > 1 ? `Opened "${file.name}". This tool edits one PDF at a time.` : '';
    render();
    watch();
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : 'Could not open this file.';
  } finally {
    busy = false;
    if (source) render();
  }
}

async function save(chosen: Page[]) {
  if (busy || !source || chosen.length === 0) return;
  busy = true;
  render();
  status.textContent = 'Saving…';
  try {
    const { buildPdf } = await import('../lib/organise');
    const data = await buildPdf(source.doc, chosen);
    const name = `${safeName($<HTMLInputElement>('name').value, 'document')}.pdf`;
    download(data, name, 'application/pdf');
    status.textContent = `Saved ${name} to your downloads.`;
  } catch {
    status.textContent = 'Could not save this PDF. The file may be damaged.';
  } finally {
    busy = false;
    render();
  }
}

function change(action: () => void) {
  if (busy) return;
  action();
  render();
}

$('make').addEventListener('click', () => void save(pages));
$('extract').addEventListener('click', () => void save(pages.filter((p) => p.selected)));
$('all').addEventListener('click', () =>
  change(() => {
    const select = pages.some((p) => !p.selected);
    pages.forEach((p) => (p.selected = select));
  }),
);
$('rotate').addEventListener('click', () =>
  change(() => pages.filter((p) => p.selected).forEach((p) => (p.turns = (p.turns + 1) % 4))),
);
$('delete').addEventListener('click', () => change(() => (pages = pages.filter((p) => !p.selected))));
$('reset').addEventListener('click', () =>
  change(() => {
    all.forEach((p) => Object.assign(p, { turns: 0, selected: false }));
    pages = [...all];
  }),
);

fileDrop($('drop'), $<HTMLInputElement>('files'), open);
