// The rhythmic small doses open the breathing guide itself (the glass circle,
// the air lines, the vase inside), in a short version, instead of a page of
// text and a timer (the author, 12/12/2026). The guide reads `?dose=<id>`:
// it runs that many breaths, ends by itself at the end of an exhale, and logs
// the practice under the dose's own id, so the check-in's counts go on as before.
//
// Light data only (no texts): the router, the catalogue and the guide read it.

export interface ShortBreath {
  /** The breathing pattern whose guide opens (data/breathPatterns.ts). */
  pattern: string;
  /** About how long; the guide turns it into whole breaths of the rhythm in use. */
  seconds?: number;
  /** Or an exact number of breaths (cyclic sighing: two or three). */
  cycles?: number;
  /** The address the dose had before, kept working (a redirect to the guide). */
  oldPage: string;
}

export const SHORT_BREATHS: Record<string, ShortBreath> = {
  'rhythm-5-5': { pattern: 'breath-5-5', seconds: 60, oldPage: 'rhythm-5-5' },
  'breath-4-2-7': { pattern: '4-2-7-1', seconds: 60, oldPage: 'breath-4-2-7' },
  'cyclic-sigh-short': { pattern: 'cyclic-sigh', cycles: 3, oldPage: 'cyclic-sigh-short' },
  'humming-vibration': { pattern: 'bhramari-humming', seconds: 60, oldPage: 'vocal-vibration' },
};

/** Where a rhythmic small dose opens: its guide, short. */
export const shortBreathPath = (doseId: string): string =>
  `/practice/breath/${SHORT_BREATHS[doseId].pattern}?dose=${doseId}`;

/** The dose whose old page this was (/practice/breath/<oldPage>), if any. */
export const doseOfOldPage = (page: string | undefined): string | undefined =>
  page ? Object.keys(SHORT_BREATHS).find(id => SHORT_BREATHS[id].oldPage === page) : undefined;

/** The short version a guide was opened in, if the dose belongs to that pattern. */
export function shortBreathFor(doseId: string | null | undefined, patternId: string): (ShortBreath & { dose: string }) | null {
  if (!doseId) return null;
  const s = SHORT_BREATHS[doseId];
  return s && s.pattern === patternId ? { ...s, dose: doseId } : null;
}

/** How many whole breaths the short version runs, for a cycle of this length. */
export function shortBreathCycles(s: Pick<ShortBreath, 'seconds' | 'cycles'>, cycleMs: number): number {
  if (s.cycles) return s.cycles;
  return Math.max(1, Math.round(((s.seconds || 60) * 1000) / Math.max(1000, cycleMs)));
}
