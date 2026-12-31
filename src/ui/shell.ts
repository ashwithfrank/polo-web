// Shared by every page: styles, menu, theme, share, install and offline support.
import '../styles/main.css';
import { registerSW } from 'virtual:pwa-register';
import { applyTheme, setSetting } from '../lib/settings';
import { toast } from './toast';

applyTheme();

document.getElementById('theme')!.addEventListener('click', () => {
  setSetting('theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

const menu = document.getElementById('menu') as HTMLDialogElement;
document.querySelectorAll('[data-menu]').forEach((b) => b.addEventListener('click', () => menu.showModal()));
menu.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  // A click on the dimmed area outside the panel has the dialog itself as target.
  if (target === menu || target.closest('a, button')) menu.close();
});

async function share() {
  const url = new URL(import.meta.env.BASE_URL, location.origin).href;
  try {
    if (navigator.share) {
      await navigator.share({
        title: 'Polo Web Tools',
        text: 'Free PDF and image tools that run in your browser. Nothing is uploaded.',
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
      toast('Link copied');
    }
  } catch (error) {
    if ((error as Error).name !== 'AbortError') toast(`Copy this link: ${url}`);
  }
}
document.querySelectorAll('[data-share]').forEach((b) => b.addEventListener('click', () => void share()));

// Chrome and Edge tell us when the site can be installed like an app.
interface InstallEvent extends Event {
  prompt(): Promise<void>;
}
let install: InstallEvent | null = null;
const installButtons = document.querySelectorAll<HTMLElement>('[data-install]');
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  install = e as InstallEvent;
  installButtons.forEach((b) => (b.hidden = false));
});
installButtons.forEach((b) =>
  b.addEventListener('click', async () => {
    await install?.prompt();
    install = null;
    installButtons.forEach((other) => (other.hidden = true));
  }),
);

const update = registerSW({
  onNeedRefresh: () => toast('Update available', () => void update(true)),
});
