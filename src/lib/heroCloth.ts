/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// The soft folds of the 3D figure's clothes, as small height maps (0–1) worked
// out once: where cloth gathers in a hoodie and joggers — over the hem and the
// cuffs, at the bend of the elbow and the knee, from the armpits down.
// `u` goes round (it wraps), `v` along. Only the light on the cloth changes.

export type Cloth = 'torso' | 'sleeve' | 'leg';

const TAU = Math.PI * 2;
const bell = (x: number, at: number, w: number) => Math.exp(-(((x - at) / w) ** 2));

/** The height of the cloth at (u, v), about −1…1. */
export function foldAt(kind: Cloth, u: number, v: number): number {
  const a = u * TAU;
  if (kind === 'torso') {
    // u = 0 in front; v from the hem (0) to the collar (1).
    const gather = Math.sin(a * 9 + 1.6 * Math.sin(a * 2) + v * 5) * bell(v, 0.12, 0.13) * 0.55 * Math.abs(Math.cos(a)) ** 1.5; // (quiet at the sides, seen edge on)
    const drape = Math.sin(v * 15 + 1.9 * Math.cos(a * 2) + 0.7 * Math.sin(a * 3)) * bell(v, 0.36, 0.2) * 0.6;
    // From each armpit, down towards the middle.
    const side = Math.abs(Math.sin(a));
    const pull = Math.sin((v * 1.5 - side * 0.75) * 22) * bell(v, 0.62, 0.16) * bell(side, 0.8, 0.32) * 0.75;
    return gather + drape + pull;
  }
  // Limbs: v along (0 at the shoulder or hip, 1 at the wrist or ankle); u is mirrored front and back.
  const across = Math.cos(u * Math.PI); // −1…1 from side to side
  const bend = Math.sin(v * (kind === 'sleeve' ? 62 : 50) + across * 2.2) * bell(v, 0.5, 0.11);
  const end = Math.sin(v * (kind === 'sleeve' ? 74 : 66) - across * 1.7) * bell(v, 0.9, 0.09);
  const long = Math.sin(v * 17 + across * 3.4 + 0.8) * bell(v, 0.26, 0.17) * 0.5;
  return bend * 0.7 + end * 0.8 + long;
}

/** The map as grey pixels (RGBA), `w` × `h`; the first row is the top (v = 1). */
export function foldPixels(kind: Cloth, w: number, h: number): Uint8ClampedArray {
  const px = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const g = 128 + 92 * Math.max(-1.35, Math.min(1.35, foldAt(kind, x / w, 1 - y / (h - 1))));
      const i = (y * w + x) * 4;
      px[i] = px[i + 1] = px[i + 2] = g;
      px[i + 3] = 255;
    }
  }
  return px;
}
