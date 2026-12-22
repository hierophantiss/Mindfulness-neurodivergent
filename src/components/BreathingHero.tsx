import React from 'react';
import { MeditatorFigure } from './MeditatorFigure';
import { phaseSecond } from '../lib/breathPhase';
import { useAccessibility } from '../hooks/useAccessibility';

interface BreathingHeroProps {
  /** -1 before the start. */
  phaseIdx: number;
  isInhale: boolean;
  isExhale: boolean;
  isHold: boolean;
  durationMs: number;
  className?: string;
  /** How full the breath is, 0..1, straight from the breathing clock. */
  armPos?: number;
  /** How far the current phase has gone, 0..1. */
  progress?: number;
  /** Colour of the current phase (inhale / hold / exhale). */
  color?: string;
  /** Paused during a practice: the water stays where the breath was, quietly. */
  paused?: boolean;
  /** Where the exhale leaves: the mouth where the practice says so, else the nose. */
  exhaleVia?: 'mouth' | 'nose';
  /** One hand on the belly, one on the chest, rising with the breath (belly first). */
  hands?: boolean;
}

/** The colour of each phase: its word, its step in the cycle, the water (index.css). */
export const PHASE_COLORS = {
  inhale: 'var(--breath-phase-inhale)',
  hold: 'var(--breath-phase-pause)',
  exhale: 'var(--breath-phase-exhale)',
};

const C = 160;          // centre of the 320 × 320 stage
const R_GLASS = 144;    // the glass: always the same size
const COUNT_BASELINE = 130; // the second of the phase, large, in the upper part of the glass

// ── The air. The figure sits in the glass at 17% from the left, 14.2% from the
// top, 66% of its width; its own picture is 340 wide. Where its nose and mouth
// are on the stage (in the figure: x 170, and 195 / 204 from its top).
const FIG_X = 0.17 * 320, FIG_Y = 0.142 * 320, FIG_S = (0.66 * 320) / 340;
export const AIR_NOSE = { x: FIG_X + 170 * FIG_S, y: FIG_Y + 195 * FIG_S };
export const AIR_MOUTH = { x: FIG_X + 170 * FIG_S, y: FIG_Y + 204 * FIG_S };
/** The air above this line passes behind the number (which ends at its baseline);
 *  below it, over the hood, in front of the figure, down to the nose. */
const AIR_SPLIT = COUNT_BASELINE + 4;
const NOSTRIL = 1.7;     // from the middle of the nose to each nostril, on the stage
/** The strands keep this far inside the glass's rim. */
const AIR_INSET = 8;
/** Where the inhale's strands have gathered into one narrow stream: the top of the hood. */
const AIR_GATHER = 138;

type P = { x: number; y: number };
/** A strand of air: a smooth curve of one or more cubic pieces (start, then three points per piece). */
export interface Thread {
  pts: P[];
  grad: 'in' | 'out';
  /** Its width on the stage. */
  width: number;
  /** Where its shimmer is in its own slow wave, 0..1 (so the strands do not shimmer together). */
  phase: number;
}

/** A steady "random" number for strand `i` (the same on every frame and every device). */
const steady = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** The glass's inside, `inset` in from its rim, `dx` from the middle: its top and its floor. */
const glassTop = (dx: number, inset: number) => C - Math.sqrt(Math.max(0, (R_GLASS - inset) ** 2 - dx * dx));
const glassFloor = (dx: number, inset: number) => C + Math.sqrt(Math.max(0, (R_GLASS - inset) ** 2 - dx * dx));
/** `n` offsets from -half to half, a little closer together in the middle. */
const spread = (n: number, half: number) => Array.from({ length: n }, (_, i) => {
  const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
  return Math.sign(u) * Math.abs(u) ** 1.15 * half;
});

const cubic = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
};
/** The strand as many short steps, with the length so far at each, so a light moves along it evenly. */
const samples = new WeakMap<Thread, { p: P; len: number }[]>();
function sampled(th: Thread): { p: P; len: number }[] {
  let out = samples.get(th);
  if (out) return out;
  out = [{ p: th.pts[0], len: 0 }];
  for (let i = 0; i + 3 < th.pts.length; i += 3) {
    for (let k = 1; k <= 24; k++) {
      const p = cubic(th.pts[i], th.pts[i + 1], th.pts[i + 2], th.pts[i + 3], k / 24);
      const last = out[out.length - 1];
      out.push({ p, len: last.len + Math.hypot(p.x - last.p.x, p.y - last.p.y) });
    }
  }
  samples.set(th, out);
  return out;
}

/** A point on a strand, `t` (0..1) of its length along it. */
export function threadPoint(th: Thread, t: number): P {
  const s = sampled(th);
  const at = Math.max(0, Math.min(1, t)) * s[s.length - 1].len;
  let i = 1;
  while (i < s.length - 1 && s[i].len < at) i++;
  const a = s[i - 1], b = s[i];
  const k = b.len > a.len ? (at - a.len) / (b.len - a.len) : 0;
  return { x: a.p.x + (b.p.x - a.p.x) * k, y: a.p.y + (b.p.y - a.p.y) * k };
}

/**
 * The inhale: a funnel of fine strands of light, spread out just inside the
 * top of the glass, curving gently in and down, and gathering into the two
 * nostrils. They come down nearly upright at the end, so they meet the nose
 * between the eyes.
 */
export const INHALE_THREADS: Thread[] = spread(12, 78).map((dx, i) => {
  const side = dx < 0 ? -1 : 1;
  const top = glassTop(dx, AIR_INSET + 2 + steady(i, 1) * 8);
  // They gather into a narrow stream at the top of the hood, above the face, and come
  // down it together to the nostril on their side.
  const gather = { x: AIR_NOSE.x + side * (0.9 + Math.abs(dx / 78) * 1.4), y: AIR_GATHER };
  return {
    grad: 'in', width: 0.5 + steady(i, 2) * 0.35, phase: steady(i, 3),
    pts: [
      { x: C + dx, y: top },
      { x: C + dx * 1.04 + (steady(i, 4) - 0.5) * 6, y: top + 40 + steady(i, 5) * 12 },
      { x: C + dx * 0.06, y: AIR_GATHER - 20 - steady(i, 6) * 6 },
      gather,
      { x: gather.x, y: AIR_GATHER + 9 },
      { x: AIR_NOSE.x + side * NOSTRIL, y: AIR_NOSE.y - 9 },
      { x: AIR_NOSE.x + side * NOSTRIL, y: AIR_NOSE.y - 0.5 },
    ],
  };
});

/**
 * The exhale: the same, the other way: a funnel opening downwards from the
 * nose or the mouth, widening towards the floor of the glass (the earth) and
 * fading there. Through the nose a narrower bundle of finer strands, from the
 * nostrils; through the mouth a denser, wider one, a little thicker.
 */
const EXHALE = {
  nose: { n: 9, half: 48, width: 0.6, from: AIR_NOSE },
  mouth: { n: 13, half: 62, width: 0.8, from: AIR_MOUTH },
} as const;
const exhaleCache = new Map<'mouth' | 'nose', Thread[]>();
export function exhaleThreads(via: 'mouth' | 'nose'): Thread[] {
  const cached = exhaleCache.get(via);
  if (cached) return cached;
  const { n, half, width, from: o } = EXHALE[via];
  const threads: Thread[] = spread(n, half).map((dx, i) => {
    const k = dx / half; // -1 .. 1 across the bundle
    const floor = glassFloor(dx, AIR_INSET + 3 + steady(i + 40, 7) * 5);
    const start = via === 'mouth' ? { x: o.x + k * 2.6, y: o.y + 1.5 } : { x: o.x + Math.sign(k) * NOSTRIL, y: o.y + 1.5 };
    return {
      grad: 'out', width: width * (0.8 + steady(i + 40, 2) * 0.4), phase: steady(i + 40, 3),
      // A bell, the inhale's funnel upside down: close together past the chin, then
      // opening out, and coming down softly onto the floor.
      pts: [
        start,
        { x: o.x + dx * 0.05, y: o.y + 40 + steady(i + 40, 4) * 10 },
        { x: C + dx * 1.04 + (steady(i + 40, 5) - 0.5) * 5, y: floor - 44 - steady(i + 40, 6) * 10 },
        { x: C + dx, y: floor },
      ],
    };
  });
  exhaleCache.set(via, threads);
  return threads;
}

const pathCache = new WeakMap<Thread, string>();
const pathOf = (th: Thread) => {
  let d = pathCache.get(th);
  if (d) return d;
  const f = (p: P) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  d = `M ${f(th.pts[0])}`;
  for (let i = 1; i + 2 < th.pts.length; i += 3) d += ` C ${f(th.pts[i])} ${f(th.pts[i + 1])} ${f(th.pts[i + 2])}`;
  pathCache.set(th, d);
  return d;
};

/**
 * The small sparkles on the strands, where they are now: `travel` is how far
 * the breath has gone (0..1, continuous through the two inhales of a cyclic
 * sigh), so they move down with the breath and stand still when it is paused.
 * One on each strand, each at its own place; they fade at the ends of a strand
 * and as the breath turns.
 */
export function airLights(threads: Thread[], travel: number): { x: number; y: number; o: number }[] {
  const tr = Math.max(0, Math.min(1, travel));
  const turn = Math.min(1, tr / 0.08, (1 - tr) / 0.1);
  if (turn <= 0) return [];
  return threads.map(th => {
    const u = (((tr * 1.4 + th.phase) % 1) + 1) % 1;
    const p = threadPoint(th, u);
    return { x: p.x, y: p.y, o: Math.sin(Math.PI * u) * turn };
  });
}

/** How brightly a strand shows now: a slow, soft shimmer that moves with the breath (still when it is). */
export function strandShimmer(th: Thread, travel: number): number {
  return 0.72 + 0.28 * Math.sin(2 * Math.PI * (travel * 1.5 + th.phase));
}

/** How full the glass is, 0..1: empty before the start, otherwise the breath itself (also while paused). */
export function glassLevel(phaseIdx: number, armPos: number, paused = false): number {
  if ((phaseIdx === -1 && !paused) || !Number.isFinite(armPos)) return 0;
  return Math.max(0, Math.min(1, armPos));
}

/** The height of the water's surface on the stage: the bottom of the glass when empty, its top when full. */
export function glassSurfaceY(level: number): number {
  return C + R_GLASS - 2 * R_GLASS * level;
}

// ── The vase: the breath's way inside the body (as in the vase breathing of
// Dzogchen), one vessel from the nose down to the belly. Drawn in the figure's
// own coordinates (MeditatorFigure: 340 × 420; the nose at x 170, y 195, the
// sign on the chest at y 257, the hands at y 330–350, the legs to y 378).
/** Its right half, top to bottom: [half-width, y]. A soft rounded top between and
 *  just above the eyes (the sinuses, at the brows, where the air arrives at the
 *  face), a neck about as wide as the nose down over the nose, the mouth and the
 *  chin, through the throat; widening through the chest between the arms, widest
 *  at the belly, a round floor low over the lap. */
const VASE_HALF: [number, number][] = [
  [0, 170.5], [3.2, 171.7], [4.7, 174.6], [5.1, 179.5], [5.1, 190], [4.9, 198], [4.9, 206], [5.3, 213],
  [8.2, 221], [17, 231], [27, 245], [35, 260], [42, 280], [47, 302], [49.5, 324], [48, 343],
  [41, 357], [28, 367], [12, 371.4], [0, 372.5],
];
export const VASE_TOP = VASE_HALF[0][1];
export const VASE_BOTTOM = VASE_HALF[VASE_HALF.length - 1][1];
const VASE_AXIS = 170;
/** Where it is widest, and the middle the inner layers draw towards. */
const VASE_MID = 300;
/** Where the neck has opened into the chest (below the collar). */
const VASE_NECK_END = 232;
/** How soft the top of the light is as it rises and falls, in the figure's units. */
const VASE_FEATHER = 16;
/** The layers of the light, each a little narrower: their sum is a soft glow with no hard edge. */
const VASE_LAYERS = 12;

/** The vase's outline: `s` 1 is its own size, smaller draws it in towards its middle line. */
export function vaseOutline(s = 1): P[] {
  const pull = 1 - (1 - s) * 0.06; // a little shorter too, top and bottom
  const right = VASE_HALF.map(([w, y]) => ({ x: VASE_AXIS + w * s, y: VASE_MID + (y - VASE_MID) * pull }));
  const left = right.slice(1, -1).reverse().map(p => ({ x: 2 * VASE_AXIS - p.x, y: p.y }));
  return [...right, ...left];
}
/** A smooth closed path through the points (Catmull-Rom, as cubic pieces). */
function smoothClosed(pts: P[]): string {
  const n = pts.length, f = (p: P) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  let d = `M ${f(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${f(c1)} ${f(c2)} ${f(p2)}`;
  }
  return `${d} Z`;
}
const VASE_PATHS = Array.from({ length: VASE_LAYERS }, (_, k) => smoothClosed(vaseOutline(1 - (k / (VASE_LAYERS - 1)) * 0.75)));

/** The window over the vase's light, in the figure: from just above its cap (by the soft top) to its floor. */
const VASE_BOX = { x: VASE_AXIS - 58, y: VASE_TOP - VASE_FEATHER, w: 116, h: VASE_BOTTOM - VASE_TOP + VASE_FEATHER };
/** The same on the stage, in % of it (the hero is the 320 × 320 stage). */
const pct = (v: number) => `${((v / 320) * 100).toFixed(3)}%`;
const VASE_PLACE: React.CSSProperties = {
  left: pct(FIG_X + VASE_BOX.x * FIG_S), top: pct(FIG_Y + VASE_BOX.y * FIG_S),
  width: pct(VASE_BOX.w * FIG_S), height: pct(VASE_BOX.h * FIG_S),
};
/** How far down the window over the light has moved, 0..1 of its height: 1 empty, 0 full (the light reaches above the nose). */
export function vaseShift(level: number): number {
  return 1 - Math.max(0, Math.min(1, Number.isFinite(level) ? level : 0));
}
/**
 * The internal pulse waves travelling through the vase's breath channel:
 * downward from the sinuses into the belly on inhale (`way === 'in'`),
 * upward from the belly toward the nose/mouth on exhale (`way === 'out'`),
 * and absent on hold, pause, or phase turns. Zero `<circle>` elements — pure
 * smooth wave coordinates in the figure's units.
 */
const VASE_PULSE_SPAN_TOP = VASE_TOP - 32;
const VASE_PULSE_SPAN_BOT = VASE_BOTTOM + 32;
export function vasePulseWaves(way: 'in' | 'out' | null, travel: number): { y: number; o: number }[] {
  if (!way) return [];
  const tr = Math.max(0, Math.min(1, Number.isFinite(travel) ? travel : 0));
  const turn = Math.min(1, tr / 0.08, (1 - tr) / 0.08);
  if (turn <= 0) return [];
  const span = VASE_PULSE_SPAN_BOT - VASE_PULSE_SPAN_TOP;
  return [0, 0.5].map((offset) => {
    const u = (((tr * 1.45 + offset) % 1) + 1) % 1;
    const y = way === 'in' ? VASE_PULSE_SPAN_TOP + u * span : VASE_PULSE_SPAN_BOT - u * span;
    return { y, o: Math.sin(Math.PI * u) * turn };
  });
}
/** The window's soft top edge: clear above, full below. */
const VASE_EDGE = `linear-gradient(to bottom, transparent 0%, var(--color-ink) ${((VASE_FEATHER / VASE_BOX.h) * 100).toFixed(2)}%)`;
/** The sign on the chest, in the figure (MeditatorFigure draws it at y 205, moved down 52). */
const SIGN_D = 'M 144 257 C 144 241 162 241 170 257 C 178 273 196 273 196 257 C 196 241 178 241 170 257 C 162 273 144 273 144 257 Z';

/**
 * The vase's light: two pre-painted layers (inhale blue, exhale turquoise) that
 * crossfade by opacity alone, without repainting the paths on each frame. A hold
 * keeps the colour of the breath before it, still (the amber is the word's and the
 * number's alone; the author, 15/12). Soft layers of light, each a little narrower,
 * masked away from the chest's ∞ sign so its rainbow lines keep all their colour.
 */
const VaseLight = React.memo(function VaseLight({ tint, still }: { tint: 'inhale' | 'exhale'; still: boolean }) {
  const fade: React.CSSProperties = { transition: still ? undefined : 'opacity 700ms ease' };
  return (
    <svg viewBox={`${VASE_BOX.x} ${VASE_BOX.y} ${VASE_BOX.w} ${VASE_BOX.h}`} className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="breath-vase-fill" gradientUnits="userSpaceOnUse" x1="0" y1={VASE_TOP} x2="0" y2={VASE_BOTTOM}>
          {/* Pale blue through the face and the throat, cyan in the chest, a soft gold in the belly (gentler: the hands read as hands) */}
          <stop offset="0%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="0.78" />
          <stop offset="6%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="1" />
          <stop offset="24%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="1" />
          <stop offset="42%" style={{ stopColor: 'var(--breath-phase-inhale)' }} stopOpacity="0.92" />
          <stop offset="58%" style={{ stopColor: 'var(--breath-phase-inhale)' }} stopOpacity="0.82" />
          <stop offset="80%" style={{ stopColor: 'var(--breath-vase-warm)' }} stopOpacity="0.54" />
          <stop offset="100%" style={{ stopColor: 'var(--breath-vase-warm)' }} stopOpacity="0.54" />
        </linearGradient>
        {/* The neck, from the brows down through the throat: a little more light, so it reads through the face */}
        <linearGradient id="breath-vase-neck" gradientUnits="userSpaceOnUse" x1="0" y1={VASE_TOP} x2="0" y2={VASE_NECK_END}>
          <stop offset="0%" style={{ stopColor: 'var(--breath-phase-inhale)' }} stopOpacity="0.65" />
          <stop offset="12%" style={{ stopColor: 'var(--breath-phase-inhale)' }} stopOpacity="1" />
          <stop offset="70%" style={{ stopColor: 'var(--breath-phase-inhale)' }} stopOpacity="1" />
          <stop offset="100%" style={{ stopColor: 'var(--breath-phase-inhale)' }} stopOpacity="0" />
        </linearGradient>
        {/* Exhale: clear turquoise releasing upward from belly through throat and nose/mouth */}
        <linearGradient id="breath-vase-exhale" gradientUnits="userSpaceOnUse" x1="0" y1={VASE_TOP} x2="0" y2={VASE_BOTTOM}>
          <stop offset="0%" style={{ stopColor: 'var(--breath-phase-exhale)' }} stopOpacity="0.82" />
          <stop offset="18%" style={{ stopColor: 'var(--breath-phase-exhale)' }} stopOpacity="1" />
          <stop offset="52%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.88" />
          <stop offset="82%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.62" />
          <stop offset="100%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.48" />
        </linearGradient>
        {/* Everything but the sign's lines (light shows, dark hides) */}
        <mask id="breath-vase-sign" maskUnits="userSpaceOnUse" x={VASE_BOX.x - 10} y={VASE_BOX.y - 10} width={VASE_BOX.w + 20} height={VASE_BOX.h + 20}>
          <rect x={VASE_BOX.x - 10} y={VASE_BOX.y - 10} width={VASE_BOX.w + 20} height={VASE_BOX.h + 20} style={{ fill: 'var(--color-ink)' }} />
          <path d={SIGN_D} fill="none" style={{ stroke: 'var(--med-line)' }} strokeWidth="10" strokeLinejoin="round" />
        </mask>
      </defs>
      <g mask="url(#breath-vase-sign)">
        <g data-testid="breath-vase-fill-inhale" fill="url(#breath-vase-fill)" style={{ ...fade, opacity: tint === 'inhale' ? 1 : 0 }}>
          {VASE_PATHS.map((d, k) => <path key={k} d={d} fillOpacity={(0.05 + 0.065 * (k / (VASE_LAYERS - 1))).toFixed(3)} />)}
          <g fill="url(#breath-vase-neck)">
            {VASE_PATHS.map((d, k) => <path key={k} d={d} fillOpacity="0.14" />)}
          </g>
        </g>
        <g data-testid="breath-vase-fill-exhale" fill="url(#breath-vase-exhale)" style={{ ...fade, opacity: tint === 'exhale' ? 1 : 0 }}>
          {VASE_PATHS.map((d, k) => <path key={k} d={d} fillOpacity={(0.05 + 0.065 * (k / (VASE_LAYERS - 1))).toFixed(3)} />)}
        </g>
      </g>
    </svg>
  );
});

/**
 * The internal breath stream down and up the vase's central channel: always
 * visible along the nose-throat-chest-belly axis during inhale (blue downward
 * waves) and exhale (turquoise upward waves), clipped gently to the vase's own
 * contour and kept off the ∞ heart sign. Still during hold, pause, or less motion.
 */
const VaseFlow = React.memo(function VaseFlow({
  phase, moving, travel, still, quiet, swell,
}: {
  phase: 'inhale' | 'hold' | 'exhale'; moving: boolean; travel: number; still: boolean; quiet: boolean; swell: number;
}) {
  const activeWay = phase === 'inhale' ? 'in' : phase === 'exhale' ? 'out' : null;
  const on = activeWay !== null;
  const waves = on && moving && !still && !quiet ? vasePulseWaves(activeWay, travel) : [];
  const lineOpacity = !on ? 0 : quiet ? 0.32 : still ? 0.55 : moving ? 0.85 : 0.4;
  return (
    <div className="absolute pointer-events-none"
      style={{ ...VASE_PLACE, transform: `scaleX(${swell.toFixed(4)})`, willChange: 'transform' }}>
      <svg viewBox={`${VASE_BOX.x} ${VASE_BOX.y} ${VASE_BOX.w} ${VASE_BOX.h}`} className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true"
        data-testid="breath-vase-line" data-way={activeWay ?? 'hold'} style={{ opacity: lineOpacity, transition: still ? undefined : 'opacity 700ms ease' }}>
        <defs>
          <clipPath id="breath-vase-flow-clip" clipPathUnits="userSpaceOnUse">
            <path d={VASE_PATHS[0]} />
          </clipPath>
          <mask id="breath-vase-flow-sign" maskUnits="userSpaceOnUse" x={VASE_BOX.x - 10} y={VASE_BOX.y - 10} width={VASE_BOX.w + 20} height={VASE_BOX.h + 20}>
            <rect x={VASE_BOX.x - 10} y={VASE_BOX.y - 10} width={VASE_BOX.w + 20} height={VASE_BOX.h + 20} style={{ fill: 'var(--color-ink)' }} />
            <path d={SIGN_D} fill="none" style={{ stroke: 'var(--med-line)' }} strokeWidth="10" strokeLinejoin="round" />
          </mask>
          <linearGradient id="breath-vase-line-in" gradientUnits="userSpaceOnUse" x1="0" y1={VASE_TOP} x2="0" y2={VASE_BOTTOM}>
            <stop offset="0%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="0.25" />
            <stop offset="18%" style={{ stopColor: 'var(--breath-phase-inhale)' }} stopOpacity="0.95" />
            <stop offset="78%" style={{ stopColor: 'var(--breath-vase-warm)' }} stopOpacity="0.7" />
            <stop offset="100%" style={{ stopColor: 'var(--breath-vase-warm)' }} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="breath-vase-line-out" gradientUnits="userSpaceOnUse" x1="0" y1={VASE_TOP} x2="0" y2={VASE_BOTTOM}>
            <stop offset="0%" style={{ stopColor: 'var(--breath-phase-exhale)' }} stopOpacity="0.35" />
            <stop offset="18%" style={{ stopColor: 'var(--breath-phase-exhale)' }} stopOpacity="0.95" />
            <stop offset="82%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.65" />
            <stop offset="100%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="breath-vase-wave-in" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="0" />
            <stop offset="30%" style={{ stopColor: 'var(--breath-phase-inhale)' }} stopOpacity="0.38" />
            <stop offset="56%" style={{ stopColor: 'var(--breath-phase-inhale)' }} stopOpacity="0.95" />
            <stop offset="82%" style={{ stopColor: 'var(--breath-vase-warm)' }} stopOpacity="0.32" />
            <stop offset="100%" style={{ stopColor: 'var(--breath-vase-warm)' }} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="breath-vase-wave-out" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--breath-phase-exhale)' }} stopOpacity="0" />
            <stop offset="26%" style={{ stopColor: 'var(--breath-phase-exhale)' }} stopOpacity="0.38" />
            <stop offset="48%" style={{ stopColor: 'var(--breath-phase-exhale)' }} stopOpacity="0.95" />
            <stop offset="78%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.32" />
            <stop offset="100%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0" />
          </linearGradient>
        </defs>
        <g clipPath="url(#breath-vase-flow-clip)" mask="url(#breath-vase-flow-sign)">
          <line x1={VASE_AXIS} x2={VASE_AXIS} y1={VASE_TOP + 3} y2={VASE_BOTTOM - 6}
            stroke={activeWay === 'out' ? 'url(#breath-vase-line-out)' : 'url(#breath-vase-line-in)'}
            strokeWidth="0.9" strokeLinecap="round" strokeOpacity="0.52" />
          {waves.map((w, i) => {
            const grad = activeWay === 'out' ? 'url(#breath-vase-wave-out)' : 'url(#breath-vase-wave-in)';
            return (
              <g key={i} data-testid="breath-vase-wave" transform={`translate(0 ${w.y.toFixed(2)})`} opacity={w.o.toFixed(3)}>
                <rect x={VASE_AXIS - 52} y={-42} width={104} height={84} fill={grad} fillOpacity="0.32" />
                <rect x={VASE_AXIS - 2.4} y={-32} width={4.8} height={64} rx={2.4} fill={grad} fillOpacity="0.72" />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
});

/**
 * The vase: filled with light from the floor up as the breath comes in (the
 * belly first, then the chest, the throat, up to the nose), emptied from the top
 * down as it goes out; a hold keeps it, still, in the colour of the breath before it. Alongside it,
 * a continuous axial light channel glides downward during inhale and upward
 * during exhale so the breath's internal path stays legible from nose to belly.
 */
function Vase({
  level, phase, tint, moving, travel, still, quiet,
}: {
  level: number; phase: 'inhale' | 'hold' | 'exhale'; tint: 'inhale' | 'exhale'; moving: boolean; travel: number; still: boolean; quiet: boolean;
}) {
  const shift = vaseShift(level) * 100;
  const swell = still ? 1 : 1 + 0.05 * level;
  return (
    <>
      <div className="absolute pointer-events-none" data-testid="breath-vase" data-level={level.toFixed(3)} data-phase={phase}
        style={{ ...VASE_PLACE, opacity: quiet ? 0.7 : 1, transform: `translateY(${shift.toFixed(3)}%)`, willChange: 'transform', maskImage: VASE_EDGE, WebkitMaskImage: VASE_EDGE }}>
        <div className="absolute inset-0" data-testid="breath-vase-light"
          style={{ transform: `translateY(${(-shift).toFixed(3)}%) scaleX(${swell.toFixed(4)})`, willChange: 'transform' }}>
          <VaseLight tint={tint} still={still} />
        </div>
      </div>
      <VaseFlow phase={phase} moving={moving} travel={travel} still={still} quiet={quiet} swell={swell} />
    </>
  );
}

/** How far each hand has risen, 0..1, as the vase fills: the belly first, then the chest
 *  (from about the middle of the inhale); on the exhale they come down the same way back. */
export function handsRise(level: number): { belly: number; chest: number } {
  const l = Math.max(0, Math.min(1, Number.isFinite(level) ? level : 0));
  const ease = (t: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, t)))) / 2;
  return { belly: ease(l / 0.6), chest: ease((l - 0.45) / 0.55) };
}
/** How far up a hand goes at the top of the breath, in the figure's units (its picture is 340 wide). */
const HAND_LIFT = { belly: 5, chest: 3.2 };
/** The figure's own drawing: cover units, placed as MeditatorFigure places them. */
const COVER = 'translate(0 52) translate(66.8 61) scale(0.154)';
/** Where the left hand rests: flat on the ∞, over the heart, the fingers across the chest. */
const CHEST_HAND = 'translate(862 936) rotate(-90) scale(-1.05 1.05)';
/**
 * One hand, its back seen from the front (the palm on the body), in the cover's units: the
 * wrist at 0,0 and the fingers up, the thumb on the left. About 290 long (the face is
 * about 300 tall), 130 across the knuckles; the fingers together, the middle one the
 * longest, the thumb resting a little open.
 */
const HAND_BACK = 'M -50,0 C -64,-20 -86,-52 -100,-86 C -110,-108 -114,-128 -104,-140 C -94,-150 -82,-142 -78,-130 C -73,-116 -68,-104 -62,-94 C -60,-112 -63,-136 -62,-160 C -62,-200 -62,-236 -60,-256 C -58,-274 -32,-276 -28,-258 C -27,-292 6,-294 6,-270 C 8,-286 38,-284 38,-262 C 42,-252 64,-246 66,-228 C 68,-200 70,-170 68,-140 C 66,-100 60,-60 52,-26 C 50,-16 50,-8 50,0 Z';
/** Between the fingers, and the web of the thumb. */
const HAND_CREASES = [
  'M -28,-258 C -28,-226 -29,-196 -30,-166',
  'M 6,-270 C 6,-232 6,-200 5,-168',
  'M 38,-262 C 38,-228 38,-198 37,-166',
  'M -62,-94 C -56,-78 -50,-64 -44,-52',
];

function HandBack({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d={HAND_BACK} style={{ fill: 'var(--med-skin)' }} />
      {HAND_CREASES.map(d => <path key={d} d={d} fill="none" strokeWidth="7" opacity="0.55" />)}
    </g>
  );
}

/**
 * The two hands of «Χέρι στην Κοιλιά, Χέρι στο Στήθος». The right arm: the elbow a little
 * out at the side, the sleeve across to the belly, the hand flat on it, the fingers
 * towards the middle, the thumb up towards the ribs. The left arm: the elbow out at the
 * side, the sleeve up and in, the palm flat on the ∞, over the heart (only here may a hand
 * cover the sign; its colours glow around the hand, so it is still felt), the fingers
 * across towards the other side, the thumb up (the author, 12/12). They rise a
 * little as the vase fills, the belly hand first; with less motion they stay still. Drawn
 * over the figure, under the vase's light.
 */
const Hands = React.memo(function Hands({ belly, chest }: { belly: number; chest: number }) {
  const line = { stroke: 'var(--med-line)', strokeWidth: 12, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <div className="absolute pointer-events-none"
      style={{ left: '17%', top: '14.2%', width: '66%' }} data-testid="breath-hands">
      <svg viewBox="0 0 340 420" width="100%" className="block h-auto overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="breath-hands-sleeve" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: 'var(--med-hoodie-top)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--med-hoodie-bottom)' }} />
          </linearGradient>
          {/* The sign's colours, across the hand from the fingertips to the wrist, as on the ∞ */}
          <linearGradient id="breath-hands-sign" x1="0%" y1="0%" x2="0%" y2="100%">
            {[1, 2, 3, 4, 5, 6].map((n, i) => <stop key={n} offset={`${i * 20}%`} style={{ stopColor: `var(--med-sign-${n})` }} />)}
          </linearGradient>
          <filter id="breath-hands-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="26" />
          </filter>
        </defs>
        {/* The right arm (on the viewer's left): the hand on the belly */}
        <g data-testid="breath-hand-belly" data-rise={belly.toFixed(3)} transform={`translate(0 ${(-HAND_LIFT.belly * belly).toFixed(3)})`}>
          <g transform={COVER} {...line}>
            <HandBack transform="translate(504 1295) rotate(90) scale(1.05)" />
            {/* the sleeve of the forearm, over the wrist; the elbow a little out of the body's line */}
            <path d="M 518,1235 L 522,1353 C 450,1362 370,1390 320,1410 C 276,1416 240,1390 240,1356 C 240,1326 262,1306 292,1296 C 364,1270 440,1250 518,1235 Z" fill="url(#breath-hands-sleeve)" />
            <path d="M 496,1243 C 504,1279 506,1315 502,1353" fill="none" strokeWidth="8" opacity="0.55" />
          </g>
        </g>
        {/* The left arm (on the viewer's right): the hand on the chest, beside the sign */}
        <g data-testid="breath-hand-chest" data-rise={chest.toFixed(3)} transform={`translate(0 ${(-HAND_LIFT.chest * chest).toFixed(3)})`}>
          <g transform={COVER} {...line}>
            {/* the upper arm, down from the shoulder and a little out to the elbow */}
            <path d="M 1010,812 C 1060,830 1096,910 1114,1010 C 1130,1110 1160,1220 1176,1300 L 1080,1340 C 1040,1250 990,1130 950,980 C 944,940 940,900 938,862 C 960,840 984,822 1010,812 Z" fill="url(#breath-hands-sleeve)" stroke="none" />
            <path d="M 938,862 C 940,900 944,940 950,980 C 990,1130 1040,1250 1080,1340" fill="none" />
            <path d="M 1064,836 C 1090,884 1104,944 1114,1010 C 1130,1110 1160,1220 1176,1300" fill="none" />
            {/* the ∞ still felt under the palm: its colours glow around the hand */}
            <path d={HAND_BACK} transform={CHEST_HAND} fill="url(#breath-hands-sign)" stroke="url(#breath-hands-sign)" strokeWidth="70" opacity="1" filter="url(#breath-hands-glow)" />
            <HandBack transform={CHEST_HAND} />
            {/* the sleeve of the forearm, from the elbow at the side up and in to the wrist */}
            <path d="M 856,878 C 930,884 1010,930 1070,1010 C 1120,1080 1160,1180 1170,1260 C 1176,1320 1140,1360 1100,1362 C 1064,1364 1040,1340 1034,1310 C 1010,1210 960,1100 862,994 Z" fill="url(#breath-hands-sleeve)" />
            <path d="M 880,884 C 888,920 890,958 884,998" fill="none" strokeWidth="8" opacity="0.55" />
          </g>
        </g>
      </svg>
    </div>
  );
});

/** The air's gradients, along each way it goes: faint where it comes from or fades out. */
const AirDefs = React.memo(function AirDefs({ via }: { via: 'mouth' | 'nose' }) {
  const o = EXHALE[via].from;
  return (
    <>
      {/* In: faint where it comes in at the top of the glass, brighter as it gathers, softer over the face */}
      <linearGradient id="breath-airflow-in" gradientUnits="userSpaceOnUse" x1="0" y1={C - R_GLASS + AIR_INSET} x2="0" y2={AIR_NOSE.y}>
        <stop offset="0%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="0" />
        <stop offset="20%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="0.6" />
        <stop offset="75%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="0.9" />
        <stop offset="100%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="0.7" />
      </linearGradient>
      {/* Out: it leaves softly, then fades as it reaches the floor of the glass */}
      <linearGradient id="breath-airflow-out" gradientUnits="userSpaceOnUse" x1="0" y1={o.y} x2="0" y2={C + R_GLASS - AIR_INSET}>
        <stop offset="0%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.5" />
        <stop offset="12%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="1" />
        <stop offset="72%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.75" />
        <stop offset="100%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0" />
      </linearGradient>
      {/* Where the air goes in or comes out: a small soft light at the nose or the mouth */}
      <radialGradient id="breath-airflow-spot">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
      </radialGradient>
    </>
  );
});

interface AirProps {
  /** Which way the air goes now (a hold keeps the last way, still); none before the start. */
  way: 'in' | 'out' | null;
  /** Inhaling or exhaling (not a hold). */
  moving: boolean;
  /** How far the breath has gone this way, 0..1. */
  travel: number;
  via: 'mouth' | 'nose';
  /** Less motion: the paths alone, still. */
  still: boolean;
}

/** The strands of one way, and the sparkles on them while the breath moves. */
function AirWay({ threads, spot, on, moving, travel, still, ink, strength }: {
  threads: Thread[]; spot: P; on: boolean; moving: boolean; travel: number; still: boolean; ink: string;
  /** How strongly the strands show (the exhale's read a little more, over the hoodie). */
  strength: number;
}) {
  const opacity = !on ? 0 : !moving ? 0.4 : still ? 0.7 : 1;
  return (
    <g style={{ opacity, transition: still ? undefined : 'opacity 700ms ease' }}>
      <g fill="none" strokeLinecap="round" data-air-threads={threads.length}>
        {threads.map((th, i) => (
          <path key={i} d={pathOf(th)} stroke={`url(#breath-airflow-${th.grad})`} strokeWidth={th.width}
            strokeOpacity={(strength * (still ? 0.85 : strandShimmer(th, travel))).toFixed(3)} />
        ))}
      </g>
      <circle cx={spot.x} cy={spot.y} r="4.5" fill="url(#breath-airflow-spot)" style={{ color: ink }} opacity={moving ? 0.9 : 0.5} />
      {on && moving && !still && (
        <g style={{ fill: ink }}>
          {airLights(threads, travel).map((l, i) => (
            <g key={i} opacity={l.o.toFixed(3)}>
              <circle cx={l.x} cy={l.y} r="2.6" fillOpacity="0.14" />
              <circle cx={l.x} cy={l.y} r="0.95" fillOpacity="0.85" />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

/** The air of the breath: in, a funnel from above into the nose; out, a funnel down to the earth. */
function Air({ way, moving, travel, via, still }: AirProps) {
  return (
    <>
      <AirWay threads={INHALE_THREADS} spot={AIR_NOSE} on={way === 'in'} moving={moving} travel={travel} still={still} ink="var(--breath-air-in)" strength={0.5} />
      <AirWay threads={exhaleThreads(via)} spot={EXHALE[via].from} on={way === 'out'} moving={moving} travel={travel} still={still} ink="var(--breath-air-out)" strength={0.66} />
    </>
  );
}

/** The glass's rim and its glow (see BreathingHero). */
const GlassRim = React.memo(function GlassRim({ quiet }: { quiet: boolean }) {
  return (
    <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" style={{ willChange: 'transform' }} aria-hidden="true">
      <defs>
        <filter id="breath-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g opacity={quiet ? 0.7 : 1}>
        <circle cx={C} cy={C} r={R_GLASS} fill="none" stroke="var(--breath-glass)" strokeWidth="2.5" opacity="0.6" filter="url(#breath-glow)" />
      </g>
    </svg>
  );
});

/**
 * The breathing guide: a glass of water. The circle keeps its size; the inhale
 * fills it from the bottom up (the figure sits on its floor, so the water passes
 * the lap and the belly first, then the chest, then the head), the exhale empties
 * it again, and a hold keeps it full or empty. The second of the phase stands
 * large and faint in the upper part of the glass, behind the water and the figure.
 * Paused, the water stays where it was. The air is drawn too: on the inhale a
 * funnel of fine strands of light from the top of the glass into the nose; on
 * the exhale a funnel opening down from the nose (or the mouth, where the
 * practice says so) to the floor of the glass; small sparkles move along them
 * with the breath, and a hold keeps them faint and still.
 */
export function BreathingHero({
  phaseIdx,
  isInhale,
  isExhale,
  isHold,
  durationMs,
  className,
  armPos = 0,
  progress = 0,
  color: colorProp,
  paused = false,
  exhaleVia = 'nose',
  hands = false,
}: BreathingHeroProps) {
  const { reduceMotion } = useAccessibility();
  const idle = phaseIdx === -1 && !paused;
  const quiet = idle || paused;
  const level = glassLevel(phaseIdx, armPos, paused);
  const color = colorProp || (isInhale ? PHASE_COLORS.inhale : isExhale ? PHASE_COLORS.exhale : PHASE_COLORS.hold);
  // A hold keeps the water of the breath that filled it; the amber is the word's (and the number's) alone.
  const water = isHold && !isInhale && !isExhale ? PHASE_COLORS.inhale : color;
  const breathPhase = quiet ? 'idle' : isInhale ? 'inhale' : isExhale ? 'exhale' : level > 0.5 ? 'hold' : 'rest';
  const surface = glassSurfaceY(level);
  // The second of the phase, in the ink (it reads the same over the empty and the full glass,
  // and no amber muddies the water in a hold). The humming practices count too: without
  // the ring, the number is their one cue of time.
  const second = !quiet ? phaseSecond(progress, durationMs) : null;
  // The colour changes softly from one phase to the next; the level itself follows the clock.
  const tint: React.CSSProperties = { transition: 'fill 700ms ease, stroke 700ms ease, stop-color 700ms ease' };
  // The air: in while the glass fills, out while it empties; a hold keeps the way it came.
  const airWay = idle ? null : isInhale ? 'in' : isExhale ? 'out' : level > 0.5 ? 'in' : 'out';
  const air: AirProps = { way: airWay, moving: isInhale || isExhale, travel: isInhale ? level : 1 - level, via: exhaleVia, still: reduceMotion };
  const airClip = (y: number, h: number) => <rect x={C - R_GLASS} y={y} width={2 * R_GLASS} height={h} />;

  return (
    <div className={`relative w-full h-full ${className || ''}`}>
      <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id="breath-disc" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--breath-glass)" stopOpacity="0.02" />
            <stop offset="70%" stopColor="var(--breath-glass)" stopOpacity="0.08" />
            <stop offset="100%" stopColor="var(--breath-glass)" stopOpacity="0.18" />
          </radialGradient>
          {/* The water: a little lighter just under the surface, deeper below. */}
          <linearGradient id="breath-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ ...tint, stopColor: water }} stopOpacity="0.24" />
            <stop offset="100%" style={{ ...tint, stopColor: water }} stopOpacity="0.11" />
          </linearGradient>
          {/* The empty part of the glass: above the surface */}
          <clipPath id="breath-air">
            <rect x={C - R_GLASS} y={C - R_GLASS} width={2 * R_GLASS} height={Math.max(0, surface - (C - R_GLASS))} />
          </clipPath>
          <clipPath id="breath-glass">
            <circle cx={C} cy={C} r={R_GLASS - 1} />
          </clipPath>
          {/* The air above the head, behind the number */}
          <clipPath id="breath-airflow-back">{airClip(C - R_GLASS, AIR_SPLIT - (C - R_GLASS))}</clipPath>
          <AirDefs via={exhaleVia} />
        </defs>

        {/* The glass, and the breath in it */}
        <g opacity={quiet ? 0.7 : 1} data-testid="breath-glass" data-level={level.toFixed(3)}>
          <circle cx={C} cy={C} r={R_GLASS} fill="url(#breath-disc)" clipPath="url(#breath-air)" />
          {level > 0.001 && (
            <g clipPath="url(#breath-glass)">
              <rect x={C - R_GLASS} y={surface} width={2 * R_GLASS} height={C + R_GLASS - surface} fill="url(#breath-water)" />
              {/* The surface: a still, level line, a little brighter than the water */}
              <line x1={C - R_GLASS} x2={C + R_GLASS} y1={surface} y2={surface} style={{ ...tint, stroke: water }} strokeOpacity="0.85" strokeWidth="1.5" />
            </g>
          )}
          {airWay && (
            <g clipPath="url(#breath-glass)" data-testid="breath-air" data-way={airWay} data-moving={air.moving ? 'true' : 'false'} data-via={exhaleVia}>
              <g clipPath="url(#breath-airflow-back)"><Air {...air} /></g>
            </g>
          )}
          {second !== null && (
            <text
              data-testid="breath-count"
              x={C}
              y={COUNT_BASELINE}
              textAnchor="middle"
              fontSize="140"
              style={{ fill: 'var(--color-ink)', fontFamily: 'var(--font-sans)', fontWeight: 400, fontVariantNumeric: 'tabular-nums' }}
              fillOpacity="0.2"
            >
              {second}
            </text>
          )}
        </g>
      </svg>

      {/* The rim of the glass with its soft glow: it never changes, so it is a
          picture of its own (its own layer), drawn once. In the same picture as
          the water, its blur was drawn again on every frame. */}
      <GlassRim quiet={quiet} />

      {/* The figure, sitting on the floor of the glass, in front of the water: the trunk opens and
          the shoulders rise with the breath (still with less motion). Not dimmed before the start or
          in a pause: the empty glass says it, and the sign keeps its colours. */}
      <div className="absolute" data-testid="breath-body" style={{ left: '17%', top: '14.2%', width: '66%', '--breath-full': (reduceMotion ? 0 : level).toFixed(3) } as React.CSSProperties}>
        <MeditatorFigure
          showAxisSymbols="breath-focus"
          animationMode="breathing-exercise"
          breathes
          withEarth={false}
          breathPhase={breathPhase}
          durationMs={durationMs}
          hideBreathRing
          bare
          handsFree={hands}
        />
      </div>

      {/* One hand on the belly, one on the chest: they rise with the vase (still with less motion) */}
      {hands && (() => {
        const rise = reduceMotion || idle ? { belly: 0, chest: 0 } : handsRise(level);
        return <Hands belly={rise.belly} chest={rise.chest} />;
      })()}

      {/* The vase inside the figure: over it, under the air */}
      {!idle && (() => {
        const vasePhase: 'inhale' | 'hold' | 'exhale' = isInhale ? 'inhale' : isExhale ? 'exhale' : level > 0.5 ? 'hold' : 'exhale';
        // A hold keeps the colour of the breath before it: blue when full, turquoise when empty.
        const vaseTint: 'inhale' | 'exhale' = isInhale ? 'inhale' : isExhale ? 'exhale' : level > 0.5 ? 'inhale' : 'exhale';
        return <Vase level={level} phase={vasePhase} tint={vaseTint} moving={air.moving} travel={air.travel} still={reduceMotion} quiet={quiet} />;
      })()}

      {/* In front of the figure: the vase's faint edge, and the air over the hood and the
          face, to the nose and from it (over the figure and its sign) */}
      {!idle && (
        <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden="true">
          <defs>
            <clipPath id="breath-airflow-front">{airClip(AIR_SPLIT, C + R_GLASS - AIR_SPLIT)}</clipPath>
          </defs>
          {/* The vessel itself: only a breath of an edge */}
          <path d={VASE_PATHS[0]} transform={`translate(${FIG_X} ${FIG_Y}) scale(${FIG_S})`} fill="none"
            style={{ stroke: 'var(--breath-air-in)' }} strokeOpacity={quiet ? 0.07 : 0.1} strokeWidth="0.8" />
          {airWay && (
            <g opacity={quiet ? 0.7 : 1} clipPath="url(#breath-glass)">
              <g clipPath="url(#breath-airflow-front)" data-testid="breath-air-front"><Air {...air} /></g>
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
