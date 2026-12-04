import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AccessibilityProvider } from '../hooks/useAccessibility';
import { BreathingHero, PHASE_COLORS, glassLevel, glassSurfaceY, AIR_NOSE, AIR_MOUTH, AIR_SIGN, MEDITATOR_SIGN_PATH, INHALE_THREADS, exhaleThreads, threadPoint, airLights, type Thread } from './BreathingHero';
import { armPosAt, phaseSecond } from '../lib/breathPhase';
import { BREATH_PATTERNS, SIGH_3_1_6, exhaleViaOf } from '../data/breathPatterns';

const fiveFive = BREATH_PATTERNS.find(p => p.id === 'breath-5-5')!.phases;
const box = BREATH_PATTERNS.find(p => p.id === 'box-breathing')!.phases;

/** The glass as the breath page draws it, at phase `i`, `progress` of the way through. */
const glassAt = (phases: typeof fiveFive, i: number, progress: number) => {
  cleanup();
  const kind = phases[i].armTo > phases[i].armFrom ? 'inhale' : phases[i].armTo < phases[i].armFrom ? 'exhale' : 'hold';
  render(
    <AccessibilityProvider>
      <BreathingHero
        phaseIdx={i}
        isInhale={kind === 'inhale'}
        isExhale={kind === 'exhale'}
        isHold={kind === 'hold'}
        durationMs={phases[i].dur}
        armPos={armPosAt(phases, i, progress)}
        progress={progress}
        color={PHASE_COLORS[kind]}
      />
    </AccessibilityProvider>,
  );
  return Number(screen.getByTestId('breath-glass').getAttribute('data-level'));
};

describe('the breathing guide: a glass of water', () => {
  // jsdom has no matchMedia: the setting is stored, as on the phone.
  beforeEach(() => { localStorage.clear(); localStorage.setItem('n_mindfulness_reduce_motion', 'false'); });
  afterEach(cleanup);

  it('the inhale fills it from empty to full; the exhale empties it again', () => {
    expect(glassAt(fiveFive, 0, 0.02)).toBeLessThan(0.05);
    expect(glassAt(fiveFive, 0, 0.5)).toBeCloseTo(0.5, 2);
    expect(glassAt(fiveFive, 0, 0.98)).toBeGreaterThan(0.95);
    let prev = 1;
    for (const x of [0.1, 0.3, 0.5, 0.7, 0.9, 1]) {
      const now = glassAt(fiveFive, 1, x);
      expect(now, `exhale at ${x}`).toBeLessThan(prev);
      prev = now;
    }
    expect(prev).toBe(0);
  });

  it('a hold keeps it full after the inhale and empty after the exhale', () => {
    for (const x of [0, 0.5, 1]) {
      expect(glassAt(box, 1, x)).toBe(1);
      expect(glassAt(box, 3, x)).toBe(0);
    }
  });

  it('the glass keeps its size; only the surface moves, from the bottom to the top', () => {
    glassAt(fiveFive, 0, 0.2);
    const r = document.querySelector('[data-testid="breath-glass"] circle')!.getAttribute('r');
    glassAt(fiveFive, 0, 0.9);
    expect(document.querySelector('[data-testid="breath-glass"] circle')!.getAttribute('r')).toBe(r);
    expect(glassSurfaceY(0)).toBeGreaterThan(glassSurfaceY(0.5));
    expect(glassSurfaceY(0.5)).toBe(160);
    expect(glassSurfaceY(0.5)).toBeGreaterThan(glassSurfaceY(1));
    const surface = document.querySelector('[data-testid="breath-glass"] line')!;
    expect(Number(surface.getAttribute('y1'))).toBeCloseTo(glassSurfaceY(glassLevel(0, armPosAt(fiveFive, 0, 0.9))), 6);
  });

  it('before the start the glass is empty, whatever the page passes', () => {
    render(
      <AccessibilityProvider>
        <BreathingHero phaseIdx={-1} isInhale isExhale={false} isHold={false} durationMs={4000} armPos={0.35} />
      </AccessibilityProvider>,
    );
    expect(screen.getByTestId('breath-glass').getAttribute('data-level')).toBe('0.000');
    expect(document.querySelector('[data-testid="breath-glass"] line')).toBeNull();
    expect(glassLevel(-1, 0.8)).toBe(0);
    expect(glassLevel(0, 1.4)).toBe(1);
    expect(glassLevel(0, Number.NaN)).toBe(0);
  });

  it('the second of the phase stands large inside the glass: counting the hold too; no ring round it', () => {
    glassAt(fiveFive, 0, 0.05);
    expect(screen.getByTestId('breath-count').textContent).toBe('1');
    glassAt(fiveFive, 0, 0.5);
    expect(screen.getByTestId('breath-count').textContent).toBe('3');
    glassAt(fiveFive, 1, 0.99);
    expect(screen.getByTestId('breath-count').textContent).toBe('5');
    glassAt(box, 1, 0.6);
    expect(screen.getByTestId('breath-count').textContent).toBe('3');
    // Only the glass itself is a circle now: no ring of the phase round it.
    const svg = screen.getByTestId('breath-glass').closest('svg')!;
    expect(svg.querySelectorAll(':scope > circle').length).toBe(0);
    expect(Array.from(svg.querySelectorAll('circle')).filter(c => !c.closest('defs') && !c.closest('[data-testid="breath-air"]')).map(c => c.getAttribute('r'))).toEqual(['144', '144']);
  });

  it('the humming practices count too: without the ring the number is their cue of time', () => {
    render(
      <AccessibilityProvider>
        <BreathingHero phaseIdx={1} isInhale={false} isExhale isHold={false} durationMs={8000}
          armPos={0.5} progress={0.5} isHumming color={PHASE_COLORS.exhale} />
      </AccessibilityProvider>,
    );
    expect(screen.getByTestId('breath-count').textContent).toBe('5');
  });

  it('a hold keeps the water of the inhale; the amber is not the water\'s', () => {
    glassAt(box, 1, 0.5);
    const stops = Array.from(document.querySelectorAll('#breath-water stop')) as SVGStopElement[];
    expect(stops.map(st => st.style.stopColor)).toEqual(stops.map(() => expect.stringMatching(/7dd3fc|125, 211, 252/i)));
  });

  it('paused, the water stays where it was, with no number; before the start no number either', () => {
    render(
      <AccessibilityProvider>
        <BreathingHero phaseIdx={-1} paused isInhale isExhale={false} isHold={false} durationMs={5000} armPos={0.62} progress={0} />
      </AccessibilityProvider>,
    );
    expect(screen.getByTestId('breath-glass').getAttribute('data-level')).toBe('0.620');
    expect(screen.queryByTestId('breath-count')).toBeNull();
    cleanup();
    render(
      <AccessibilityProvider>
        <BreathingHero phaseIdx={-1} isInhale isExhale={false} isHold={false} durationMs={4000} armPos={0} />
      </AccessibilityProvider>,
    );
    expect(screen.queryByTestId('breath-count')).toBeNull();
  });

  it('the count: 1, 2, 3… and never past the phase', () => {
    expect([0, 0.19, 0.2, 0.99, 1].map(p => phaseSecond(p, 5000))).toEqual([1, 1, 2, 5, 5]);
    expect(phaseSecond(1, 4500)).toBe(5);
    expect(phaseSecond(Number.NaN, 4000)).toBe(1);
  });

  // ── The air
  /** The hero at phase `i` of `phases`, `progress` of the way, for the air. */
  const airAt = (phases: typeof fiveFive, i: number, progress: number, extra: { paused?: boolean; exhaleVia?: 'mouth' | 'nose' } = {}) => {
    cleanup();
    const kind = phases[i].armTo > phases[i].armFrom ? 'inhale' : phases[i].armTo < phases[i].armFrom ? 'exhale' : 'hold';
    render(
      <AccessibilityProvider>
        <BreathingHero phaseIdx={extra.paused ? -1 : i} isInhale={kind === 'inhale'} isExhale={kind === 'exhale'} isHold={kind === 'hold'}
          durationMs={phases[i].dur} armPos={armPosAt(phases, i, progress)} progress={progress} paused={extra.paused} exhaleVia={extra.exhaleVia} />
      </AccessibilityProvider>,
    );
    return screen.queryByTestId('breath-air');
  };
  const lightsOf = () => Array.from(document.querySelectorAll('svg circle[r="1.3"]')).map(c => `${c.getAttribute('cx')},${c.getAttribute('cy')}`);

  it('the air comes in from above into the nose, and goes out downwards; none before the start', () => {
    expect(airAt(fiveFive, 0, 0.5)!.getAttribute('data-way')).toBe('in');
    expect(lightsOf().length).toBeGreaterThan(0);
    expect(airAt(fiveFive, 1, 0.5)!.getAttribute('data-way')).toBe('out');
    expect(airAt(fiveFive, 1, 0.5)!.getAttribute('data-via')).toBe('nose');
    // In: two threads from the top of the glass, nearly upright, one to each nostril; at the
    // eyes' height they are still between the eyes.
    expect(INHALE_THREADS).toHaveLength(2);
    const ends = INHALE_THREADS.map(th => threadPoint(th, 1));
    expect(ends[0].x).toBeLessThan(AIR_NOSE.x);
    expect(ends[1].x).toBeGreaterThan(AIR_NOSE.x);
    for (const th of INHALE_THREADS) {
      const start = th.pts[0], end = threadPoint(th, 1);
      expect(start.y).toBeLessThan(40);
      expect(Math.abs(start.x - end.x)).toBeLessThan(6);
      expect(Math.hypot(end.x - AIR_NOSE.x, end.y - AIR_NOSE.y)).toBeLessThan(2.5);
      for (let t = 0; t <= 1.001; t += 0.02) {
        const p = threadPoint(th, t);
        if (p.y > AIR_NOSE.y - 12) expect(Math.abs(p.x - AIR_NOSE.x), 'between the eyes').toBeLessThan(3);
      }
    }
    // Out: straight down to near the floor, inside the glass. Every thread goes down all the way.
    const downAndIn = (th: Thread) => {
      let prev = threadPoint(th, 0);
      for (let t = 0.02; t <= 1.001; t += 0.02) {
        const p = threadPoint(th, t);
        expect(p.y).toBeGreaterThan(prev.y - 1e-9);
        expect(Math.hypot(p.x - 160, p.y - 160)).toBeLessThan(142);
        prev = p;
      }
      expect(prev.y).toBeGreaterThan(280);
      return prev;
    };
    // Through the nose: two thin threads from the nostrils, either side of the sign, never over it.
    const nose = exhaleThreads('nose');
    expect(nose).toHaveLength(2);
    for (const th of nose) {
      expect(Math.hypot(th.pts[0].x - AIR_NOSE.x, th.pts[0].y - AIR_NOSE.y)).toBeLessThan(3);
      const end = downAndIn(th);
      expect(Math.abs(end.x - AIR_NOSE.x)).toBeLessThan(30);
      for (let t = 0; t <= 1.001; t += 0.01) {
        const p = threadPoint(th, t);
        if (Math.abs(p.y - AIR_SIGN.y) < AIR_SIGN.halfH + 3) expect(Math.abs(p.x - AIR_SIGN.x), `clear of the sign at y ${p.y.toFixed(1)}`).toBeGreaterThan(AIR_SIGN.halfW + 2);
      }
    }
    // Through the mouth: one thicker thread straight down the middle (behind the sign).
    const mouth = exhaleThreads('mouth');
    expect(mouth).toHaveLength(1);
    expect(mouth[0].width ?? 1).toBeGreaterThan(nose[0].width ?? 1);
    expect(Math.hypot(mouth[0].pts[0].x - AIR_MOUTH.x, mouth[0].pts[0].y - AIR_MOUTH.y)).toBeLessThan(2);
    downAndIn(mouth[0]);
    for (let t = 0; t <= 1.001; t += 0.05) expect(Math.abs(threadPoint(mouth[0], t).x - AIR_SIGN.x)).toBeLessThan(0.5);
    expect(AIR_MOUTH.y).toBeGreaterThan(AIR_NOSE.y);
    cleanup();
    render(<AccessibilityProvider><BreathingHero phaseIdx={-1} isInhale isExhale={false} isHold={false} durationMs={4000} armPos={0} /></AccessibilityProvider>);
    expect(screen.queryByTestId('breath-air')).toBeNull();
  });

  it('the exhale leaves from the mouth where the practice says so, as one thread behind the sign on the chest', () => {
    expect(airAt(BREATH_PATTERNS.find(p => p.id === 'breath-4-6')!.phases, 1, 0.4, { exhaleVia: 'mouth' })!.getAttribute('data-via')).toBe('mouth');
    // In front of the figure, the air is masked where the sign's strokes are: the sign stays on top.
    const front = screen.getByTestId('breath-air-front');
    expect(front.getAttribute('mask')).toBe('url(#breath-airflow-sign)');
    expect(document.querySelector('#breath-airflow-sign path')!.getAttribute('d')).toBe(MEDITATOR_SIGN_PATH);
    // ... and it is the very sign the figure draws (its dark edge and its rainbow).
    const drawn = Array.from(document.querySelectorAll('path')).filter(el => el.getAttribute('d')?.trim() === MEDITATOR_SIGN_PATH && !el.closest('mask'));
    expect(drawn.length).toBe(2);
    const counts = Array.from(front.querySelectorAll('[data-air-threads]')).map(g => g.getAttribute('data-air-threads'));
    expect(counts).toEqual(['2', '1']); // in: two nostrils; out: the mouth's one
  });

  it('the lights move down the threads with the breath, and fade as it turns', () => {
    const mid = INHALE_THREADS[1];
    const a = airLights([mid], 0.3), b = airLights([mid], 0.35);
    expect(a[0].y).toBeLessThan(b[0].y);
    expect(airLights(INHALE_THREADS, 0)).toEqual([]);
    expect(airLights(INHALE_THREADS, 1)).toEqual([]);
    expect(airLights(INHALE_THREADS, 0.5).every(l => l.o >= 0 && l.o <= 1)).toBe(true);
  });

  it('a hold keeps the threads faint and still, without lights; the second inhale of a sigh goes on from above', () => {
    expect(airAt(box, 1, 0.5)!.getAttribute('data-moving')).toBe('false');
    expect(lightsOf()).toEqual([]);
    expect(airAt(box, 3, 0.5)!.getAttribute('data-way')).toBe('out');
    const again = airAt(SIGH_3_1_6.phases, 1, 0.5)!;
    expect(again.getAttribute('data-way')).toBe('in');
    expect(again.getAttribute('data-moving')).toBe('true');
    expect(lightsOf().length).toBeGreaterThan(0);
  });

  it('paused, the lights stay where they were', () => {
    airAt(fiveFive, 0, 0.4);
    const running = lightsOf();
    airAt(fiveFive, 0, 0.4, { paused: true });
    expect(lightsOf()).toEqual(running);
  });

  it('with less motion, only the still paths: no moving lights', () => {
    localStorage.setItem('n_mindfulness_reduce_motion', 'true');
    expect(airAt(fiveFive, 0, 0.5)!.querySelectorAll('path').length).toBeGreaterThan(0);
    expect(lightsOf()).toEqual([]);
  });

  it('the exhale: from the mouth in 4-6, SOS and cyclic sighing; from the nose elsewhere', () => {
    const via = (id: string) => exhaleViaOf(BREATH_PATTERNS.find(p => p.id === id)!);
    expect(['breath-4-6', 'sos-breath', 'cyclic-sigh'].map(via)).toEqual(['mouth', 'mouth', 'mouth']);
    expect(['breath-5-5', '4-2-7-1', '4-2-6-1', '4-7-8', 'box-breathing', 'bhramari-humming'].map(via)).toEqual(Array(6).fill('nose'));
    // Every practice whose own text sends the exhale through the mouth says so here too.
    for (const p of BREATH_PATTERNS) {
      const says = /στόμα/.test(p.desc.el + p.labels.map(l => l.sub.el).join(' ')) || /mouth/i.test(p.desc.en + p.labels.map(l => l.sub.en).join(' '));
      expect(exhaleViaOf(p), p.id).toBe(says ? 'mouth' : 'nose');
    }
  });
});
