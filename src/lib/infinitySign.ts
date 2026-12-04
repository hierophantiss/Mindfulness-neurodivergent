// The neurodiversity sign on the figure's chest: a small rainbow infinity, in
// the app's own soft colours (the CSS variables of src/index.css), the same on
// the meditator, the 2D Tai Chi figure and the 3D one. No React here.

/** The rainbow, left to right along the loop: the CSS variables, with their
 *  values as a fallback where no style can be read (they must match src/index.css). */
export const SIGN_RAINBOW = [
  { cssVar: '--tint-rose-dot', fallback: '#e2a3ad' },
  { cssVar: '--color-sign-gold', fallback: '#e6c27e' },
  { cssVar: '--tint-sage-dot', fallback: '#93c4a6' },
  { cssVar: '--tint-blue-mark', fallback: '#7fa9e4' },
  { cssVar: '--tint-lav-dot', fallback: '#b9abe0' },
] as const;

/** The sign's colours as the page has them now (for the 3D figure, which cannot use CSS). */
export function signRainbowColors(root: Element | null = typeof document !== 'undefined' ? document.documentElement : null): string[] {
  let style: CSSStyleDeclaration | null = null;
  try { style = root && typeof getComputedStyle === 'function' ? getComputedStyle(root) : null; } catch { style = null; }
  return SIGN_RAINBOW.map(({ cssVar, fallback }) => {
    const v = style?.getPropertyValue(cssVar).trim();
    return v && /^#[0-9a-f]{3,8}$/i.test(v) ? v : fallback;
  });
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * An infinity (∞) centred on (cx, cy), `halfW` from the middle to each end and
 * `halfH` from the middle to the top of a loop: two loops crossing in the middle.
 */
export function infinityPath(cx: number, cy: number, halfW: number, halfH: number): string {
  const x = (k: number) => r2(cx + k * halfW), y = (k: number) => r2(cy + k * halfH);
  // From the left end: over the left loop's top to the crossing, under the right loop to its end,
  // over its top back to the crossing, under the left loop home.
  return `M ${x(-1)} ${y(0)} C ${x(-1)} ${y(-1)} ${x(-0.38)} ${y(-1)} ${x(0)} ${y(0)} C ${x(0.38)} ${y(1)} ${x(1)} ${y(1)} ${x(1)} ${y(0)} C ${x(1)} ${y(-1)} ${x(0.38)} ${y(-1)} ${x(0)} ${y(0)} C ${x(-0.38)} ${y(1)} ${x(-1)} ${y(1)} ${x(-1)} ${y(0)} Z`;
}

/** The sign on the meditator (components/MeditatorFigure), in its picture's units (before its
 *  52-unit drop): about the middle third of the chest. The breaths' air passes behind it. */
export const MEDITATOR_SIGN = { cx: 170, cy: 205, halfW: 21, halfH: 13 } as const;
