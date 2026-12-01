import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AccessibilityProvider } from '../hooks/useAccessibility';
import { BreathingHero, glassLevel, glassSurfaceY } from './BreathingHero';
import { armPosAt } from '../lib/breathPhase';
import { BREATH_PATTERNS } from '../data/breathPatterns';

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
});
