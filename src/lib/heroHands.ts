/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// The bare hands and feet of the 3D figure, as plain numbers (no three.js
// here): soft tubes whose cross-section changes along the way, so a palm runs
// into its fingers and a heel into its toes. A hand is made twice, open and at
// rest, with the same points in the same order; the scene mixes the two
// (lib/taiChi3D), so the fingers can open and soften with the movement.

export interface Shape { pos: Float32Array; index: number[] }

/** One cross-section: its centre, its two half-axes (as vectors). */
interface Section { c: V; u: V; v: V }
type V = readonly [number, number, number];

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const scale = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];

/** A closed tube through the sections, its ends drawn in to a point. */
function tube(out: { pos: number[]; index: number[] }, sections: Section[], seg: number, square = 2) {
  const start = out.pos.length / 3;
  const e = 2 / square; // 1: an ellipse; less: a softly squared one
  for (const s of sections) {
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
      const p = add(add(s.c, s.u, Math.sign(cs) * Math.abs(cs) ** e), s.v, Math.sign(sn) * Math.abs(sn) ** e);
      out.pos.push(...p);
    }
  }
  const first = out.pos.length / 3;
  out.pos.push(...sections[0].c, ...sections[sections.length - 1].c);
  const faces: number[] = [];
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = start + i * seg + j, b = start + i * seg + ((j + 1) % seg), c = a + seg, d = b + seg;
      faces.push(a, b, c, b, d, c);
    }
  }
  const end = start + (sections.length - 1) * seg;
  for (let j = 0; j < seg; j++) {
    faces.push(first, start + ((j + 1) % seg), start + j, first + 1, end + j, end + ((j + 1) % seg));
  }
  // Every face looks outwards (the volume it closes is positive).
  let vol = 0;
  const P = (i: number) => [out.pos[i * 3], out.pos[i * 3 + 1], out.pos[i * 3 + 2]];
  for (let i = 0; i < faces.length; i += 3) {
    const [a, b, c] = [P(faces[i]), P(faces[i + 1]), P(faces[i + 2])];
    vol += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  if (vol < 0) for (let i = 0; i < faces.length; i += 3) [faces[i + 1], faces[i + 2]] = [faces[i + 2], faces[i + 1]];
  out.index.push(...faces);
}

/** A finger from `base`, along `dir`, bending towards `palm` at each of its three joints (radians). */
function finger(out: { pos: number[]; index: number[] }, base: V, dir: V, side: V, palm: V, lengths: readonly number[], r0: number, r1: number, bends: readonly number[]) {
  const sections: Section[] = [];
  let c = base, bend = 0;
  const total = lengths.reduce((a, b) => a + b, 0);
  let gone = 0;
  const at = (b: number): { d: V; n: V } => ({
    d: add(scale(dir, Math.cos(b)), palm, Math.sin(b)),
    n: add(scale(palm, Math.cos(b)), dir, -Math.sin(b)),
  });
  const ring = (r: number, b: number) => sections.push({ c, u: scale(side, r), v: scale(at(b).n, r * 0.92) });
  lengths.forEach((len, i) => {
    const before = bend;
    bend += bends[i];
    ring(r0 + (r1 - r0) * (gone / total) + (i > 0 ? 0.0004 : 0), (before + bend) / 2);
    const d = at(bend).d, last = i === lengths.length - 1;
    c = add(c, d, last ? len * 0.62 : len / 2); gone += last ? len * 0.62 : len / 2;
    ring(r0 + (r1 - r0) * (gone / total), bend);
    c = add(c, d, last ? len * 0.27 : len / 2); gone += last ? len * 0.27 : len / 2;
    if (last) { ring(r1 * 0.78, bend); c = add(c, d, len * 0.11); ring(r1 * 0.34, bend); }
  });
  tube(out, sections, 8);
}

const RAD = Math.PI / 180;

/**
 * A hand: the wrist at the origin, the fingers along +y, the palm facing +z.
 * `inner` is the side of the thumb along x (−1 or 1); `rest` 0 is open and
 * flat, 1 at ease (the fingers softly bent, a little together).
 */
export function handShape(inner: number, rest: number): Shape {
  const out = { pos: [] as number[], index: [] as number[] };
  const S: V = [1, 0, 0], N: V = [0, 0, 1];
  // The palm, from inside the cuff to the knuckles.
  const palm: [number, number, number, number, number][] = [
    // y, half-width, half-thickness, x, z
    [-0.022, 0.0200, 0.0150, 0, 0], [0.004, 0.0215, 0.0150, 0, 0], [0.022, 0.0290, 0.0160, 0.001, 0],
    [0.044, 0.0355, 0.0155, 0.001, 0], [0.066, 0.0375, 0.0122, 0, 0], [0.080, 0.0350, 0.0092, 0, 0.0005 + 0.001 * rest], [0.088, 0.0270, 0.0062, 0, 0.001],
  ];
  tube(out, palm.map(([y, w, t, x, z]) => ({ c: [x * inner, y, z] as V, u: scale(S, w), v: scale(N, t) })), 14, 2.5);
  // Index, middle, ring, little: across from the thumb's side.
  const F = [
    { x: 0.0275, y: 0.074, len: [0.031, 0.021, 0.018], r: 0.0092, turn: 5, soft: 0.8 },
    { x: 0.0095, y: 0.078, len: [0.034, 0.024, 0.019], r: 0.0095, turn: 1.2, soft: 0.95 },
    { x: -0.0085, y: 0.076, len: [0.031, 0.022, 0.018], r: 0.0091, turn: -2.4, soft: 1.1 },
    { x: -0.0255, y: 0.069, len: [0.024, 0.016, 0.015], r: 0.0080, turn: -7, soft: 1.25 },
  ];
  for (const f of F) {
    const a = f.turn * (1 - 0.65 * rest) * RAD * inner;
    const dir: V = [Math.sin(a), Math.cos(a), 0], side: V = [Math.cos(a), -Math.sin(a), 0];
    const b = [2 + 15 * rest * f.soft, 1.5 + 21 * rest * f.soft, 1 + 13 * rest * f.soft].map(d => d * RAD);
    finger(out, [f.x * inner, f.y, 0.0005], dir, side, N, f.len, f.r, f.r * 0.76, b);
  }
  // The thumb: from the heel of the hand, out and a little forward.
  const t = (38 - 14 * rest) * RAD;
  const dir: V = [Math.sin(t) * inner, Math.cos(t), 0], side: V = [Math.cos(t) * inner, -Math.sin(t), 0];
  finger(out, [0.0165 * inner, 0.016, 0.005 + 0.003 * rest], dir, side, N, [0.030, 0.024, 0.019], 0.0128, 0.0085, [8, 6 + 10 * rest, 4 + 8 * rest].map(d => d * RAD));
  return { pos: new Float32Array(out.pos), index: out.index };
}

/** A bare foot: the sole on y = 0, the toes along +z; `inner` is the side of the big toe. */
export function footShape(inner: number): Shape {
  const out = { pos: [] as number[], index: [] as number[] };
  // z, half-width, bottom, top, x
  const R: [number, number, number, number, number][] = [
    [-0.040, 0.0130, 0.010, 0.032, 0], [-0.033, 0.0230, 0.003, 0.050, 0], [-0.014, 0.0285, 0, 0.074, 0], [0.012, 0.0285, 0, 0.078, 0],
    [0.036, 0.0285, 0.001, 0.062, 0.001], [0.062, 0.0320, 0.001, 0.046, 0.002], [0.090, 0.0365, 0, 0.034, 0.002], [0.112, 0.0375, 0, 0.026, 0.001], [0.126, 0.0330, 0.002, 0.019, 0],
  ];
  tube(out, R.map(([z, w, lo, hi, x]) => ({ c: [x * inner, (lo + hi) / 2, z] as V, u: [w, 0, 0] as V, v: [0, (hi - lo) / 2, 0] as V })), 14, 2.3);
  const toes = [
    { x: 0.0245, z: 0.114, len: 0.036, r: 0.0118 }, { x: 0.0065, z: 0.117, len: 0.031, r: 0.0082 }, { x: -0.0075, z: 0.114, len: 0.028, r: 0.0077 },
    { x: -0.0200, z: 0.108, len: 0.025, r: 0.0072 }, { x: -0.0310, z: 0.100, len: 0.022, r: 0.0068 },
  ];
  for (const t of toes) {
    finger(out, [t.x * inner, t.r + 0.001, t.z], [0, 0, 1], [1, 0, 0], [0, -1, 0], [t.len * 0.45, t.len * 0.3, t.len * 0.25], t.r, t.r * 0.9, [0.04, 0.10, 0.06]);
  }
  return { pos: new Float32Array(out.pos), index: out.index };
}
