import React from 'react';
import { MeditatorFigure } from './MeditatorFigure';
import { phaseSecond } from '../lib/breathPhase';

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
}

export const PHASE_COLORS = {
  inhale: '#7dd3fc',
  hold: '#fcd34d',
  exhale: '#5eead4',
};

const C = 160;          // centre of the 320 × 320 stage
const R_GLASS = 144;    // the glass: always the same size
const COUNT_BASELINE = 130; // the second of the phase, large, in the upper part of the glass

/** How full the glass is, 0..1: empty before the start, otherwise the breath itself (also while paused). */
export function glassLevel(phaseIdx: number, armPos: number, paused = false): number {
  if ((phaseIdx === -1 && !paused) || !Number.isFinite(armPos)) return 0;
  return Math.max(0, Math.min(1, armPos));
}

/** The height of the water's surface on the stage: the bottom of the glass when empty, its top when full. */
export function glassSurfaceY(level: number): number {
  return C + R_GLASS - 2 * R_GLASS * level;
}

/**
 * The breathing guide: a glass of water. The circle keeps its size; the inhale
 * fills it from the bottom up (the figure sits on its floor, so the water passes
 * the lap and the belly first, then the chest, then the head), the exhale empties
 * it again, and a hold keeps it full or empty. The second of the phase stands
 * large and faint in the upper part of the glass, behind the water and the figure.
 * Paused, the water stays where it was.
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
}: BreathingHeroProps) {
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
    </div>
  );
}
