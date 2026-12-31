export function download(data: Uint8Array, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([data as BlobPart], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function safeName(name: string, fallback: string) {
  return name.replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]/g, '').trim() || fallback;
}
