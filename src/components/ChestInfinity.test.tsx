import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AccessibilityProvider } from '../hooks/useAccessibility';
import TaiChiHero from './TaiChiHero';
import { BreathingHero } from './BreathingHero';
import { SIGN_RAINBOW } from '../lib/infinitySign';

// The sign is always on the chest: the meditator in the breaths' glass, and the
// Tai Chi figure standing, seated and in the chapters' pictures.
describe('the infinity on the chest', () => {
  beforeEach(() => { localStorage.clear(); localStorage.setItem('n_mindfulness_reduce_motion', 'false'); });
  afterEach(cleanup);

  const rainbowOf = (sign: HTMLElement) =>
    Array.from(sign.querySelectorAll('stop')).map(s => (s as SVGStopElement).style.stopColor);

  it('the meditator in the breath\'s glass wears it, in the app\'s own colours', () => {
    render(
      <AccessibilityProvider>
        <BreathingHero phaseIdx={0} isInhale isExhale={false} isHold={false} durationMs={5000} armPos={0.4} progress={0.4} />
      </AccessibilityProvider>,
    );
    const sign = screen.getByTestId('chest-infinity');
    expect(rainbowOf(sign)).toEqual(SIGN_RAINBOW.map(c => `var(${c.cssVar}, ${c.fallback})`));
  });

  it('the Tai Chi figure wears it in every pose', () => {
    const poses = [
      { movementType: 'taichi' },
      { movementType: 'taichi', idle: true },
      { movementType: 'tai-chi-tree', treeLeg: 'left' as const },
      { movementType: '5-5', seated: true, stance: 'natural' as const, bare: true, figureOnly: true, idle: true },
      { movementType: '5-5', stance: 'natural' as const, bare: true, figureOnly: true, idle: true },
    ];
    for (const p of poses) {
      cleanup();
      render(<TaiChiHero breathForce={0.5} isRising breathStateText="" {...p} />);
      const sign = screen.getByTestId('chest-infinity');
      expect(sign.closest('#tc-infinity-symbol'), JSON.stringify(p)).not.toBeNull();
      expect(rainbowOf(sign).length).toBe(SIGN_RAINBOW.length);
    }
  });

  it('the 3D figure\'s backdrop does not draw a second one', () => {
    render(<TaiChiHero backdrop breathForce={0.5} isRising breathStateText="" movementType="taichi" />);
    expect(screen.queryByTestId('chest-infinity')).toBeNull();
  });
});
