// What a phase of a breath does, read from the breath itself (fuller, emptier,
// or held), not from its label. No React, no browser APIs.

import type { PhaseDef } from '../data/types-breath';

export type PhaseKind = 'inhale' | 'exhale' | 'hold';

/**
 * What a phase is: inhale (the breath fills), exhale (it empties) or a pause
 * (it is held). Read from the phase's own breath, never from its label, so a
 * sounded exhale («μμμ…», «Ωμ», «Α», «ΟΥ», «ΧΑΜ») is an exhale like any other.
 */
export function phaseKind(ph: Pick<PhaseDef, 'armFrom' | 'armTo'>): PhaseKind {
  return ph.armTo > ph.armFrom ? 'inhale' : ph.armTo < ph.armFrom ? 'exhale' : 'hold';
}

/**
 * A phase that goes on the same way as the one before it, from where that one
 * stopped: the second, short inhale of a cyclic sigh. Its own name («Ξανά
 * εισπνοή») is shown, and it is still an inhale (colour, figure, vibration).
 * A pause is never a continuation, and the first phase has nothing before it.
 */
export function continuesPrevious(phases: Pick<PhaseDef, 'armFrom' | 'armTo'>[], i: number): boolean {
  if (i <= 0 || i >= phases.length) return false;
  const kind = phaseKind(phases[i]);
  return kind !== 'hold' && kind === phaseKind(phases[i - 1]) && phases[i].armFrom === phases[i - 1].armTo;
}

/**
 * The short vibration as phase `i` begins: the inhale and the exhale (sounded or
 * not) each have their own; the second, short inhale of a cyclic sigh a lighter
 * touch; a pause none.
 */
export function phaseVibration(phases: Pick<PhaseDef, 'armFrom' | 'armTo'>[], i: number): number | number[] | null {
  const ph = phases[i];
  if (!ph) return null;
  const kind = phaseKind(ph);
  if (kind === 'inhale') return continuesPrevious(phases, i) ? 25 : 55;
  if (kind === 'exhale') return [40, 60, 40];
  return null;
}

/** Slow at both ends, as a breath turns. */
export function easeInOutSine(x: number): number {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

/**
 * How full the breath is (0..1) when phase `i` has gone `progress` (0..1) of its
 * time: the breathing clock (components/BreathCanvas) and everything it drives.
 * Each phase starts and ends softly. Where a phase goes on from the one before
 * (the second inhale of a cyclic sigh), the breath does not stop at the join:
 * it passes it at the same speed, the two phases' rise over their time together,
 * so the two inhales read as one rise.
 */
export function armPosAt(phases: Pick<PhaseDef, 'dur' | 'armFrom' | 'armTo'>[], i: number, progress: number): number {
  const ph = phases[i];
  const x = Math.max(0, Math.min(1, progress));
  const span = ph.armTo - ph.armFrom;
  const joinsBefore = continuesPrevious(phases, i);
  const joinsAfter = continuesPrevious(phases, i + 1);
  if (!joinsBefore && !joinsAfter) return ph.armFrom + span * easeInOutSine(x);
  const joinSpeed = (a: typeof ph, b: typeof ph) => (b.armTo - a.armFrom) / (a.dur + b.dur);
  // Hermite: from armFrom to armTo, with the speed at each end (0 where the breath turns).
  const m0 = joinsBefore ? joinSpeed(phases[i - 1], ph) * ph.dur : 0;
  const m1 = joinsAfter ? joinSpeed(ph, phases[i + 1]) * ph.dur : 0;
  const x2 = x * x, x3 = x2 * x;
  const pos = (2 * x3 - 3 * x2 + 1) * ph.armFrom + (x3 - 2 * x2 + x) * m0 + (-2 * x3 + 3 * x2) * ph.armTo + (x3 - x2) * m1;
  return Math.max(Math.min(ph.armFrom, ph.armTo), Math.min(Math.max(ph.armFrom, ph.armTo), pos));
}

/** The second of the phase that is running now (1, 2, 3…), as the counter shows it: never past the phase's own length. */
export function phaseSecond(progress: number, durMs: number): number {
  const max = Math.max(1, Math.round(durMs / 1000));
  const p = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
  return Math.max(1, Math.min(max, Math.floor((p * durMs) / 1000) + 1));
}
