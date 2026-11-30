import { describe, it, expect } from 'vitest';
import { continuesPrevious, phaseKind } from './breathPhase';
import { BREATH_PATTERNS } from '../data/breathPatterns';

const sigh = BREATH_PATTERNS.find(p => p.id === 'cyclic-sigh')!;

/** How full the breath is at time t (ms) into the cycle, as the breathing clock
 *  (components/BreathCanvas) works it out: each phase eased in and out. */
function levelAt(phases: typeof sigh.phases, t: number): number {
  for (const ph of phases) {
    if (t <= ph.dur) {
      const p = t / ph.dur;
      return ph.armFrom + (ph.armTo - ph.armFrom) * (-(Math.cos(Math.PI * p) - 1) / 2);
    }
    t -= ph.dur;
  }
  return phases[phases.length - 1].armTo;
}

describe('what a phase does', () => {
  it('reads inhale, exhale and pause from the breath, not the label', () => {
    expect(phaseKind({ armFrom: 0, armTo: 1 })).toBe('inhale');
    expect(phaseKind({ armFrom: 1, armTo: 0 })).toBe('exhale');
    expect(phaseKind({ armFrom: 1, armTo: 1 })).toBe('hold');
  });

  it('a phase goes on from the one before only in the same direction, from where it stopped', () => {
    const two = [{ armFrom: 0, armTo: 0.75 }, { armFrom: 0.75, armTo: 1 }, { armFrom: 1, armTo: 0 }];
    expect(two.map((_, i) => continuesPrevious(two, i))).toEqual([false, true, false]);
    // Two pauses in a row are not a continuation; nor is a phase that starts elsewhere.
    expect(continuesPrevious([{ armFrom: 1, armTo: 1 }, { armFrom: 1, armTo: 1 }], 1)).toBe(false);
    expect(continuesPrevious([{ armFrom: 0, armTo: 0.5 }, { armFrom: 0.6, armTo: 1 }], 1)).toBe(false);
    expect(continuesPrevious(two, 0)).toBe(false);
    expect(continuesPrevious(two, 9)).toBe(false);
  });

  it('no other breath has a phase that goes on from the one before', () => {
    for (const p of BREATH_PATTERNS.filter(b => b.id !== 'cyclic-sigh')) {
      expect(p.phases.some((_, i) => continuesPrevious(p.phases, i)), p.id).toBe(false);
    }
  });
});

describe('cyclic sighing', () => {
  it('inhale 3, inhale again 1, exhale 6: ten seconds, no hold', () => {
    expect(sigh.phases.map(ph => ph.dur)).toEqual([3000, 1000, 6000]);
    expect(sigh.phases.reduce((s, ph) => s + ph.dur, 0)).toBe(sigh.totalCycleDurationMs);
    expect(sigh.totalCycleDurationMs).toBe(10_000);
    expect(sigh.phases.map(phaseKind)).toEqual(['inhale', 'inhale', 'exhale']);
    expect(sigh.labels.map(l => l.label.el)).toEqual(['Εισπνοή', 'Ξανά εισπνοή', 'Εκπνοή']);
    expect(sigh.labels.map(l => l.label.en)).toEqual(['Inhale', 'Inhale again', 'Exhale']);
    expect(sigh.labels).toHaveLength(sigh.phases.length);
    expect(sigh.category).toBe('breath');
  });

  it('the second inhale is a small rise on top of the first, with no jump between them or into the next cycle', () => {
    const [first, second, out] = sigh.phases;
    expect(second.armFrom).toBe(first.armTo);
    expect(out.armFrom).toBe(second.armTo);
    expect(first.armFrom).toBe(out.armTo);
    // Most of the breath comes with the first inhale; the second adds a visible part.
    expect(second.armTo - second.armFrom).toBeGreaterThanOrEqual(0.15);
    expect(second.armTo - second.armFrom).toBeLessThan(first.armTo - first.armFrom);
    // Frame by frame (60 a second) the breath never jumps, and it only fills during the two inhales.
    let prev = levelAt(sigh.phases, 0);
    for (let t = 16; t <= 10_000; t += 16) {
      const now = levelAt(sigh.phases, t);
      expect(Math.abs(now - prev), `at ${t} ms`).toBeLessThan(0.02);
      if (t <= 4000) expect(now, `at ${t} ms`).toBeGreaterThanOrEqual(prev - 1e-9);
      else expect(now, `at ${t} ms`).toBeLessThanOrEqual(prev + 1e-9);
      prev = now;
    }
    // The second inhale keeps rising after the first one ends.
    expect(levelAt(sigh.phases, 3500)).toBeGreaterThan(levelAt(sigh.phases, 3000));
  });

  it('3-1-6 is its own rhythm; 4-2-8 is the slower one, with the same shape', () => {
    expect(sigh.rhythms!.map(r => r.id)).toEqual(['3-1-6', '4-2-8']);
    expect(sigh.rhythms![0].phases).toEqual(sigh.phases);
    expect(sigh.rhythms![0].labels).toEqual(sigh.labels);
    const slow = sigh.rhythms![1];
    expect(slow.phases).toEqual([
      { dur: 4000, armFrom: 0, armTo: 0.75 },
      { dur: 2000, armFrom: 0.75, armTo: 1 },
      { dur: 8000, armFrom: 1, armTo: 0 },
    ]);
    expect(slow.totalCycleDurationMs).toBe(14_000);
    expect(slow.phases.reduce((s, ph) => s + ph.dur, 0)).toBe(slow.totalCycleDurationMs);
    expect(slow.phases.map((_, i) => continuesPrevious(slow.phases, i))).toEqual([false, true, false]);
    expect(slow.labels.map(l => l.label.el)).toEqual(['Εισπνοή', 'Ξανά εισπνοή', 'Εκπνοή']);
    expect(slow.labels.map(l => l.sub.en)).toEqual(['through the nose (4s)', 'a little more, to the top (2s)', 'slow exhale through the mouth (8s)']);
  });

  it('the exhale is the longest phase', () => {
    const exhale = sigh.phases[2].dur;
    expect(exhale).toBeGreaterThan(sigh.phases[0].dur + sigh.phases[1].dur);
  });
});
