import { describe, it, expect, beforeEach } from 'vitest';
import { usedBefore, noteFirstStart, newHere, showFirstWelcome, markWelcomeSeen, NEW_HERE_KEY } from './welcome';

describe('who is new here', () => {
  beforeEach(() => localStorage.clear());

  it('a device with nothing on it is new; the first start says so, and it stays so after a first practice', () => {
    expect(usedBefore()).toBe(false);
    noteFirstStart();
    expect(localStorage.getItem(NEW_HERE_KEY)).toBe('1');
    expect(newHere()).toBe(true);
    expect(showFirstWelcome()).toBe(true);
    // What a new person does on the first day does not change it.
    localStorage.setItem('neurodivergent_mindfulness_detailed_activity_logs', '[{"itemId":"x"}]');
    noteFirstStart();
    expect(newHere()).toBe(true);
  });

  it('a device used before (a practice, a chapter, a journal day, an answer, the welcome put away, a place seen) is not', () => {
    const traces: [string, string][] = [
      ['neurodivergent_mindfulness_detailed_activity_logs', '[{"itemId":"x"}]'],
      ['awareness_progress', '{"completedChapters":["1"]}'],
      ['mindful_companion_v5', '{"chapterProgress":{"1":20}}'],
      ['journal_v2_2026-11-17', '{"text":"x"}'],
      ['n_mindfulness_checkin_uses', '2'],
      ['onboarding_completed', 'true'],
      ['companion_tips_seen', '["practice"]'],
    ];
    for (const [key, value] of traces) {
      localStorage.clear();
      localStorage.setItem(key, value);
      expect(usedBefore(), key).toBe(true);
      noteFirstStart();
      expect(newHere(), key).toBe(false);
      expect(showFirstWelcome(), key).toBe(false);
    }
  });

  it('an empty record (the cat\'s data written at start, no logs) is still new', () => {
    localStorage.setItem('mindful_companion_v5', '{"chapterProgress":{},"fabPos":null}');
    localStorage.setItem('neurodivergent_mindfulness_detailed_activity_logs', '[]');
    expect(usedBefore()).toBe(false);
  });

  it('the card goes for good once the first steps are over or it is put away', () => {
    noteFirstStart();
    expect(showFirstWelcome()).toBe(true);
    markWelcomeSeen();
    expect(showFirstWelcome()).toBe(false);
    expect(newHere()).toBe(true);   // the lines under the titles are still for someone new
  });
});
