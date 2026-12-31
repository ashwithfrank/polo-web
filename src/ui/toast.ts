let timer: number | undefined;

/** A short message at the bottom. With an action it stays until used. */
export function toast(message: string, action?: () => void) {
  const box = document.getElementById('toast')!;
  const button = box.querySelector('button')!;
  box.querySelector('span')!.textContent = message;
  button.hidden = !action;
  button.onclick = action ?? null;
  box.hidden = false;
  clearTimeout(timer);
  if (!action) timer = window.setTimeout(() => (box.hidden = true), 4000);
}
