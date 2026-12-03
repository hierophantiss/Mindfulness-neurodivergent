import { describe, expect, it } from 'vitest';
import { msToNextMinute } from './DarkVeil';
import { shortLeft } from '../lib/sleepTimer';

describe('the dark veil wakes only when the minutes shown change', () => {
  it('lands just past each change, never before it', () => {
    for (const left of [600_000, 595_000, 150_000, 95_000, 90_000, 89_999, 75_000, 60_000, 59_000, 1_000]) {
      const wait = msToNextMinute(left);
      expect(wait, `at ${left} ms`).toBeGreaterThan(0);
      expect(wait, `at ${left} ms`).toBeLessThanOrEqual(60_001);
      // Just before the wake the minutes are still the same; at the wake they have changed (or the timer ended).
      expect(shortLeft(left - wait + 1), `at ${left} ms`).toBe(shortLeft(left));
      const after = left - wait;
      if (after > 0) expect(shortLeft(after), `at ${left} ms`).not.toBe(shortLeft(left));
    }
  });
});
