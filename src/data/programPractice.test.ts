import { describe, it, expect } from 'vitest';
import { minutesOfDay, practicesOfDay } from './programPractice';
import { PRACTICE_CATALOG } from './practiceCatalog';
import { COURSE_EL } from './course-el';
import { COURSE_EN } from './course-en';
import { CHAPTER_PRACTICE } from './tryNow';

const days = Object.keys(COURSE_EL).flatMap(w => COURSE_EL[Number(w)].days.map((d, i) => ({ w: Number(w), d: i + 1, el: d, en: COURSE_EN[Number(w)].days[i] })));

describe('the Program leads to the practices', () => {
  it('every link opens a practice that exists, by its own name', () => {
    for (const { w, d } of days) {
      for (const p of practicesOfDay(w, d)) {
        if (p.to === '/practice/swaying') continue; // the swaying page, with the metronome's tick
        expect(PRACTICE_CATALOG.find(i => i.path === p.to)?.title, `${w}.${d} ${p.to}`).toEqual(p.title);
      }
    }
  });

  it('almost every day has one: only a few keep just their steps', () => {
    const without = days.filter(({ w, d }) => practicesOfDay(w, d).length === 0).map(({ w, d }) => `${w}.${d}`);
    expect(without).toEqual(['2.3', '6.5', '8.6']);
  });

  it('reads the minutes a day names, the same in both languages', () => {
    expect(minutesOfDay('5 λεπτά')).toBe(5);
    expect(minutesOfDay('5-10 λεπτά')).toBe(5);
    expect(minutesOfDay('10 minutes')).toBe(10);
    expect(minutesOfDay('2-5 δευτερόλεπτα')).toBe(0);
    expect(minutesOfDay('1 δευτερόλεπτο, όποτε το θυμηθείς')).toBe(0);
    expect(minutesOfDay('Λίγα λεπτά')).toBe(0);
    for (const { w, d, el, en } of days) expect(minutesOfDay(en.dur ?? ''), `${w}.${d}`).toBe(minutesOfDay(el.dur ?? ''));
  });

  it('chapters 2, 5 and 10 lead to the practice made from them', () => {
    expect(Object.keys(CHAPTER_PRACTICE)).toEqual(['2', '5', '10']);
    for (const p of Object.values(CHAPTER_PRACTICE)) expect(PRACTICE_CATALOG.find(i => i.path === p.to)?.title).toEqual(p.title);
  });
});
