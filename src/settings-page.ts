import './ui/shell';
import { getSetting, resetSettings, setSetting, type Key } from './lib/settings';
import { toast } from './ui/toast';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const selects: [string, Key][] = [
  ['theme-mode', 'theme'],
  ['page-size', 'page-size'],
  ['margin', 'margin'],
  ['format', 'format'],
  ['quality', 'quality'],
];
const oled = $<HTMLInputElement>('oled');
const accents = document.querySelectorAll<HTMLInputElement>('input[name="accent"]');

function show() {
  for (const [id, key] of selects) $<HTMLSelectElement>(id).value = getSetting(key);
  oled.checked = getSetting('oled') === 'on';
  accents.forEach((a) => (a.checked = a.value === getSetting('accent')));
}
show();

for (const [id, key] of selects) {
  $<HTMLSelectElement>(id).addEventListener('change', (e) => setSetting(key, (e.target as HTMLSelectElement).value));
}
oled.addEventListener('change', () => setSetting('oled', oled.checked ? 'on' : 'off'));
accents.forEach((a) => a.addEventListener('change', () => setSetting('accent', a.value)));
// The theme button in the top bar changes the saved theme too.
$('theme').addEventListener('click', show);

$('reset').addEventListener('click', () => {
  resetSettings();
  show();
  toast('Settings reset');
});

const offline = $('offline');
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.ready.then(() => (offline.textContent = 'Saved for offline use.'));
} else {
  offline.textContent = 'This browser cannot save the site for offline use.';
}

const registration = () => navigator.serviceWorker?.getRegistration(import.meta.env.BASE_URL);

$('check').addEventListener('click', async () => {
  try {
    const found = await registration();
    if (!found) return toast('No offline copy yet. Reload the page.');
    await found.update();
    if (!found.installing && !found.waiting) toast(`You have the latest version (${__APP_VERSION__}).`);
  } catch {
    toast('Could not check. Are you online?');
  }
});

$('wipe').addEventListener('click', async () => {
  if (!navigator.onLine) return toast('Go online first, or the site will not load again.');
  if (!confirm('Remove the offline copy and reload? It is downloaded again while you are online.')) return;
  await (await registration())?.unregister();
  // Other sites on the same github.io address share this storage, so delete only our caches.
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((n) => n === 'pdfjs-cmaps' || n.endsWith(import.meta.env.BASE_URL))
      .map((n) => caches.delete(n)),
  );
  location.reload();
});
