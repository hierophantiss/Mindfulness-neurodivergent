// "The first four steps" (the author, 22/12/2026): someone new meets the whole
// method in about three minutes, one small practice for each axis, in the
// method's order. No days, no score: a step lights when any practice of its
// axis has been done, and the whole goes away with the × or when it is over.
//
// Light data only (the end of every practice reads it): names and lengths are
// kept in step with the practices themselves by firstSteps.test.ts.

import type { Axis } from '../data/types';
import type { ActivityContextData } from '../contexts/ActivityTrackerContext';
import { showFirstWelcome } from './welcome';

type T = { el: string; en: string };

export interface FirstStep {
  axis: Axis;
  /** The axis, in the reader's words. */
  name: T;
  title: T;
  dur: T;
  path: string;
  ink: string;
}

export const FIRST_STEPS: FirstStep[] = [
  { axis: 'body', name: { el: 'Σώμα', en: 'Body' }, title: { el: 'Βύθιση στη Βαρύτητα', en: 'Sinking into Gravity' }, dur: { el: '20 δευτ.', en: '20 sec' }, path: '/practice/body/gravity-sink', ink: 'var(--axis-body-ink)' },
  { axis: 'breath', name: { el: 'Αναπνοή', en: 'Breath' }, title: { el: 'Ρυθμική Αναπνοή 5-5', en: 'Rhythmic Breathing 5-5' }, dur: { el: '1 λεπτό', en: '1 minute' }, path: '/practice/breath/breath-5-5?dose=rhythm-5-5', ink: 'var(--axis-breath-ink)' },
  // Soles, breath and a steady point together: it gathers the first two steps.
  { axis: 'attention', name: { el: 'Προσοχή', en: 'Attention' }, title: { el: 'Τριπλή Άγκυρα', en: 'Triple Anchor' }, dur: { el: '1 λεπτό', en: '1 minute' }, path: '/practice/focus/triple-anchor', ink: 'var(--axis-attention-ink)' },
  { axis: 'space', name: { el: 'Χώρος', en: 'Space' }, title: { el: 'Βλέμμα στο Μακρινό', en: 'Gazing into the Distance' }, dur: { el: '30 δευτ.', en: '30 sec' }, path: '/practice/space/far-gaze', ink: 'var(--axis-space-ink)' },
];

/** What counts as practising (reading, sounds and notes carry an axis too, but are not a step). */
const PRACTISED = new Set(['breath', 'grounding', 'movement', 'swaying', 'vocal', 'microdose']);

type Log = Pick<ActivityContextData, 'axis' | 'category'>;
const practisedOn = (logs: Log[], axis: Axis) => logs.filter(l => l.axis === axis && PRACTISED.has(l.category));

/** The axes practised so far. Stopping early counts: no practice has to be finished. */
export function stepsDone(logs: Log[]): Set<Axis> {
  return new Set(FIRST_STEPS.filter(s => practisedOn(logs, s.axis).length > 0).map(s => s.axis));
}

/** The step to do next, in the method's order; none when all four are done. */
export function nextStep(logs: Log[]): FirstStep | null {
  const done = stepsDone(logs);
  return FIRST_STEPS.find(s => !done.has(s.axis)) ?? null;
}

/**
 * At the end of a practice, for someone on their first steps: the next one, or
 * 'all' after the practice that lit the last of the four. Nothing for anyone else.
 */
export function stepAfter(logs: Log[], axis: string | undefined): FirstStep | 'all' | null {
  if (!showFirstWelcome()) return null;
  const next = nextStep(logs);
  if (!next) return practisedOn(logs, axis as Axis).length === 1 ? 'all' : null;
  return next.axis === axis ? null : next;
}
