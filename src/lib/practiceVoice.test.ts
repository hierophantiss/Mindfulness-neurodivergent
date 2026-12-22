import { describe, it, expect } from 'vitest';
import narration from '../data/narration.json';
import { GUIDED_EXERCISES } from '../data/guidedExercises';
import { plainConcepts } from '../data/practiceTexts';
import { forTag } from '../data/practiceCatalog';
import { stepAtTime } from '../pages/GenericExercise';
import { VOICED_PRACTICES } from './practiceVoice';

type Scenes = Record<string, Record<'el' | 'en', { say?: string }[][]>>;

describe('the whole practices', () => {
  it('the voice says exactly the steps on the screen, one scene per step', () => {
    for (const id of VOICED_PRACTICES) {
      for (const l of ['el', 'en'] as const) {
        const spoken = (narration as unknown as Scenes)[id][l].map(sc => sc.filter(s => s.say).map(s => s.say).join(' '));
        expect(spoken, `${id} ${l}`).toEqual(GUIDED_EXERCISES[id].instructions[l].map(plainConcepts));
      }
    }
  });

  it('each step has its own time, and they add up to the whole', () => {
    for (const id of VOICED_PRACTICES) {
      const g = GUIDED_EXERCISES[id];
      expect(g.times, id).toHaveLength(g.instructions.el.length);
      expect(g.times!.reduce((a, b) => a + b, 0), id).toBe(g.duration);
    }
    expect([0, 19, 20, 49, 50, 999].map(t => stepAtTime([20, 30, 60], t))).toEqual([0, 0, 1, 1, 2, 2]);
  });

  it('they are offered in calm only', () => {
    for (const tag of ['hyper', 'hypo', 'unsure'] as const) for (const i of forTag(tag)) expect(VOICED_PRACTICES.has(i.id), `${tag} ${i.id}`).toBe(false);
  });
});
