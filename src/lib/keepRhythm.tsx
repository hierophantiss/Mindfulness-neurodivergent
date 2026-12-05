import type { ReactNode } from 'react';

/** A rhythm, with its brackets if it has them: 5-5, (4-4-4-4), 3-1-6. */
const RHYTHM = /\(?\d+(?:-\d+)+\)?/g;

/**
 * A rhythm in a name ("Εστίαση (4-4-4-4)") never breaks over two lines: it
 * is shown in a span that does not wrap. The characters stay as they are, so
 * what a screen reader says, what voice control matches ("4-2-8"), a search
 * on the page and a copy all find the ordinary hyphen.
 */
export function keepRhythm(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(RHYTHM)) {
    const at = m.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    parts.push(<span key={at} className="whitespace-nowrap">{m[0]}</span>);
    last = at + m[0].length;
  }
  if (last === 0) return text;
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}
