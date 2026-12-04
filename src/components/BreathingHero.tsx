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
  isHumming?: boolean;
  patternId?: string;
  /** Colour of the current phase (inhale / hold / exhale). */
  color?: string;
  /** Paused during a practice: the water stays where the breath was, quietly. */
  paused?: boolean;
  /** Where the exhale leaves: the mouth where the practice says so, else the nose. */
  exhaleVia?: 'mouth' | 'nose';
}

export const PHASE_COLORS = {
  inhale: '#7dd3fc',
  hold: '#fcd34d',
  exhale: '#5eead4',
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
const AIR_TOP = 24;      // where the threads come in, just inside the top of the glass
const AIR_FLOOR = 292;   // where the exhale's threads fade, at the floor of the glass
const NOSTRIL = 1.7;     // from the middle of the nose to each nostril, on the stage
/** The sign on the meditator's chest, exactly as MeditatorFigure draws it (in its own units, before
 *  its 52-unit drop; a test keeps the two the same). The air passes behind it. */
export const MEDITATOR_SIGN_PATH = 'M144,205 C144,189 162,189 170,205 C178,221 196,221 196,205 C196,189 178,189 170,205 C162,221 144,221 144,205 Z';
const SIGN_EDGE = 8; // its dark outline, the widest of its strokes
/** The sign's box on the stage: its loops (170 ± 26, 205 ± 12) and half its dark outline. */
export const AIR_SIGN = {
  x: FIG_X + 170 * FIG_S, y: FIG_Y + (205 + 52) * FIG_S,
  halfW: (26 + SIGN_EDGE / 2) * FIG_S, halfH: (12 + SIGN_EDGE / 2) * FIG_S,
};
const SIGN_TRANSFORM = `translate(${FIG_X.toFixed(3)} ${(FIG_Y + 52 * FIG_S).toFixed(3)}) scale(${FIG_S.toFixed(5)})`;

type P = { x: number; y: number };
/** A thread: a smooth curve of one or more cubic pieces (start, then three points per piece),
 *  drawn with one of the air's gradients. */
export interface Thread { pts: P[]; grad: 'in' | 'out'; /** Its width, against the others of its way. */ width?: number }

const cubic = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
};
/** The thread as many short steps, with the length so far at each, so a light moves along it evenly. */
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

/** A point on a thread, `t` (0..1) of its length along it. */
export function threadPoint(th: Thread, t: number): P {
  const s = sampled(th);
  const at = Math.max(0, Math.min(1, t)) * s[s.length - 1].len;
  let i = 1;
  while (i < s.length - 1 && s[i].len < at) i++;
  const a = s[i - 1], b = s[i];
  const k = b.len > a.len ? (at - a.len) / (b.len - a.len) : 0;
  return { x: a.p.x + (b.p.x - a.p.x) * k, y: a.p.y + (b.p.y - a.p.y) * k };
}

/** The inhale's two threads: from the top of the glass, straight down, one to each nostril. They
 *  come down nearly upright and close, and meet the nostrils between the eyes, not across them. */
export const INHALE_THREADS: Thread[] = ([-1, 1] as const).map(s => ({ grad: 'in', pts: [
  { x: AIR_NOSE.x + s * 5, y: AIR_TOP }, { x: AIR_NOSE.x + s * 5, y: 90 },
  { x: AIR_NOSE.x + s * 2.2, y: 132 }, { x: AIR_NOSE.x + s * NOSTRIL, y: AIR_NOSE.y - 0.5 },
] }));

/**
 * The exhale's threads, straight down to the floor of the glass. Through the
 * nose: two thin ones from the nostrils, which part just enough to pass either
 * side of the sign on the chest, then go on down by the hands. Through the
 * mouth: one, thicker, down the middle, behind the sign (the sign stays on top)
 * and between the hands.
 */
export function exhaleThreads(via: 'mouth' | 'nose'): Thread[] {
  if (via === 'mouth') {
    const o = AIR_MOUTH;
    return [{ grad: 'out', width: 2.2, pts: [
      { x: o.x, y: o.y + 1.5 }, { x: o.x, y: 210 }, { x: o.x, y: 250 }, { x: o.x, y: AIR_FLOOR },
    ] }];
  }
  const o = AIR_NOSE, side = AIR_SIGN.halfW + 3.5; // clear of the sign, its dark edge and its glow
  const top = AIR_SIGN.y - AIR_SIGN.halfH - 3;           // beside the sign from here down
  return ([-1, 1] as const).map(s => ({ grad: 'out', width: 1.1, pts: [
    // a soft S from the nostril out to the side of the sign, then straight down
    { x: o.x + s * NOSTRIL, y: o.y + 1.5 }, { x: o.x + s * 2.5, y: o.y + 13 }, { x: o.x + s * side, y: top - 16 }, { x: o.x + s * side, y: top },
    { x: o.x + s * side, y: 235 }, { x: o.x + s * side, y: 265 }, { x: o.x + s * side, y: AIR_FLOOR },
  ] }));
}

const pathOf = (th: Thread) => {
  const f = (p: P) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  let d = `M ${f(th.pts[0])}`;
  for (let i = 1; i + 2 < th.pts.length; i += 3) d += ` C ${f(th.pts[i])} ${f(th.pts[i + 1])} ${f(th.pts[i + 2])}`;
  return d;
};

/**
 * The little lights on the threads, where they are now: `travel` is how far the
 * breath has gone (0..1, continuous through the two inhales of a cyclic sigh),
 * so they move with the breath and stand still when it is paused. They fade
 * at the ends of a thread and as the breath turns.
 */
export function airLights(threads: Thread[], travel: number): { x: number; y: number; o: number }[] {
  const tr = Math.max(0, Math.min(1, travel));
  const turn = Math.min(1, tr / 0.08, (1 - tr) / 0.1);
  if (turn <= 0) return [];
  const out: { x: number; y: number; o: number }[] = [];
  threads.forEach((th, i) => {
    for (let k = 0; k < 2; k++) {
      const u = (((tr * 1.6 + i * 0.23 + k * 0.5) % 1) + 1) % 1;
      const p = threadPoint(th, u);
      out.push({ x: p.x, y: p.y, o: Math.sin(Math.PI * u) * turn });
    }
  });
  return out;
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

/** The air's gradients, along each way it goes: faint where it comes from or fades out. */
function AirDefs({ via }: { via: 'mouth' | 'nose' }) {
  const o = via === 'mouth' ? AIR_MOUTH : AIR_NOSE;
  return (
    <>
      <linearGradient id="breath-airflow-in" gradientUnits="userSpaceOnUse" x1="0" y1={AIR_TOP} x2="0" y2={AIR_NOSE.y}>
        <stop offset="0%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="0" />
        <stop offset="30%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="0.75" />
        <stop offset="100%" style={{ stopColor: 'var(--breath-air-in)' }} stopOpacity="1" />
      </linearGradient>
      {/* Out: it leaves softly (barely over the face), then fades as it reaches the earth */}
      <linearGradient id="breath-airflow-out" gradientUnits="userSpaceOnUse" x1="0" y1={o.y} x2="0" y2={AIR_FLOOR}>
        <stop offset="0%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.35" />
        <stop offset="10%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="1" />
        <stop offset="65%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.8" />
        <stop offset="100%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0" />
      </linearGradient>
      {/* The exhale's soft light round its threads, so they read over the dark hoodie */}
      <filter id="breath-airflow-glow" x="-200%" y="-10%" width="500%" height="120%">
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
      {/* Where the air goes in or comes out: a small soft light at the nose or the mouth */}
      <radialGradient id="breath-airflow-spot">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
      </radialGradient>
    </>
  );
}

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

/** The threads of one way, and the lights on them while the breath moves. */
function AirWay({ threads, spot, on, moving, travel, still, ink, line }: {
  threads: Thread[]; spot: P; on: boolean; moving: boolean; travel: number; still: boolean; ink: string;
  /** The threads' width and strength; `glow` adds a soft light round them (the exhale, over the hoodie). */
  line: { width: number; opacity: number; glow?: boolean };
}) {
  const opacity = !on ? 0 : !moving ? 0.4 : still ? 0.7 : 1;
  const paths = (k: number) => threads.map((th, i) => (
    <path key={i} d={pathOf(th)} stroke={`url(#breath-airflow-${th.grad})`} strokeWidth={line.width * (th.width ?? 1) * k} />
  ));
  return (
    <g style={{ opacity, transition: still ? undefined : 'opacity 700ms ease' }}>
      {line.glow && (
        <g strokeOpacity={line.opacity * 0.7} fill="none" strokeLinecap="round" filter="url(#breath-airflow-glow)">{paths(2.6)}</g>
      )}
      <g strokeOpacity={line.opacity} fill="none" strokeLinecap="round" data-air-threads={threads.length}>{paths(1)}</g>
      <circle cx={spot.x} cy={spot.y} r="4.5" fill="url(#breath-airflow-spot)" style={{ color: ink }} opacity={moving ? 0.9 : 0.5} />
      {on && moving && !still && (
        <g style={{ fill: ink }}>
          {airLights(threads, travel).map((l, i) => (
            <g key={i} opacity={l.o.toFixed(3)}>
              <circle cx={l.x} cy={l.y} r="3.2" fillOpacity="0.12" />
              <circle cx={l.x} cy={l.y} r="1.3" fillOpacity="0.7" />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

/** The air of the breath: in from above, into the nose; out, straight down to the earth. */
function Air({ way, moving, travel, via, still }: AirProps) {
  return (
    <>
      <AirWay threads={INHALE_THREADS} spot={AIR_NOSE} on={way === 'in'} moving={moving} travel={travel} still={still} ink="var(--breath-air-in)" line={{ width: 0.9, opacity: 0.36 }} />
      <AirWay threads={exhaleThreads(via)} spot={via === 'mouth' ? AIR_MOUTH : AIR_NOSE} on={way === 'out'} moving={moving} travel={travel} still={still} ink="var(--breath-air-out)" line={{ width: 1, opacity: 0.6, glow: true }} />
    </>
  );
}

/**
 * The breathing guide: a glass of water. The circle keeps its size; the inhale
 * fills it from the bottom up (the figure sits on its floor, so the water passes
 * the lap and the belly first, then the chest, then the head), the exhale empties
 * it again, and a hold keeps it full or empty. The second of the phase stands
 * large and faint in the upper part of the glass, behind the water and the figure.
 * Paused, the water stays where it was. The air is drawn too: a few faint threads
 * from above into the nose on the inhale, and down towards the earth on the
 * exhale (from the mouth where the practice says so), with small lights moving
 * along them with the breath; a hold keeps them faint and still.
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
  isHumming,
  color: colorProp,
  paused = false,
  exhaleVia = 'nose',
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
            <stop offset="0%" stopColor="#7ca7d6" stopOpacity="0.02" />
            <stop offset="70%" stopColor="#7ca7d6" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#7ca7d6" stopOpacity="0.18" />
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
          <filter id="breath-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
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
          <circle cx={C} cy={C} r={R_GLASS} fill="none" stroke="#7ca7d6" strokeWidth="2.5" opacity="0.6" filter="url(#breath-glow)" />
        </g>
      </svg>

      {/* The figure, still, sitting on the floor of the glass, in front of the water */}
      <div className="absolute" style={{ left: '17%', top: '14.2%', width: '66%' }}>
        <MeditatorFigure
          showAxisSymbols="breath-focus"
          animationMode="breathing-exercise"
          dimmed={quiet}
          withEarth={false}
          breathPhase={breathPhase}
          durationMs={durationMs}
          hideBreathRing
          bare
        />
      </div>

      {/* The air over the hood and the face, to the nose and from it: in front of the figure */}
      {airWay && (
        <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden="true">
          <defs>
            <clipPath id="breath-airflow-front">{airClip(AIR_SPLIT, C + R_GLASS - AIR_SPLIT)}</clipPath>
            {/* The sign on the chest stays on top: the air passes behind its strokes */}
            <mask id="breath-airflow-sign" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="320">
              <rect x="0" y="0" width="320" height="320" fill="white" />
              <path d={MEDITATOR_SIGN_PATH} transform={SIGN_TRANSFORM} fill="none" stroke="black" strokeWidth={SIGN_EDGE + 1} strokeLinecap="round" strokeLinejoin="round" />
            </mask>
          </defs>
          <g opacity={quiet ? 0.7 : 1} clipPath="url(#breath-airflow-front)">
            <g mask="url(#breath-airflow-sign)" data-testid="breath-air-front"><Air {...air} /></g>
          </g>
        </svg>
      )}
    </div>
  );
}
