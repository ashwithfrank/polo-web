function save(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Downloads the result and says so in `status`. Where the browser can share files
 * (most phones), a Share button is added too.
 */
export function deliver(status: HTMLElement, data: Uint8Array | Blob, name: string, type: string) {
  const file = new File([data as BlobPart], name, { type });
  save(file);
  status.textContent = `Saved ${name} to your downloads.`;
  if (navigator.canShare?.({ files: [file] })) {
    const share = document.createElement('button');
    share.type = 'button';
    share.className = 'btn small';
    share.textContent = 'Share file';
    share.addEventListener('click', () => void navigator.share({ files: [file] }).catch(() => {}));
    status.append(' ', share);
  }
}

export function safeName(name: string, fallback: string) {
  return name.replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]/g, '').trim() || fallback;
}

export const fileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
