// How the meditator (components/MeditatorFigure) follows the breath in an
// exercise: its own breath circle, and the glow of the sign on its chest.

export type MeditatorBreath = 'inhale' | 'hold' | 'exhale' | 'rest' | 'idle';

/** After the inhale (and in the hold that keeps it) the breath is full; after the exhale (and in the rest) empty. */
const isFull = (phase: MeditatorBreath) => phase === 'inhale' || phase === 'hold';

/**
 * The breath circle: wider with the inhale and the hold, narrower with the
 * exhale and the rest, its own size before the start. With less motion it keeps
 * its size and only brightens (full) or dims.
 */
export function circleLook(phase: MeditatorBreath, reduceMotion: boolean): { scale: number; opacity: number } {
  if (reduceMotion) return { scale: 1, opacity: isFull(phase) ? 0.9 : 0.5 };
  return { scale: phase === 'idle' ? 1 : isFull(phase) ? 1.08 : 0.92, opacity: 1 };
}

/** How brightly the sign on the chest glows, 0..1: full with a full breath, faint with an empty one. */
export function chestGlow(phase: MeditatorBreath): number {
  return isFull(phase) ? 1 : 0.2;
}
