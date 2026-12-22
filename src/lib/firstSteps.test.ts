import { beforeEach, describe, expect, it } from 'vitest';
import { FIRST_STEPS, nextStep, stepAfter, stepsDone } from './firstSteps';
import { markWelcomeSeen, noteFirstStart } from './welcome';
import { PRACTICE_CATALOG } from '../data/practiceCatalog';

const log = (axis: string, category = 'microdose') => ({ axis, category }) as Parameters<typeof stepsDone>[0][number];

describe('the first four steps', () => {
  beforeEach(() => localStorage.clear());

  it('one small practice for each axis, in the method\'s order, named and timed as in the catalogue', () => {
    expect(FIRST_STEPS.map(s => s.axis)).toEqual(['body', 'breath', 'attention', 'space']);
    for (const s of FIRST_STEPS) {
      const item = PRACTICE_CATALOG.find(i => i.path === s.path);
      expect(item, s.path).toBeDefined();
      expect(item!.axis).toBe(s.axis);
      expect(item!.title).toEqual(s.title);
      expect(item!.dur).toEqual(s.dur);
      expect(item!.seconds).toBeLessThanOrEqual(60);
    }
  });

  it('any practice of an axis lights its step; reading, sounds and notes do not', () => {
    expect([...stepsDone([log('body', 'swaying'), log('breath', 'breath')])]).toEqual(['body', 'breath']);
    expect(stepsDone([log('space', 'sanctuary'), log('body', 'chapter'), log('body', 'journal')]).size).toBe(0);
    expect(nextStep([])!.axis).toBe('body');
    expect(nextStep([log('body'), log('attention')])!.axis).toBe('breath');
    expect(nextStep(FIRST_STEPS.map(s => log(s.axis)))).toBeNull();
  });

  it('at the end of a practice: the next step, once the way on after the fourth, and nothing for anyone else', () => {
    const three = ['body', 'breath', 'attention'].map(a => log(a));
    expect(stepAfter([log('body')], 'body')).toBeNull();   // not someone new
    noteFirstStart();
    expect(stepAfter([log('body')], 'body')).toMatchObject({ axis: 'breath' });
    expect(stepAfter([], 'body')).toBeNull();              // stopped at once: not «next: the same»
    expect(stepAfter([...three, log('space')], 'space')).toBe('all');
    expect(stepAfter([...three, log('space'), log('space')], 'space')).toBeNull();
    markWelcomeSeen();                                     // the × ends them
    expect(stepAfter([log('body')], 'body')).toBeNull();
  });
});
