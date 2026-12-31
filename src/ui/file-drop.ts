/** Wires a file input, its drop area and pasting to one callback. */
export function fileDrop(area: HTMLElement, input: HTMLInputElement, onFiles: (files: File[]) => void) {
  input.addEventListener('change', () => {
    onFiles([...(input.files ?? [])]);
    input.value = ''; // so the same file can be picked again
  });

  const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes('Files') ?? false;

  // Listen on the whole window so a missed drop does not open the file.
  addEventListener('dragover', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    area.classList.add('over');
  });
  addEventListener('dragleave', (e) => {
    if (!e.relatedTarget) area.classList.remove('over');
  });
  addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    area.classList.remove('over');
    onFiles([...e.dataTransfer!.files]);
  });
  addEventListener('paste', (e) => {
    const files = [...(e.clipboardData?.files ?? [])];
    if (files.length) onFiles(files);
  });
}
