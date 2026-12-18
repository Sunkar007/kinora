/** Marks the parts of `text` that start with a word of the query (accent-insensitive). */
export function Highlight({ text, query }: { text: string; query: string }) {
  const words = query
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map(fold);
  if (!words.length) return <>{text}</>;

  const folded = fold(text.toLowerCase());
  const marks: [number, number][] = [];
  for (const w of words) {
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])(${escape(w)})`, 'gu');
    for (const m of folded.matchAll(re)) {
      const start = (m.index ?? 0) + m[1].length;
      marks.push([start, start + w.length]);
    }
  }
  if (!marks.length) return <>{text}</>;
  marks.sort((a, b) => a[0] - b[0]);

  const out: React.ReactNode[] = [];
  let pos = 0;
  marks.forEach(([s, e], i) => {
    if (s < pos) return;
    if (s > pos) out.push(text.slice(pos, s));
    out.push(<mark key={i}>{text.slice(s, e)}</mark>);
    pos = e;
  });
  out.push(text.slice(pos));
  return <>{out}</>;
}

// Removing combining marks keeps string length equal for precomposed Latin letters.
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
