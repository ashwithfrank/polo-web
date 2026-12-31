import { zipSync, type Zippable } from 'fflate';

/** Packs files into a ZIP. Pictures are already compressed, so they are only stored. */
export async function zipFiles(files: { name: string; blob: Blob }[]): Promise<Uint8Array> {
  const entries: Zippable = {};
  for (const { name, blob } of files) {
    let unique = name;
    for (let n = 2; unique in entries; n++) unique = name.replace(/(\.\w+)?$/, ` (${n})$1`);
    entries[unique] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
  }
  return zipSync(entries);
}
