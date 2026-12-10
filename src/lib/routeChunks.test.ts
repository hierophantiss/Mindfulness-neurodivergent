import { describe, it, expect } from 'vitest';
import { chunkForPath, ROUTE_CHUNKS } from './routeChunks';
import { markPageTurn, pageTurnLeft } from './pageTurn';

describe('route pieces fetched ahead (lib/routeChunks)', () => {
  it('knows which page an address opens, with or without the language', () => {
    const cases: [string, string | null][] = [
      ['/el', 'Dashboard'], ['/en/', 'Dashboard'], ['/', 'Dashboard'], ['/dashboard', 'Dashboard'],
      ['/el/practice', 'Practice'], ['/en/practice?category=breath', 'Practice'],
      ['/el/practice/breath/breath-4-6', 'BreathRoute'], ['/el/practice/microdoses', 'PracticeMicrodoses'],
      ['/el/practice/grounding', 'PracticeSection'], ['/el/practice/swaying', 'PracticeSwaying'],
      ['/el/practice/body/scan', 'GenericExercise'],
      ['/el/chapters', 'Chapters'], ['/el/chapters/3?s=2', 'ChapterDetail'],
      ['/el/program', 'Program'], ['/el/program/week/2', 'ProgramWeek'],
      ['/el/sanctuary', 'Sanctuary'], ['/settings', 'Settings'], ['/el/journal#x', 'Journal'],
      ['/en/rabbithole/wave-and-sea', 'RabbitHole'], ['/el/faq', 'Faq'], ['/el/glossary#αγκυλωμενη-προσοχη', 'Glossary'],
      ['/workbook_el.pdf', null], ['/audio/mindfulness-guide-el.mp3', null], ['tel:112', null],
      ['https://findahelpline.com', null], ['/el/nowhere/at/all', null],
    ];
    for (const [href, want] of cases) expect(chunkForPath(href), href).toBe(want);
  });

  it('every piece it names is one of the pages', () => {
    for (const href of ['/', '/chapters', '/chapters/1', '/practice/breath/x', '/journal', '/sanctuary', '/settings', '/faq', '/about'])
      expect(Object.keys(ROUTE_CHUNKS)).toContain(chunkForPath(href));
  });
});

describe('page turn (lib/pageTurn)', () => {
  it('lasts a little over a second, then is over', () => {
    markPageTurn(1000);
    expect(pageTurnLeft(1000)).toBe(1200);
    expect(pageTurnLeft(1900)).toBe(300);
    expect(pageTurnLeft(2300)).toBe(0);
  });
});
