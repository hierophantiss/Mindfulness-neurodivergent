// The cards' frosted glass, tinted by the sky of this hour.
//
// The cards on the sky (.glass, .card-relief and the rest, src/index.css) are
// solid: no star shows through them, and they need no blur (backdrop-filter),
// so they cost nothing on old phones. What makes them feel like glass is the
// tint: the sky's own colour at this hour (lib/skyClock.ts), mixed with the
// app's dark surface (--color-surface), so the cards are a deep night blue
// at night, warmer at dawn and dusk, a soft blue by day, and the text on
// them keeps the same contrast at every hour (cardGlass.test.ts).

import { skyColours, type Rgb } from './skyClock';

/** --color-surface of src/index.css (cardGlass.test.ts keeps them the same). */
export const SURFACE: Rgb = [26, 29, 39];
/** --color-ink of src/index.css: the light text, and the light on the glass's top edge. */
export const INK: Rgb = [232, 227, 217];

/** How much of the sky is in the glass (the rest is the dark surface). */
export const SKY_SHARE = 0.5;
/** The mix greys the sky's colour a little; this gives the tint back (same lightness, same hue). */
export const TINT_GAIN = 1.5;

const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, k) => Math.round(v + (b[k] - v) * t)) as Rgb;

export interface CardGlass {
  /** The glass itself. */
  bg: Rgb;
  /** Its lit top (the light from above). */
  hi: Rgb;
  /** Its lower edge, a little deeper. */
  low: Rgb;
}

/** The cards' glass at this hour (0–24, with minutes). */
export function cardGlass(hour: number): CardGlass {
  const { top, mid, bot } = skyColours(hour);
  // The sky behind the cards: mostly its middle, where the cards sit.
  const sky = top.map((v, k) => (v + 2 * mid[k] + bot[k]) / 4) as Rgb;
  const m = mix(mix(SURFACE, sky, SKY_SHARE), INK, 0.035);
  const grey = (m[0] + m[1] + m[2]) / 3;
  const bg = m.map(v => Math.round(Math.min(255, Math.max(0, grey + (v - grey) * TINT_GAIN)))) as Rgb;
  return { bg, hi: mix(bg, INK, 0.07), low: mix(bg, [0, 0, 0], 0.22) };
}

const rgb = (c: Rgb) => `rgb(${c.join(' ')})`;

/** Puts the glass of this hour on the page (as CSS variables on <html>). */
export function applyCardGlass(hour: number, root: HTMLElement = document.documentElement) {
  const g = cardGlass(hour);
  root.style.setProperty('--card-glass-bg', rgb(g.bg));
  root.style.setProperty('--card-glass-hi', rgb(g.hi));
  root.style.setProperty('--card-glass-low', rgb(g.low));
}
