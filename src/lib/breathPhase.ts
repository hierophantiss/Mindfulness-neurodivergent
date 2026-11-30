// What a phase of a breath does, read from the breath itself (fuller, emptier,
// or held), not from its label. No React, no browser APIs.

import type { PhaseDef } from '../data/types-breath';

export type PhaseKind = 'inhale' | 'exhale' | 'hold';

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
