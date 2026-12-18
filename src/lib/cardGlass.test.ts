import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { cardGlass, applyCardGlass, SURFACE, INK } from './cardGlass';
import type { Rgb } from './skyClock';

const css = readFileSync('src/index.css', 'utf8');
const hex = (c: Rgb) => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const lum = (c: Rgb) => {
  const [r, g, b] = c.map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** Light text at this opacity, over the glass. */
const over = (alpha: number, bg: Rgb): Rgb => INK.map((v, k) => Math.round(bg[k] + (v - bg[k]) * alpha)) as Rgb;
const HOURS = Array.from({ length: 96 }, (_, i) => i / 4);

describe("the cards' glass (lib/cardGlass.ts)", () => {
  it('starts from the colours of src/index.css', () => {
    expect(css).toContain(`--color-surface: ${hex(SURFACE)};`);
    expect(css).toContain(`--color-ink: ${hex(INK)};`);
  });

  it("is the night's glass in src/index.css until the app sets the hour's", () => {
    const g = cardGlass(0);
    const rgb = (c: Rgb) => `rgb(${c.join(' ')})`;
    expect(css).toContain(`--card-glass-bg: ${rgb(g.bg)};`);
    expect(css).toContain(`--card-glass-hi: ${rgb(g.hi)};`);
    expect(css).toContain(`--card-glass-low: ${rgb(g.low)};`);
  });

  it('keeps the words on it easy to read at every hour (WCAG AAA for the text, AA for the quiet lines)', () => {
    for (const h of HOURS) {
      const { bg, hi, low } = cardGlass(h);
      for (const c of [bg, hi, low]) {
        expect(contrast(INK, c), `ink at ${h}`).toBeGreaterThanOrEqual(7);
        expect(contrast(over(0.65, c), c), `ink/65 at ${h}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('follows the sky: a night blue-violet, warmer at dawn and dusk, a soft blue by day', () => {
    const [nr, , nb] = cardGlass(0).bg;
    expect(nb).toBeGreaterThan(nr + 15);
    const [dr, , db] = cardGlass(6).bg;
    expect(dr).toBeGreaterThan(db);
    const [sr, , sb] = cardGlass(18).bg;
    expect(sr).toBeGreaterThan(sb);
    const [mr, mg, mb] = cardGlass(12).bg;
    expect(mb).toBeGreaterThan(mg);
    expect(mg).toBeGreaterThan(mr);
  });

  it('changes softly with the minutes, never in a jump', () => {
    for (let i = 1; i < HOURS.length; i++) {
      const a = cardGlass(HOURS[i - 1]).bg, b = cardGlass(HOURS[i]).bg;
      for (let k = 0; k < 3; k++) expect(Math.abs(a[k] - b[k])).toBeLessThanOrEqual(6);
    }
  });

  it('puts the glass on the page as CSS variables', () => {
    const props: Record<string, string> = {};
    applyCardGlass(12, { style: { setProperty: (k: string, v: string) => { props[k] = v; } } } as unknown as HTMLElement);
    expect(props['--card-glass-bg']).toBe(`rgb(${cardGlass(12).bg.join(' ')})`);
    expect(Object.keys(props).sort()).toEqual(['--card-glass-bg', '--card-glass-hi', '--card-glass-low']);
  });
});
