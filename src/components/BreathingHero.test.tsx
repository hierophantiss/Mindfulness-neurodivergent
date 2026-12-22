import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AccessibilityProvider } from '../hooks/useAccessibility';
import { BreathingHero, PHASE_COLORS, glassLevel, glassSurfaceY, AIR_NOSE, AIR_MOUTH, INHALE_THREADS, exhaleThreads, threadPoint, airLights, strandShimmer, vaseOutline, vaseShift, vasePulseWaves, handsRise, VASE_TOP, VASE_BOTTOM, type Thread } from './BreathingHero';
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
    // (Its rim, with its glow, is a picture of its own over the water.)
    const svg = screen.getByTestId('breath-glass').closest('svg')!;
    expect(svg.querySelectorAll(':scope > circle').length).toBe(0);
    const stage = svg.parentElement!;
    expect(Array.from(stage.querySelectorAll(':scope > svg circle')).filter(c => !c.closest('defs') && !c.closest('[data-testid="breath-air"]') && !c.closest('[data-testid="breath-air-front"]')).map(c => c.getAttribute('r'))).toEqual(['144', '144']);
  });

  it('the humming practices count too: without the ring the number is their cue of time', () => {
    render(
      <AccessibilityProvider>
        <BreathingHero phaseIdx={1} isInhale={false} isExhale isHold={false} durationMs={8000}
          armPos={0.5} progress={0.5} color={PHASE_COLORS.exhale} />
      </AccessibilityProvider>,
    );
    expect(screen.getByTestId('breath-count').textContent).toBe('5');
  });

  it('a hold keeps the water of the inhale; the amber is not the water\'s', () => {
    glassAt(box, 1, 0.5);
    const stops = Array.from(document.querySelectorAll('#breath-water stop')) as SVGStopElement[];
    expect(stops.map(st => st.style.stopColor)).toEqual(stops.map(() => 'var(--breath-phase-inhale)'));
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
  const lightsOf = () => Array.from(document.querySelectorAll('svg circle[r="0.95"]')).map(c => `${c.getAttribute('cx')},${c.getAttribute('cy')}`);
  /** How brightly each of the inhale's strands shows now (in front of the figure). */
  const strandsOf = () => Array.from(document.querySelectorAll('[data-testid="breath-air-front"] [data-air-threads]')[0].querySelectorAll('path')).map(el => el.getAttribute('stroke-opacity'));
  /** The points of a strand, every 2% of its length. */
  const along = (th: Thread) => Array.from({ length: 51 }, (_, k) => threadPoint(th, k / 50));
  const inGlass = (p: { x: number; y: number }) => Math.hypot(p.x - 160, p.y - 160) < 143;
  /** How wide a bundle is at height `y` (from its left-most to its right-most strand there). */
  const widthAt = (threads: Thread[], y: number) => {
    const xs = threads.map(th => along(th).reduce((best, p) => Math.abs(p.y - y) < Math.abs(best.y - y) ? p : best).x);
    return Math.max(...xs) - Math.min(...xs);
  };

  it('the air comes in from above into the nose, and goes out downwards; none before the start', () => {
    expect(airAt(fiveFive, 0, 0.5)!.getAttribute('data-way')).toBe('in');
    expect(lightsOf().length).toBeGreaterThan(0);
    expect(airAt(fiveFive, 1, 0.5)!.getAttribute('data-way')).toBe('out');
    expect(airAt(fiveFive, 1, 0.5)!.getAttribute('data-via')).toBe('nose');
    expect(AIR_MOUTH.y).toBeGreaterThan(AIR_NOSE.y);
    cleanup();
    render(<AccessibilityProvider><BreathingHero phaseIdx={-1} isInhale isExhale={false} isHold={false} durationMs={4000} armPos={0} /></AccessibilityProvider>);
    expect(screen.queryByTestId('breath-air')).toBeNull();
  });

  it('the inhale: a funnel of fine strands from the top of the glass, gathering into the two nostrils', () => {
    expect(INHALE_THREADS.length).toBeGreaterThanOrEqual(10);
    expect(INHALE_THREADS.length).toBeLessThanOrEqual(14);
    const starts = INHALE_THREADS.map(th => th.pts[0]);
    expect(Math.max(...starts.map(p => p.x)) - Math.min(...starts.map(p => p.x)), 'spread out at the top').toBeGreaterThan(110);
    for (const th of INHALE_THREADS) {
      const pts = along(th);
      expect(pts[0].y, 'from the upper part of the glass').toBeLessThan(80);
      expect(pts.every(inGlass), 'inside the glass').toBe(true);
      for (let k = 1; k < pts.length; k++) expect(pts[k].y, 'always downwards').toBeGreaterThan(pts[k - 1].y - 1e-9);
      const end = pts[pts.length - 1];
      expect(Math.abs(Math.abs(end.x - AIR_NOSE.x) - 1.7), 'at a nostril').toBeLessThan(0.01);
      expect(Math.abs(end.y - AIR_NOSE.y)).toBeLessThan(1);
      // Over the face they are one narrow stream, between the eyes.
      for (const p of pts) if (p.y > AIR_NOSE.y - 28) expect(Math.abs(p.x - AIR_NOSE.x), `between the eyes at y ${p.y.toFixed(0)}`).toBeLessThan(3);
    }
    expect(INHALE_THREADS.filter(th => th.pts[th.pts.length - 1].x < AIR_NOSE.x)).toHaveLength(INHALE_THREADS.length / 2);
    // A funnel: narrower and narrower on the way down.
    expect(widthAt(INHALE_THREADS, 60)).toBeGreaterThan(widthAt(INHALE_THREADS, 110));
    expect(widthAt(INHALE_THREADS, 110)).toBeGreaterThan(widthAt(INHALE_THREADS, 145));
  });

  it('the exhale: a funnel opening down from the nose (finer, narrower) or the mouth (denser, wider) to the floor', () => {
    const nose = exhaleThreads('nose'), mouth = exhaleThreads('mouth');
    expect(nose.length).toBeGreaterThanOrEqual(8);
    expect(nose.length).toBeLessThanOrEqual(10);
    expect(mouth.length).toBeGreaterThanOrEqual(12);
    expect(mouth.length).toBeLessThanOrEqual(14);
    const avg = (ts: Thread[]) => ts.reduce((a, t) => a + t.width, 0) / ts.length;
    expect(avg(mouth), 'the mouth\'s strands a little thicker').toBeGreaterThan(avg(nose));
    for (const [threads, from] of [[nose, AIR_NOSE], [mouth, AIR_MOUTH]] as const) {
      for (const th of threads) {
        const pts = along(th);
        expect(Math.hypot(pts[0].x - from.x, pts[0].y - from.y), 'from the nostrils or across the lips').toBeLessThan(3.5);
        expect(pts.every(inGlass), 'inside the glass').toBe(true);
        for (let k = 1; k < pts.length; k++) expect(pts[k].y, 'always downwards').toBeGreaterThan(pts[k - 1].y - 1e-9);
        const end = pts[pts.length - 1];
        expect(Math.hypot(end.x - 160, end.y - 160), 'to the floor of the glass').toBeGreaterThan(125);
        expect(end.y).toBeGreaterThan(260);
      }
      // Widening on the way down.
      expect(widthAt(threads, 200)).toBeLessThan(widthAt(threads, 250));
      expect(widthAt(threads, 250)).toBeLessThan(widthAt(threads, 275));
    }
    expect(widthAt(mouth, 270)).toBeGreaterThan(widthAt(nose, 270));
  });

  it('the exhale leaves from the mouth where the practice says so; the strands are drawn in front of the figure', () => {
    expect(airAt(BREATH_PATTERNS.find(p => p.id === 'breath-4-6')!.phases, 1, 0.4, { exhaleVia: 'mouth' })!.getAttribute('data-via')).toBe('mouth');
    const front = screen.getByTestId('breath-air-front');
    expect(front.closest('[mask]')).toBeNull();
    const counts = Array.from(front.querySelectorAll('[data-air-threads]')).map(g => g.getAttribute('data-air-threads'));
    expect(counts).toEqual([String(INHALE_THREADS.length), String(exhaleThreads('mouth').length)]);
    airAt(fiveFive, 1, 0.4);
    const nose = Array.from(screen.getByTestId('breath-air-front').querySelectorAll('[data-air-threads]')).map(g => g.getAttribute('data-air-threads'));
    expect(nose[1]).toBe(String(exhaleThreads('nose').length));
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

  it('the strands shimmer softly with the breath, each in its own time; paused, the lights and the shimmer stay where they were', () => {
    const th = INHALE_THREADS[0];
    expect(strandShimmer(th, 0.3)).not.toBeCloseTo(strandShimmer(th, 0.5), 3);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      expect(strandShimmer(th, t)).toBeGreaterThanOrEqual(0.44);
      expect(strandShimmer(th, t)).toBeLessThanOrEqual(1);
    }
    expect(new Set(INHALE_THREADS.map(t => strandShimmer(t, 0.4).toFixed(3))).size).toBeGreaterThan(5);
    airAt(fiveFive, 0, 0.4);
    const running = lightsOf(), shimmer = strandsOf();
    airAt(fiveFive, 0, 0.4, { paused: true });
    expect(lightsOf()).toEqual(running);
    expect(strandsOf()).toEqual(shimmer);
  });

  it('with less motion, only the still strands: no moving lights, no shimmer', () => {
    localStorage.setItem('n_mindfulness_reduce_motion', 'true');
    expect(airAt(fiveFive, 0, 0.5)!.querySelectorAll('path').length).toBeGreaterThan(0);
    expect(lightsOf()).toEqual([]);
    const at = strandsOf();
    expect(new Set(at).size).toBe(1);
    airAt(fiveFive, 0, 0.8);
    expect(strandsOf()).toEqual(at);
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

  // ── The vase inside the figure
  /** The vase's half-width at height `y` (in the figure), from its outline. */
  const vaseWidthAt = (y: number) => {
    const right = vaseOutline().filter(p => p.x >= 170);
    return right.reduce((best, p) => Math.abs(p.y - y) < Math.abs(best.y - y) ? p : best).x - 170;
  };

  it('the vase: one vessel from the brows (the sinuses) down to the lap, a neck as wide as the nose, widest at the belly', () => {
    expect(VASE_TOP, 'its top: between and just above the eyes (183), below the top of the face (165)').toBeGreaterThan(165);
    expect(VASE_TOP).toBeLessThan(178);
    expect(VASE_BOTTOM, 'its floor: low over the lap, within the legs (to 378)').toBeGreaterThan(355);
    expect(VASE_BOTTOM).toBeLessThan(378);
    // The neck, down over the nose, the mouth and the chin: about the nose's width (the nose is 6 wide), one channel.
    for (const y of [180, 195, 204, 212]) {
      expect(vaseWidthAt(y), `the neck at ${y}`).toBeGreaterThan(3.5);
      expect(vaseWidthAt(y), `the neck at ${y}`).toBeLessThan(6.5);
    }
    expect(vaseWidthAt(257), 'wider at the chest').toBeGreaterThan(vaseWidthAt(225));
    expect(vaseWidthAt(325), 'widest at the belly').toBeGreaterThan(vaseWidthAt(257));
    expect(Math.max(...vaseOutline().map(p => Math.abs(p.x - 170)))).toBeLessThan(52);
    // Symmetric about the middle line.
    const xs = vaseOutline().map(p => p.x - 170);
    expect(Math.min(...xs)).toBeCloseTo(-Math.max(...xs), 6);
  });

  it('the inhale fills the vase from the belly up to the nose; the exhale empties it from the top down; a hold keeps it', () => {
    expect(vaseShift(0)).toBe(1);
    expect(vaseShift(1)).toBe(0);
    expect(vaseShift(Number.NaN)).toBe(1);
    /** How far down the window over the light is (in % of its height), and the light kept in place under it. */
    const vaseAt = (phases: typeof fiveFive, i: number, x: number) => {
      const level = glassAt(phases, i, x);
      const vase = screen.getByTestId('breath-vase');
      expect(vase.getAttribute('data-level')).toBe(level.toFixed(3));
      const down = Number(/translateY\(([-\d.]+)%\)/.exec(vase.style.transform)![1]);
      const back = Number(/translateY\(([-\d.]+)%\)/.exec(screen.getByTestId('breath-vase-light').style.transform)![1]);
      expect(back).toBeCloseTo(-down, 6);
      return down;
    };
    let prev = Infinity;
    for (const x of [0.1, 0.4, 0.7, 0.95]) { const y = vaseAt(fiveFive, 0, x); expect(y, `inhale ${x}`).toBeLessThan(prev); prev = y; }
    expect(prev, 'nearly full at the end of the inhale').toBeLessThan(10);
    for (const x of [0.1, 0.4, 0.7, 0.95]) { const y = vaseAt(fiveFive, 1, x); expect(y, `exhale ${x}`).toBeGreaterThan(prev); prev = y; }
    expect(vaseAt(box, 1, 0.2)).toBe(vaseAt(box, 1, 0.8));
    // Its window has a soft top edge, and moves by a transform alone.
    const vase = screen.getByTestId('breath-vase');
    expect(vase.style.willChange).toBe('transform');
  });

  it('the vase leaves the sign on the chest alone, has no anatomy and no sparkles, and is not there before the start', () => {
    glassAt(fiveFive, 1, 0.3);
    const vase = screen.getByTestId('breath-vase');
    expect(vase.querySelectorAll('circle').length).toBe(0);
    // The light leaves out the sign's lines (the same figure-eight, at its place on the chest).
    const hole = document.querySelector('#breath-vase-sign path')!;
    expect(hole.getAttribute('d')).toMatch(/^M 144 257 C 144 241 162 241 170 257/);
    expect(Number(hole.getAttribute('stroke-width'))).toBeGreaterThanOrEqual(8);
    expect(vase.querySelector('[mask="url(#breath-vase-sign)"]')).not.toBeNull();
    // Bidirectional central breath stream: downward on inhale, upward on exhale, still/hidden on hold.
    expect(screen.getByTestId('breath-vase-line').getAttribute('data-way')).toBe('out');
    expect(screen.getByTestId('breath-vase-line').style.opacity).not.toBe('0');
    expect(document.querySelectorAll('[data-testid="breath-vase-wave"]').length).toBe(2);
    glassAt(fiveFive, 0, 0.5);
    expect(screen.getByTestId('breath-vase-line').getAttribute('data-way')).toBe('in');
    expect(screen.getByTestId('breath-vase-line').style.opacity).not.toBe('0');
    expect(document.querySelectorAll('[data-testid="breath-vase-wave"]').length).toBe(2);
    glassAt(box, 1, 0.5);
    expect(screen.getByTestId('breath-vase-line').style.opacity).toBe('0');
    expect(document.querySelectorAll('[data-testid="breath-vase-wave"]').length).toBe(0);
    cleanup();
    render(<AccessibilityProvider><BreathingHero phaseIdx={-1} isInhale isExhale={false} isHold={false} durationMs={4000} armPos={0.5} /></AccessibilityProvider>);
    expect(screen.queryByTestId('breath-vase')).toBeNull();
  });

  it('the vase changes colour smoothly by phase and sends a pulse wave down on inhale and up on exhale', () => {
    const downA = vasePulseWaves('in', 0.2), downB = vasePulseWaves('in', 0.45);
    expect(downA[0].y).toBeLessThan(downB[0].y);
    const upA = vasePulseWaves('out', 0.2), upB = vasePulseWaves('out', 0.45);
    expect(upA[0].y).toBeGreaterThan(upB[0].y);
    expect(vasePulseWaves(null, 0.5)).toEqual([]);
    expect(vasePulseWaves('in', 0)).toEqual([]);
    expect(vasePulseWaves('out', 1)).toEqual([]);
    expect(vasePulseWaves('in', 0.4).every(w => w.o >= 0 && w.o <= 1)).toBe(true);

    glassAt(box, 0, 0.5);
    expect(screen.getByTestId('breath-vase-fill-inhale').style.opacity).toBe('1');
    expect(screen.getByTestId('breath-vase-fill-exhale').style.opacity).toBe('0');
    // A hold keeps the colour of the breath before it, and no amber in the vase.
    glassAt(box, 1, 0.5);
    expect(screen.getByTestId('breath-vase-fill-inhale').style.opacity).toBe('1');
    expect(screen.getByTestId('breath-vase-fill-exhale').style.opacity).toBe('0');
    expect(screen.queryByTestId('breath-vase-fill-hold')).toBeNull();
    expect(document.querySelector('#breath-vase-hold')).toBeNull();
    glassAt(box, 2, 0.5);
    expect(screen.getByTestId('breath-vase-fill-exhale').style.opacity).toBe('1');
    expect(screen.getByTestId('breath-vase-fill-inhale').style.opacity).toBe('0');
    glassAt(box, 3, 0.5);
    expect(screen.getByTestId('breath-vase-fill-exhale').style.opacity).toBe('1');

    localStorage.setItem('n_mindfulness_reduce_motion', 'true');
    glassAt(fiveFive, 0, 0.5);
    expect(document.querySelectorAll('[data-testid="breath-vase-wave"]').length).toBe(0);
  });

  it('the belly swells a little with the breath; with less motion it stays still', () => {
    const scaleAt = (x: number) => {
      glassAt(fiveFive, 0, x);
      return Number(/scaleX\(([\d.]+)\)/.exec(screen.getByTestId('breath-vase-light').style.transform)![1]);
    };
    expect(scaleAt(0.9)).toBeGreaterThan(scaleAt(0.3));
    expect(scaleAt(0.9)).toBeLessThan(1.08);
    localStorage.setItem('n_mindfulness_reduce_motion', 'true');
    expect(scaleAt(0.3)).toBe(1);
    expect(scaleAt(0.9)).toBe(1);
  });
});


describe('hand on belly, hand on chest', () => {
  it('the belly hand rises first, then the chest hand; both come back down', () => {
    const early = handsRise(0.3);
    expect(early.belly).toBeGreaterThan(0.3);
    expect(early.chest).toBe(0);
    const late = handsRise(0.8);
    expect(late.belly).toBe(1);
    expect(late.chest).toBeGreaterThan(0);
    expect(handsRise(1)).toEqual({ belly: 1, chest: 1 });
    expect(handsRise(0)).toEqual({ belly: 0, chest: 0 });
  });
});

describe('the body breathes with the breath (22/12/2026)', () => {
  const hero = (armPos: number, over: Partial<React.ComponentProps<typeof BreathingHero>> = {}) => render(
    <AccessibilityProvider><BreathingHero phaseIdx={0} isInhale isExhale={false} isHold={false} durationMs={4000} armPos={armPos} {...over} /></AccessibilityProvider>);
  beforeEach(() => { localStorage.clear(); localStorage.setItem('n_mindfulness_reduce_motion', 'false'); });
  afterEach(cleanup);
  const fullness = () => document.querySelector<HTMLElement>('[data-testid="breath-body"]')!.style.getPropertyValue('--breath-full');

  it('as far as the breath is full; empty before the start; where it was in a pause', () => {
    hero(0.5); expect(fullness()).toBe('0.500'); cleanup();
    hero(1, { phaseIdx: -1, isInhale: false }); expect(fullness()).toBe('0.000'); cleanup();
    hero(0.7, { phaseIdx: -1, isInhale: false, paused: true }); expect(fullness()).toBe('0.700');
  });

  it('still with less motion', () => {
    localStorage.setItem('n_mindfulness_reduce_motion', 'true');
    hero(0.5); expect(fullness()).toBe('0.000');
  });

  it('the sign never fades: no opacity of its own in any phase', () => {
    for (const p of [{ isInhale: true }, { isInhale: false, isExhale: true }, { isInhale: false, isHold: true }, { phaseIdx: -1, isInhale: false }]) {
      hero(0.1, p);
      const sign = [...document.querySelectorAll('path')].find(e => /rainbow-grad/.test(e.getAttribute('stroke') ?? ''))!;
      expect(sign.getAttribute('opacity') ?? '1').toBe('1');
      expect(sign.style.opacity).toBe('');
      cleanup();
    }
  });
});
