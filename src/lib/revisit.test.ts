import { describe, it, expect } from 'vitest';
import { REVISIT_PRACTICES, eligibleRevisits, revisitToday, dayNumber, REVISIT_AFTER_DAYS } from './revisit';
import { TRY_NOW_PRACTICE } from '../data/tryNow';
import type { CompanionChapterProgress } from '../data/types';

const NOW = new Date(2026, 11, 6, 10, 0); // a local morning
const daysAgo = (n: number) => { const d = new Date(NOW); d.setDate(d.getDate() - n); return d.toISOString(); };
const read = (lastVisit: string, extra: Partial<CompanionChapterProgress> = {}): CompanionChapterProgress =>
  ({ scrollPct: 1, timeSpent: 0, lastVisit, completed: true, visits: 1, ...extra });
const base = { completed: [] as string[], logs: [] as { itemId?: string; timestamp: string }[], now: NOW };

describe('the practices that can come back', () => {
  it('are the chapters with one practice of their own, by the name and length of the catalog', () => {
    expect(REVISIT_PRACTICES.map(r => r.chapter)).toEqual([1, 2, 3, 4]);
    for (const r of REVISIT_PRACTICES) {
      expect(r.path).toBe(TRY_NOW_PRACTICE[r.chapter].to);
      expect(r.title).toEqual(TRY_NOW_PRACTICE[r.chapter].title);
      expect(r.dur.el).toMatch(/λεπτ/);
      expect(r.dur.en).toMatch(/min/);
    }
  });
});

describe('which chapters are eligible', () => {
  it('none for someone new', () => {
    expect(eligibleRevisits({ ...base, progress: {} })).toEqual([]);
    expect(revisitToday({ ...base, progress: undefined, hasLastPractice: false })).toBeNull();
    expect(revisitToday({ ...base, progress: {}, hasLastPractice: true })).toBeNull();
  });

  it('a chapter finished at least six days ago, not one read this week', () => {
    for (const [ago, ok] of [[0, false], [1, false], [REVISIT_AFTER_DAYS - 1, false], [REVISIT_AFTER_DAYS, true], [10, true], [90, true]] as const) {
      const list = eligibleRevisits({ ...base, progress: { 1: read(daysAgo(ago)) } });
      expect(list.map(r => r.chapter), `${ago} days ago`).toEqual(ok ? [1] : []);
    }
  });

  it('finished by the book list counts too; only opened does not', () => {
    const opened = { 2: read(daysAgo(10), { scrollPct: 0.1, completed: false }) };
    expect(eligibleRevisits({ ...base, progress: opened })).toEqual([]);
    expect(eligibleRevisits({ ...base, completed: ['2'], progress: opened }).map(r => r.chapter)).toEqual([2]);
  });

  it('read substantially counts, unless it is the chapter you are in the middle of', () => {
    const most = { 3: read(daysAgo(8), { scrollPct: 0.7, completed: false }) };
    expect(eligibleRevisits({ ...base, progress: most }).map(r => r.chapter)).toEqual([3]);
    expect(eligibleRevisits({ ...base, progress: most, reading: 3 })).toEqual([]);
  });

  it('no date, no return (a chapter marked done with no visit kept)', () => {
    expect(eligibleRevisits({ ...base, completed: ['1', '2', '3', '4'], progress: {} })).toEqual([]);
    expect(eligibleRevisits({ ...base, progress: { 1: read('not a date') } })).toEqual([]);
  });

  it('chapters without a practice of their own never come back', () => {
    const progress = Object.fromEntries([5, 6, 7, 8, 9, 10, 11].map(n => [n, read(daysAgo(20))]));
    expect(eligibleRevisits({ ...base, progress })).toEqual([]);
  });

  it('not the practice just done, nor the one "Continue" offers', () => {
    const progress = { 1: read(daysAgo(10)), 2: read(daysAgo(10)) };
    const g = { itemId: 'grounding-scan', timestamp: daysAgo(1) };
    expect(eligibleRevisits({ ...base, progress, logs: [g] }).map(r => r.chapter)).toEqual([2]);
    // done a week ago: it may come back
    expect(eligibleRevisits({ ...base, progress, logs: [{ ...g, timestamp: daysAgo(7) }] }).map(r => r.chapter)).toEqual([1, 2]);
    // the page's own id (the soft-eyes page is opened by the "open-presence" dose)
    const p4 = { 4: read(daysAgo(10)) };
    expect(eligibleRevisits({ ...base, progress: p4, logs: [{ itemId: 'soft-eyes', timestamp: daysAgo(0) }] })).toEqual([]);
    expect(eligibleRevisits({ ...base, progress: p4, logs: [{ itemId: 'open-presence', timestamp: daysAgo(0) }] })).toEqual([]);
    expect(eligibleRevisits({ ...base, progress, lastPracticePath: '/practice/breath/breath-5-5' }).map(r => r.chapter)).toEqual([1]);
  });
});

describe('one a day, gently in turn', () => {
  const progress = { 1: read(daysAgo(30)), 2: read(daysAgo(20)), 3: read(daysAgo(10)) };
  const on = (offset: number, hasLastPractice: boolean) => {
    const now = new Date(NOW); now.setDate(now.getDate() + offset);
    return revisitToday({ ...base, progress, now, hasLastPractice })?.chapter ?? null;
  };

  it('the same all day, another chapter the next day', () => {
    const morning = new Date(2026, 11, 6, 7, 0), night = new Date(2026, 11, 6, 23, 30);
    const a = revisitToday({ ...base, progress, now: morning, hasLastPractice: false });
    const b = revisitToday({ ...base, progress, now: night, hasLastPractice: false });
    expect(a).toEqual(b);
    const week = [0, 1, 2, 3, 4, 5].map(d => on(d, false));
    for (let i = 1; i < week.length; i++) expect(week[i]).not.toBe(week[i - 1]);
    expect(new Set(week)).toEqual(new Set([1, 2, 3]));
  });

  it('with a practice to continue, every other day, and every chapter still has its turn', () => {
    const days = Array.from({ length: 12 }, (_, d) => on(d, true));
    expect(days.filter(c => c === null)).toHaveLength(6);
    expect(new Set(days.filter(c => c !== null))).toEqual(new Set([1, 2, 3]));
    for (let d = 0; d < 12; d++) expect(on(d, true) === null).toBe(dayNumber(new Date(2026, 11, 6 + d)) % 2 !== 0);
  });
});
