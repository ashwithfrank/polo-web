/** Saved choices. GitHub Pages sites share storage, so every key starts with "polo-". */
export const DEFAULTS = {
  theme: 'system',
  accent: 'orange',
  oled: 'off',
  'page-size': 'a4',
  margin: '0',
  format: 'same',
  quality: '80',
};
export type Key = keyof typeof DEFAULTS;

// Used when the browser blocks storage.
const memory = new Map<Key, string>();

export function getSetting(key: Key): string {
  try {
    return localStorage.getItem(`polo-${key}`) ?? memory.get(key) ?? DEFAULTS[key];
  } catch {
    return memory.get(key) ?? DEFAULTS[key];
  }
}

export function setSetting(key: Key, value: string) {
  memory.set(key, value);
  try {
    localStorage.setItem(`polo-${key}`, value);
  } catch {
    // Kept for this page only.
  }
  applyTheme();
}

export function resetSettings() {
  memory.clear();
  try {
    for (const key of Object.keys(DEFAULTS)) localStorage.removeItem(`polo-${key}`);
  } catch {
    // Nothing was saved.
  }
  applyTheme();
}

const dark = matchMedia('(prefers-color-scheme: dark)');

export function applyTheme() {
  const root = document.documentElement;
  const mode = getSetting('theme');
  root.dataset.theme = mode === 'light' || mode === 'dark' ? mode : dark.matches ? 'dark' : 'light';
  root.dataset.accent = getSetting('accent');
  root.dataset.oled = getSetting('oled');
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
}
dark.addEventListener('change', applyTheme);

/** Sets a <select> or slider to the saved default. */
export function useDefault(id: string, key: Key) {
  const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
  if (el) el.value = getSetting(key);
}
