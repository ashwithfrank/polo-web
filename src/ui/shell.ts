// Shared by every page: styles, theme toggle and offline support.
import '../styles/main.css';
import { registerSW } from 'virtual:pwa-register';

const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>('#theme')!;

function showTheme() {
  const dark = root.dataset.theme === 'dark';
  toggle.textContent = dark ? 'Light' : 'Dark';
  toggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
  document
    .querySelector('meta[name="theme-color"]')!
    .setAttribute('content', dark ? '#1C1612' : '#FFF6E9');
}

toggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('polo-theme', root.dataset.theme);
  } catch {
    // Storage can be blocked. The toggle still works for this visit.
  }
  showTheme();
});
showTheme();

const toast = document.querySelector<HTMLElement>('#update')!;
const update = registerSW({
  onNeedRefresh() {
    toast.hidden = false;
  },
});
toast.querySelector('button')!.addEventListener('click', () => void update(true));
