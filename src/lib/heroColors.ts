/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// The 3D figure's colours (lib/taiChi3D). WebGL cannot use CSS variables, so
// they are read once from index.css when the scene is made; each has its
// fallback, the same value as in index.css (heroColors.test checks that the
// two never drift apart).

export const HERO_3D_COLORS = {
  // Cloth
  hoodie: ['--tc3d-hoodie', '#3b4d3f'],
  pocket: ['--tc-pocket', '#2e3c31'],
  hood: ['--tc3d-hood', '#3f5243'],
  hoodInner: ['--tc3d-hood-inner', '#1d261f'],
  pants: ['--tc-band', '#2a372d'],
  cuff: ['--tc-line', '#1b241d'],
  // Skin, and the dark of the hood
  skin: ['--tc3d-skin', '#e0a96f'],
  skinShade: ['--tc3d-skin-shade', '#c88e58'],
  hoodVoid: ['--tc3d-void', '#05060a'],
  // Light: the app's soft gold and lavender, and the studio round the figure
  gold: ['--gold-top', '#f0d397'],
  goldDeep: ['--tc3d-gold-deep', '#453615'],
  lavender: ['--tint-lav-ink', '#c9bdf0'],
  studio: ['--tc3d-studio', '#0b1020'],
  groundLight: ['--tc3d-ground-light', '#161426'],
  keyLight: ['--tc3d-key-light', '#fff1d6'],
  // The universe in the hood
  cosmos: ['--tc3d-cosmos', '#070816'],
  nebula: ['--tc3d-nebula', '#8270cd'],
  starlight: ['--tc3d-starlight', '#e6e2ff'],
  starCore: ['--tc3d-star-core', '#fff6e1'],
  // The trails fade from gold into the picture's night
  night: ['--tc-stage', '#070b14'],
  // The sign on the chest, left to right (exactly as the 2D one)
  rainbow1: ['--sign-rainbow-1', '#ec4899'],
  rainbow2: ['--sign-rainbow-2', '#8b5cf6'],
  rainbow3: ['--sign-rainbow-3', '#3b82f6'],
  rainbow4: ['--sign-rainbow-4', '#10b981'],
  rainbow5: ['--sign-rainbow-5', '#f59e0b'],
} as const satisfies Record<string, readonly [string, string]>;

export type HeroColors = { -readonly [K in keyof typeof HERO_3D_COLORS]: string };

const HEX = /^#[0-9a-f]{6}$/i;

/** The colours as index.css has them now (a value that is not a plain #rrggbb falls back). */
export function readHeroColors(root: Element | null = typeof document !== 'undefined' ? document.documentElement : null): HeroColors {
  const css = root && typeof getComputedStyle === 'function' ? getComputedStyle(root) : null;
  const out = {} as HeroColors;
  for (const key of Object.keys(HERO_3D_COLORS) as (keyof HeroColors)[]) {
    const [name, fallback] = HERO_3D_COLORS[key];
    const v = css?.getPropertyValue(name).trim() ?? '';
    out[key] = HEX.test(v) ? v.toLowerCase() : fallback;
  }
  return out;
}

/** '#rrggbb' as its three channels, 0–255. */
export function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** '#rrggbb' as a CSS rgba() with this alpha. */
export function rgba(hex: string, a: number | string): string {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
