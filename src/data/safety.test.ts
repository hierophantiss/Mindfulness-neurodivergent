import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CHAPTERS_DATA } from './chapters';
import { COURSE_EL } from './course-el';
import { COURSE_EN } from './course-en';
import { GUIDED_EXERCISES } from './guidedExercises';
import { PRACTICE_TEXTS } from './practiceTexts';
import { MICRODOSES_EXERCISES } from './microdoses';
import { BREATH_PATTERNS } from './breathPatterns';
import { KNOWLEDGE_FAQ } from './faq';
import { KNOWLEDGE_CONCEPTS } from './concepts';
import { DRIFT_NOTE, STOP_LINE, HEALTH_NOTE, hasLongPause } from './safetyNotes';
import { translations } from '../hooks/useLanguage';
import narration from './narration.json';

const book = (lang: 'el' | 'en') => readFileSync(resolve('book', `workbook_${lang}.md`), 'utf-8');
// One line of prose: no quote marks or line breaks of the markdown, no tags.
const flat = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\*\*/g, '').replace(/\n>\s?/g, ' ').replace(/\s+/g, ' ').trim();

// Everything an exercise can say, in both languages.
const SOURCES: Record<string, string> = {
  'chapters.ts': JSON.stringify(CHAPTERS_DATA),
  'course-el.ts': JSON.stringify(COURSE_EL),
  'course-en.ts': JSON.stringify(COURSE_EN),
  'guidedExercises.ts': JSON.stringify(GUIDED_EXERCISES),
  'practiceTexts.ts': JSON.stringify(PRACTICE_TEXTS),
  'microdoses.ts': JSON.stringify(MICRODOSES_EXERCISES),
  'breathPatterns.ts': JSON.stringify(BREATH_PATTERNS),
  'faq.ts': JSON.stringify(KNOWLEDGE_FAQ),
  'concepts.ts': JSON.stringify(KNOWLEDGE_CONCEPTS),
  'narration.json': JSON.stringify(narration),
  'workbook_el.md': book('el'),
  'workbook_en.md': book('en'),
};

describe('"Close your eyes" is always a choice', () => {
  // Every "close your eyes" goes with "if you like" (or offers another way,
  // "or lower your gaze"). Closed eyes can unsettle someone with trauma.
  const EL = /(?<!\p{L})κλε[ιί]σε\s+(?:απαλά\s+)?τα\s+μάτια(?:\s+σου)?([^.;·]*)/giu;
  const EN = /(?<![-\p{L}])close\s+(?:your\s+)?eyes([^.;·]*)/giu;
  const choiceEl = /^\s*,?\s*(αν (θέλεις|σε βοηθά|αυτό σε βοηθάει)|ή\s)/u;
  const choiceEn = /^\s*,?\s*(if (you like|you wish|it helps)|or\s)/iu;

  for (const [name, text] of Object.entries(SOURCES)) {
    it(name, () => {
      const plain = text.replace(/\\n/g, ' ');
      for (const m of plain.matchAll(EL)) expect(m[1], `${name}: «${m[0].slice(0, 60)}»`).toMatch(choiceEl);
      for (const m of plain.matchAll(EN)) expect(m[1], `${name}: "${m[0].slice(0, 60)}"`).toMatch(choiceEn);
    });
  }

  it('the chapter 3 exercise says the eyes may stay open, in the book and the app', () => {
    const ch3 = (l: 'el' | 'en') => CHAPTERS_DATA[l].find(c => c.num === 3)!.exercise!.steps[0];
    expect(ch3('el')).toContain('Τα μάτια μπορούν να μείνουν ανοιχτά');
    expect(ch3('en')).toContain('Eyes may stay open');
    expect(book('el')).toContain('Τα μάτια μπορούν να μείνουν ανοιχτά');
    expect(book('en')).toContain('Eyes may stay open');
  });
});

describe('the book\'s safety notes, word for word', () => {
  it('the note on drifting away (Chapter 4) is the book\'s and the chapter\'s own', () => {
    for (const l of ['el', 'en'] as const) {
      const note = `${DRIFT_NOTE.body[l]} ${DRIFT_NOTE.close[l]}`;
      expect(flat(book(l)), l).toContain(flat(note));
      const ch4 = CHAPTERS_DATA[l].find(c => c.num === 4)!;
      expect(ch4.theorySections.flatMap(s => s.paragraphs).map(flat).join(' '), l).toContain(flat(note));
    }
  });

  it('the welcome says when to stop, as the note at the start of the book', () => {
    for (const l of ['el', 'en'] as const) expect(flat(book(l)), l).toContain(translations['onboarding.stop'][l]);
  });
});

describe('the safety review (12/12/2026)', () => {
  // The author (12/12): the book does not change again. The belly on the long exhale is in the
  // app's practice guides only; the book and its chapters in the app keep their own wording.
  it('the long exhale: the belly draws in gently in the practice guides; the book keeps its wording', () => {
    for (const name of ['chapters.ts', 'workbook_el.md', 'workbook_en.md']) {
      expect(SOURCES[name], name).not.toContain('η κοιλιά μαζεύεται απαλά, χωρίς ζόρισμα');
      expect(SOURCES[name], name).not.toContain('the belly draws in gently, without strain');
    }
    expect(SOURCES['workbook_en.md']).toContain('there is no need to draw the belly in');
    expect(SOURCES['breathPatterns.ts']).toContain('η κοιλιά μαζεύεται απαλά, χωρίς ζόρισμα');
    expect(SOURCES['breathPatterns.ts']).toContain('the belly draws in gently, without strain');
  });

  it('sky gazing in the Program: never at the sun', () => {
    expect(SOURCES['course-el.ts']).toContain('ποτέ στον ήλιο');
    expect(SOURCES['course-en.ts']).toContain('never at the sun');
    expect(SOURCES['course-el.ts']).not.toMatch(/κοίταξε ψηλά στον ουρανό\.\"/);
  });

  it('4-2-7: if the pause tightens anything, skip it', () => {
    const p = BREATH_PATTERNS.find(b => b.id === '4-2-7-1')!;
    expect(p.desc.el).toContain('παράλειψέ την');
    expect(p.desc.en).toContain('skip it');
  });

  it('one name for the rhythms: 4-2-6-1 and the flows\' pauses are variations, not "the method\'s rhythm"', () => {
    for (const name of ['breathPatterns.ts', 'practiceTexts.ts', 'faq.ts']) {
      expect(SOURCES[name], name).not.toMatch(/ρυθμός της μεθόδου|ρυθμός του Τετραπλού Άξονα|method's rhythm|Fourfold Axis rhythm/);
    }
  });

  it('the health note goes with the long pauses (4 s or more), and only there', () => {
    const withNote = BREATH_PATTERNS.filter(b => hasLongPause(b.phases)).map(b => b.id).sort();
    expect(withNote).toEqual(expect.arrayContaining(['4-7-8', 'box-breathing', 'taichi-active', 'lotus-active']));
    for (const id of ['breath-5-5', 'breath-4-6', '4-2-7-1', 'cyclic-sigh', 'sos-breath']) expect(withNote, id).not.toContain(id);
    expect(HEALTH_NOTE.el).toMatch(/γιατρό/);
    expect(HEALTH_NOTE.en).toMatch(/doctor/);
  });

  it('the shared stop line, in both languages', () => {
    expect(STOP_LINE.el).toMatch(/σταμάτα/);
    expect(STOP_LINE.en).toMatch(/stop/);
    // Shorter since 22/12, with every sign and the way back still in it.
    for (const w of ['ζάλη', 'αέρας', 'απόσταση', 'κοίτα γύρω σου', 'πού στηρίζεσαι', 'Δεν χρειάζεται να τελειώσεις']) expect(STOP_LINE.el).toContain(w);
    for (const w of ['dizziness', 'air', 'distant', 'look around you', 'holding you', 'do not need to finish']) expect(STOP_LINE.en).toContain(w);
  });
});
