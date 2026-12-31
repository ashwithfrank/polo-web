/** "1-3, 5" becomes [0, 1, 2, 4]. Blank means every page. Returns null if not understood. */
export function parsePages(text: string, count: number): number[] | null {
  if (!text.trim() || text.trim().toLowerCase() === 'all') {
    return Array.from({ length: count }, (_, i) => i);
  }
  const chosen = new Set<number>();
  for (const part of text.split(',')) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part);
    if (!match) return null;
    const first = Number(match[1]);
    const last = Number(match[2] ?? match[1]);
    if (first < 1 || last < first || last > count) return null;
    for (let n = first; n <= last; n++) chosen.add(n - 1);
  }
  return [...chosen].sort((a, b) => a - b);
}
