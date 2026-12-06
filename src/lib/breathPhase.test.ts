import { describe, it, expect } from 'vitest';
import { armPosAt, continuesPrevious, easeInOutSine, phaseKind, phaseVibration } from './breathPhase';
import { BREATH_PATTERNS, exhaleViaOf } from '../data/breathPatterns';

const sigh = BREATH_PATTERNS.find(p => p.id === 'cyclic-sigh')!;

/** How full the breath is at time t (ms) into the cycle, from the breathing
 *  clock's own sum (components/BreathCanvas). */
function levelAt(phases: typeof sigh.phases, t: number): number {
  for (let i = 0; i < phases.length; i++) {
    if (t <= phases[i].dur) return armPosAt(phases, i, t / phases[i].dur);
    t -= phases[i].dur;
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

  it('the two inhales are one rise: the breath does not stop where the second one begins', () => {
    for (const r of sigh.rhythms!) {
      const [first, second] = r.phases;
      const join = first.dur;
      // At the join the breath is where the first inhale left it…
      expect(levelAt(r.phases, join)).toBeCloseTo(first.armTo, 6);
      // …and around it, it rises at nearly the inhales' average speed (no pause, no jump).
      const average = (second.armTo - first.armFrom) / (first.dur + second.dur);
      const rise = levelAt(r.phases, join + 100) - levelAt(r.phases, join - 100);
      expect(rise / 200, r.id).toBeGreaterThan(0.8 * average);
      expect(rise / 200, r.id).toBeLessThan(1.5 * average);
      // Empty at the start, full at the end of the second inhale, frame by frame without a jump.
      expect(levelAt(r.phases, 0)).toBe(0);
      expect(levelAt(r.phases, first.dur + second.dur)).toBeCloseTo(1, 6);
      let prev = 0;
      for (let t = 16; t <= first.dur + second.dur; t += 16) {
        const now = levelAt(r.phases, t);
        expect(now, `${r.id} at ${t} ms`).toBeGreaterThanOrEqual(prev - 1e-9);
        expect(now - prev, `${r.id} at ${t} ms`).toBeLessThan(0.02);
        prev = now;
      }
    }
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

describe('the breathing clock', () => {
  it('every other breath eases in and out of each phase, as before', () => {
    for (const p of BREATH_PATTERNS.filter(b => b.id !== 'cyclic-sigh')) {
      p.phases.forEach((ph, i) => {
        for (const x of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
          expect(armPosAt(p.phases, i, x), `${p.id} phase ${i} at ${x}`).toBeCloseTo(ph.armFrom + (ph.armTo - ph.armFrom) * easeInOutSine(x), 9);
        }
      });
    }
  });

  it('starts each phase where the one before ended: empty or full at the right moments', () => {
    for (const p of BREATH_PATTERNS) {
      const phases = p.rhythms?.flatMap(r => [r.phases]) ?? [p.phases];
      for (const ph of phases) {
        ph.forEach((step, i) => {
          expect(armPosAt(ph, i, 0), `${p.id} phase ${i} start`).toBeCloseTo(step.armFrom, 9);
          expect(armPosAt(ph, i, 1), `${p.id} phase ${i} end`).toBeCloseTo(step.armTo, 9);
        });
      }
    }
  });
});

describe('every phase is an inhale, an exhale or a pause, from the breath itself', () => {
  /** Every breath and every rhythm it offers, with its phases and labels. */
  const all = BREATH_PATTERNS.flatMap(p => [
    { id: p.id, category: p.category, phases: p.phases, labels: p.labels, via: exhaleViaOf(p) },
    ...(p.rhythms ?? []).map(r => ({ id: `${p.id}/${r.id}`, category: p.category, phases: r.phases, labels: r.labels, via: exhaleViaOf(p) })),
  ]);
  const word = (l: { label: { en: string; el: string } }) => l.label.en;

  it('Bhramari\'s hum is an exhale, through the nose', () => {
    const b = BREATH_PATTERNS.find(p => p.id === 'bhramari-humming')!;
    const hum = b.labels.findIndex(l => l.label.el === '«μμμ…»');
    expect(hum).toBeGreaterThan(0);
    expect(phaseKind(b.phases[hum])).toBe('exhale');
    expect(exhaleViaOf(b)).toBe('nose');
  });

  it('every sounded phase of the humming and chanting practices is an exhale through the nose (and the third, where the voice guide sounds)', () => {
    const vocal = all.filter(p => p.category === 'vocal');
    expect(vocal.length).toBeGreaterThanOrEqual(6);
    for (const p of vocal) {
      const sounded = p.labels.map((l, i) => ({ l, i })).filter(({ l }) => !['Inhale', 'Pause', 'Exhale'].includes(word(l)));
      expect(sounded.length, p.id).toBeGreaterThan(0);
      for (const { i } of sounded) expect(phaseKind(p.phases[i]), `${p.id} ${i}`).toBe('exhale');
      // The voice guide (contexts/AudioContext) sounds in the third phase.
      expect(phaseKind(p.phases[2]), p.id).toBe('exhale');
      expect(p.via, p.id).toBe('nose');
    }
  });

  it('a real pause («Παύση») stays a pause, and the inhale and exhale are what they say', () => {
    for (const p of all) {
      expect(p.labels.length, p.id).toBe(p.phases.length);
      p.phases.forEach((ph, i) => {
        const w = word(p.labels[i]);
        if (w === 'Pause') { expect(phaseKind(ph), `${p.id} ${i}`).toBe('hold'); expect(p.labels[i].label.el).toBe('Παύση'); }
        else if (w === 'Inhale') expect(phaseKind(ph), `${p.id} ${i}`).toBe('inhale');
        else if (w === 'Exhale') expect(phaseKind(ph), `${p.id} ${i}`).toBe('exhale');
        // Any other name: a second inhale that goes on from the first, or a sounded exhale.
        else expect(continuesPrevious(p.phases, i) || (p.category === 'vocal' && phaseKind(ph) === 'exhale'), `${p.id} ${i}: ${w}`).toBe(true);
      });
    }
  });

  it('the vibration as a phase begins: inhale, exhale (sounded too), the sigh\'s second inhale; none in a pause', () => {
    const b = BREATH_PATTERNS.find(p => p.id === 'bhramari-humming')!.phases;
    expect([0, 1, 2].map(i => phaseVibration(b, i))).toEqual([55, null, [40, 60, 40]]);
    expect(sigh.phases.map((_, i) => phaseVibration(sigh.phases, i))).toEqual([55, 25, [40, 60, 40]]);
    const box = BREATH_PATTERNS.find(p => p.id === 'box-breathing')!.phases;
    expect(box.map((_, i) => phaseVibration(box, i))).toEqual([55, null, [40, 60, 40], null]);
    expect(phaseVibration(box, 9)).toBeNull();
  });
});
