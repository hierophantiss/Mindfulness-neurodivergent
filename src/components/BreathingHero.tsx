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
const AIR_FLOOR = 282;   // where the exhale's threads fade, at the figure's floor

type P = { x: number; y: number };
type Thread = [P, P, P, P];

/** A point on a thread (a cubic curve), `t` of the way along it. */
export function threadPoint([a, b, c, d]: Thread, t: number): P {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
}

/** The inhale's threads: from above, straight down, gathering into the nose. */
export const INHALE_THREADS: Thread[] = [-11, 0, 11].map(dx => [
  { x: AIR_NOSE.x + dx, y: AIR_TOP },
  { x: AIR_NOSE.x + dx, y: 84 },
  { x: AIR_NOSE.x + dx * 0.4, y: 136 },
  { x: AIR_NOSE.x + dx * 0.08, y: AIR_NOSE.y - 0.5 },
]);

/** The exhale's threads: from the nose or the mouth, down towards the earth. */
export function exhaleThreads(via: 'mouth' | 'nose'): Thread[] {
  const o = via === 'mouth' ? AIR_MOUTH : AIR_NOSE;
  const lips = via === 'mouth' ? 2.4 : 1.2;
  return [-1, 0, 1].map(k => [
    { x: o.x + k * lips, y: o.y + 1.5 },
    { x: o.x + k * 3.5, y: o.y + 38 },
    { x: o.x + k * 13, y: o.y + 80 },
    { x: o.x + k * 21, y: AIR_FLOOR },
  ]);
}

const pathOf = ([a, b, c, d]: Thread) => `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} C ${b.x.toFixed(2)} ${b.y.toFixed(2)} ${c.x.toFixed(2)} ${c.y.toFixed(2)} ${d.x.toFixed(2)} ${d.y.toFixed(2)}`;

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
      {/* Out: it leaves softly (barely over the face), then fades towards the earth */}
      <linearGradient id="breath-airflow-out" gradientUnits="userSpaceOnUse" x1="0" y1={o.y} x2="0" y2={AIR_FLOOR}>
        <stop offset="0%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.15" />
        <stop offset="14%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.8" />
        <stop offset="55%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0.45" />
        <stop offset="100%" style={{ stopColor: 'var(--breath-air-out)' }} stopOpacity="0" />
      </linearGradient>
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
function AirWay({ threads, spot, on, moving, travel, still, ink, grad }: {
  threads: Thread[]; spot: P; on: boolean; moving: boolean; travel: number; still: boolean; ink: string; grad: string;
}) {
  const opacity = !on ? 0 : !moving ? 0.4 : still ? 0.7 : 1;
  return (
    <g style={{ opacity, transition: still ? undefined : 'opacity 700ms ease' }}>
      <g stroke={`url(#${grad})`} strokeWidth="0.85" strokeOpacity="0.28" fill="none" strokeLinecap="round">
        {threads.map((th, i) => <path key={i} d={pathOf(th)} />)}
      </g>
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

/** The air of the breath: in from above, into the nose; out, down towards the earth. */
function Air({ way, moving, travel, via, still }: AirProps) {
  return (
    <>
      <AirWay threads={INHALE_THREADS} spot={AIR_NOSE} on={way === 'in'} moving={moving} travel={travel} still={still} ink="var(--breath-air-in)" grad="breath-airflow-in" />
      <AirWay threads={exhaleThreads(via)} spot={via === 'mouth' ? AIR_MOUTH : AIR_NOSE} on={way === 'out'} moving={moving} travel={travel} still={still} ink="var(--breath-air-out)" grad="breath-airflow-out" />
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
          </defs>
          <g opacity={quiet ? 0.7 : 1} clipPath="url(#breath-airflow-front)"><Air {...air} /></g>
        </svg>
      )}
    </div>
  );
}
