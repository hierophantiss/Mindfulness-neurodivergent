// A gentle return on the home page: a skill learnt once and never practised
// again fades (all the more with ADHD), and the book is read forward, once.
// So, now and then, the line under the book brings back the practice of a
// chapter read some days ago: «Από παλιό κεφάλαιο: <practice> (Κεφ. 1) · 5 λεπτά».
//
// No new record: a chapter's `lastVisit` (the companion data, already on this
// device and in the backup) is the last time you were in it, so "last there at
// least REVISIT_AFTER_DAYS ago" also means "finished at least that long ago".
// No counts, no dates, no streaks: one practice, or nothing.

import type { CompanionChapterProgress } from '../data/types';
import { TRY_NOW_PRACTICE } from '../data/tryNow';
import { PRACTICE_CATALOG } from '../data/practiceCatalog';

type T = { el: string; en: string };

/** Days since you were last in a chapter before its practice comes back. */
export const REVISIT_AFTER_DAYS = 6;
/** How far into a chapter counts as "read" when it was not finished. */
export const READ_ENOUGH = 0.6;
/** A practice done within these last days is not brought back. */
export const RECENT_PRACTICE_DAYS = 3;

export interface Revisit {
  chapter: number;
  path: string;
  title: T;
  dur: T;
}

/**
 * The chapters with one practice of their own (the «Δοκίμασέ το τώρα» of
 * chapters 1–4), with the practice's name and length as the catalog has them.
 */
export const REVISIT_PRACTICES: Revisit[] = Object.entries(TRY_NOW_PRACTICE)
  .map(([n, p]) => {
    const item = PRACTICE_CATALOG.find(c => c.path === p.to);
    return item ? { chapter: Number(n), path: item.path, title: item.title, dur: item.dur } : null;
  })
  .filter((r): r is Revisit => r !== null)
  .sort((a, b) => a.chapter - b.chapter);

/** The local calendar day as a whole number (the same all day, +1 tomorrow). */
export function dayNumber(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

/** Whole calendar days from `iso` to `now` (local); NaN if `iso` is not a date. */
function daysSince(iso: string | undefined, now: Date): number {
  const t = iso ? new Date(iso) : null;
  if (!t || isNaN(t.getTime())) return NaN;
  return dayNumber(now) - dayNumber(t);
}

/** The ids a practice can be logged under: its own, and the page its link opens. */
const idsOf = (r: Revisit) => {
  const item = PRACTICE_CATALOG.find(c => c.path === r.path);
  return [item?.id, r.path.split('/').pop()].filter(Boolean) as string[];
};

export interface RevisitInput {
  completed: string[];
  progress: Record<number, CompanionChapterProgress> | undefined;
  /** The activity record (only itemId and timestamp are read). */
  logs: { itemId?: string; timestamp: string }[];
  /** The chapter the book card opens, when you are in the middle of it. */
  reading?: number | null;
  /** The practice that "Continue" would offer (never offered twice). */
  lastPracticePath?: string | null;
  now?: Date;
}

/** The chapters whose practice may come back today, in book order. */
export function eligibleRevisits({ completed, progress, logs, reading, lastPracticePath, now = new Date() }: RevisitInput): Revisit[] {
  const recent = new Set(
    logs.filter(l => l.itemId && daysSince(l.timestamp, now) < RECENT_PRACTICE_DAYS).map(l => l.itemId!),
  );
  return REVISIT_PRACTICES.filter(r => {
    const p = progress?.[r.chapter];
    const finished = completed.includes(String(r.chapter)) || !!p?.completed;
    if (!finished && ((p?.scrollPct || 0) < READ_ENOUGH || r.chapter === reading)) return false;
    // Without the day you were last there, it does not come back.
    if (!(daysSince(p?.lastVisit, now) >= REVISIT_AFTER_DAYS)) return false;
    if (r.path === lastPracticePath) return false;
    return !idsOf(r).some(id => recent.has(id));
  });
}

/**
 * The one practice to bring back today, or null. It takes the place of
 * "Continue: <last practice>" under the book: when there is no last practice,
 * every day (a different chapter each day); when there is one, every other day
 * (and the chapters still take turns).
 */
export function revisitToday(input: RevisitInput & { hasLastPractice: boolean }): Revisit | null {
  const list = eligibleRevisits(input);
  if (!list.length) return null;
  const day = dayNumber(input.now ?? new Date());
  if (!input.hasLastPractice) return list[day % list.length];
  if (day % 2 !== 0) return null;
  return list[Math.floor(day / 2) % list.length];
}
