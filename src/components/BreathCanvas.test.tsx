import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import BreathCanvas from './BreathCanvas';

const phases = [{ dur: 4000, armFrom: 0, armTo: 1 }, { dur: 4000, armFrom: 1, armTo: 0 }];

// The page's frames, by hand: each `frame(t)` runs what was asked for, at time t.
let now = 0;
let asked = new Map<number, FrameRequestCallback>();
let next = 1;
const frame = (t: number) => {
  now = t;
  const due = [...asked.values()];
  asked = new Map();
  due.forEach(cb => cb(t));
};

describe('the breathing clock', () => {
  beforeEach(() => {
    now = 0; asked = new Map(); next = 1;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { asked.set(next, cb); return next++; });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => { asked.delete(id); });
  });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('asks for frames only while the breath runs, and goes on from where it was paused', () => {
    const onTick = vi.fn();
    const props = { phases, cycles: 0, onCycleComplete: () => {}, onPhaseChange: () => {}, onTick };
    const { rerender } = render(<BreathCanvas running={false} {...props} />);
    // Before the start: no frame at all.
    expect(asked.size).toBe(0);

    now = 1000;
    rerender(<BreathCanvas running {...props} />);
    expect(asked.size).toBe(1);
    frame(3000); // half way through the inhale
    expect(onTick.mock.lastCall?.[0]).toBeCloseTo(0.5);
    expect(onTick.mock.lastCall?.[1]).toBeCloseTo(0.5);
    expect(asked.size).toBe(1);

    // Paused: the frames stop, however long it lasts.
    now = 3000;
    rerender(<BreathCanvas running={false} {...props} />);
    expect(asked.size).toBe(0);
    onTick.mockClear();
    frame(60_000);
    expect(onTick).not.toHaveBeenCalled();

    // Running again: from the same point of the inhale.
    now = 60_000;
    rerender(<BreathCanvas running {...props} />);
    expect(asked.size).toBe(1);
    frame(60_000);
    expect(onTick.mock.lastCall?.[0]).toBeCloseTo(0.5);
    expect(onTick.mock.lastCall?.[1]).toBeCloseTo(0.5);
    frame(61_000);
    expect(onTick.mock.lastCall?.[1]).toBeCloseTo(0.75);
  });
});
