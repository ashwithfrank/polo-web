/** Phones run out of memory on very large canvases, so bigger pictures are scaled down. */
const MAX_PIXELS = 16_000_000;

/** Reads the EXIF orientation of a JPEG. 1 means "already upright". */
function jpegOrientation(bytes: Uint8Array): number {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 2;
  while (at + 4 <= view.byteLength) {
    const marker = view.getUint16(at);
    const length = view.getUint16(at + 2);
    if (marker === 0xffe1 && at + 18 <= view.byteLength && view.getUint32(at + 4) === 0x45786966) {
      const tiff = at + 10;
      const little = view.getUint16(tiff) === 0x4949;
      const ifd = tiff + view.getUint32(tiff + 4, little);
      if (ifd + 2 > view.byteLength) return 1;
      const count = view.getUint16(ifd, little);
      for (let i = 0; i < count; i++) {
        const entry = ifd + 2 + i * 12;
        if (entry + 10 > view.byteLength) break;
        if (view.getUint16(entry, little) === 0x0112) return view.getUint16(entry + 8, little);
      }
      return 1;
    }
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) break;
    at += 2 + length;
  }
  return 1;
}

export interface Prepared {
  type: 'jpg' | 'png';
  bytes: Uint8Array;
}

/**
 * Turns a picture into bytes a PDF can hold. Upright JPEGs and unrotated PNGs are
 * kept exactly as they are. Everything else is redrawn so it appears the right way up.
 */
export async function prepare(file: File, turns: number): Promise<Prepared> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;

  if (turns === 0 && isPng) return { type: 'png', bytes };
  if (turns === 0 && isJpg && jpegOrientation(bytes) === 1) return { type: 'jpg', bytes };

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (bitmap.width * bitmap.height)));
  const width = Math.max(1, Math.floor(bitmap.width * scale));
  const height = Math.max(1, Math.floor(bitmap.height * scale));
  const sideways = turns % 2 === 1;

  const canvas = document.createElement('canvas');
  canvas.width = sideways ? height : width;
  canvas.height = sideways ? width : height;
  const ctx = canvas.getContext('2d')!;
  if (!isPng) {
    // JPEG has no transparency, so see-through areas become white, not black.
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((turns * Math.PI) / 2);
  ctx.drawImage(bitmap, -width / 2, -height / 2, width, height);
  bitmap.close();

  const type = isPng ? 'png' : 'jpg';
  const blob = await new Promise<Blob | null>((done) =>
    canvas.toBlob(done, isPng ? 'image/png' : 'image/jpeg', 0.92),
  );
  canvas.width = canvas.height = 0; // free the memory straight away
  if (!blob) throw new Error('Could not convert the picture');
  return { type, bytes: new Uint8Array(await blob.arrayBuffer()) };
}
