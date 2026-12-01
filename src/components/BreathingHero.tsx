import React from 'react';
import { MeditatorFigure } from './MeditatorFigure';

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
}

export const PHASE_COLORS = {
  inhale: '#7dd3fc',
  hold: '#fcd34d',
  exhale: '#5eead4',
};

const C = 160;          // centre of the 320 × 320 stage
const R_GLASS = 144;    // the glass: always the same size
const R_RING = 155;     // the ring that fills during each phase

/** How full the glass is, 0..1: empty before the start, otherwise the breath itself. */
export function glassLevel(phaseIdx: number, armPos: number): number {
  if (phaseIdx === -1 || !Number.isFinite(armPos)) return 0;
  return Math.max(0, Math.min(1, armPos));
}

/** The height of the water's surface on the stage: the bottom of the glass when empty, its top when full. */
export function glassSurfaceY(level: number): number {
  return C + R_GLASS - 2 * R_GLASS * level;
}

/**
 * The breathing guide: a glass of water. The circle keeps its size; the inhale
 * fills it from the bottom up (past the lap and the belly first, then the chest),
 * the exhale empties it again, and a hold keeps it full or empty. A thin ring
 * round it fills during every phase, so a hold is visible too. The figure sits
 * still, in front of the water.
 */
export function BreathingHero({
  phaseIdx,
  isInhale,
  isExhale,
  durationMs,
  className,
  armPos = 0,
  progress = 0,
  color: colorProp,
}: BreathingHeroProps) {
  const idle = phaseIdx === -1;
  const level = glassLevel(phaseIdx, armPos);
  const color = colorProp || (isInhale ? PHASE_COLORS.inhale : isExhale ? PHASE_COLORS.exhale : PHASE_COLORS.hold);
  const breathPhase = idle ? 'idle' : isInhale ? 'inhale' : isExhale ? 'exhale' : level > 0.5 ? 'hold' : 'rest';
  const surface = glassSurfaceY(level);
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
            <stop offset="0%" style={{ ...tint, stopColor: color }} stopOpacity="0.24" />
            <stop offset="100%" style={{ ...tint, stopColor: color }} stopOpacity="0.11" />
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
        <g opacity={idle ? 0.7 : 1} data-testid="breath-glass" data-level={level.toFixed(3)}>
          <circle cx={C} cy={C} r={R_GLASS} fill="url(#breath-disc)" clipPath="url(#breath-air)" />
          {level > 0.001 && (
            <g clipPath="url(#breath-glass)">
              <rect x={C - R_GLASS} y={surface} width={2 * R_GLASS} height={C + R_GLASS - surface} fill="url(#breath-water)" />
              {/* The surface: a still, level line, a little brighter than the water */}
              <line x1={C - R_GLASS} x2={C + R_GLASS} y1={surface} y2={surface} style={{ ...tint, stroke: color }} strokeOpacity="0.85" strokeWidth="1.5" />
            </g>
          )}
          <circle cx={C} cy={C} r={R_GLASS} fill="none" stroke="#7ca7d6" strokeWidth="2.5" opacity="0.6" filter="url(#breath-glow)" />
        </g>

        {/* Where you are in this phase */}
        {!idle && (
          <>
            <circle cx={C} cy={C} r={R_RING} fill="none" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="2" />
            <circle
              cx={C} cy={C} r={R_RING}
              fill="none"
              stroke={color}
              strokeOpacity="0.85"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - Math.max(0.001, Math.min(1, progress))}
              transform={`rotate(-90 ${C} ${C})`}
            />
          </>
        )}
      </svg>

      {/* The figure, in the proportions of the home page, still, in front of the water */}
      <div className="absolute" style={{ left: '21%', top: '9%', width: '58%' }}>
        <MeditatorFigure
          showAxisSymbols="breath-focus"
          animationMode="breathing-exercise"
          dimmed={idle}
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
