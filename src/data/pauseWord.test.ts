import { describe, it, expect } from 'vitest';
import { BREATH_PATTERNS } from './breathPatterns';
import { PRACTICE_TEXTS } from './practiceTexts';
import { MICRODOSES_EXERCISES } from './microdoses';
import { PRACTICES } from './afterPractice';
import { KNOWLEDGE_CONCEPTS } from './concepts';
import { KNOWLEDGE_FAQ } from './faq';
import { COURSE_EL } from './course-el';
import { COURSE_EN } from './course-en';
import { GUIDED_EXERCISES } from './guidedExercises';
import { T as PRIVACY } from './pages/privacy';

// One word for a pause in the breath, everywhere in the app (decision 28/11):
// «Παύση» / "Pause", never «κράτημα» / "hold".

/** Every string inside a piece of data, however deep. */
function strings(x: unknown, out: string[] = []): string[] {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(v => strings(v, out));
  else if (x && typeof x === 'object') Object.values(x).forEach(v => strings(v, out));
  return out;
}

const ALL = strings([
  BREATH_PATTERNS, PRACTICE_TEXTS, MICRODOSES_EXERCISES, PRACTICES, KNOWLEDGE_CONCEPTS,
  KNOWLEDGE_FAQ, COURSE_EL, COURSE_EN, GUIDED_EXERCISES, PRIVACY,
]);

// "Hold" for the breath: "inhale 4, hold 2", "4 in, 2 hold", "no holding",
// "without a hold", "holding the breath", "if holding…", "the 7-second hold".
// (The ground that holds you, or holding a posture, are not pauses.)
const EN_BREATH_HOLD = new RegExp([
  String.raw`\bhold(ing)? \d`,
  String.raw`\d,? hold\b`,
  String.raw`\b(no|without|with no|without a|with a|longer) hold(ing)?\b(?! (anything|on|them|it)\b)`,
  String.raw`\bhold(ing)? (the|your) breath`,
  String.raw`\bif holding\b`,
  String.raw`\b(inhale|exhale), hold\b`,
  String.raw`-second hold\b`,
  String.raw`\bhold gently\b`,
].join('|'), 'i');

describe('a pause in the breath is called a pause', () => {
  it('no «κράτημα» (or «κράτηση») in the texts of the practices', () => {
    const found = ALL.filter(s => /κράτημα|κρατήματ|κράτηση/i.test(s));
    expect(found).toEqual([]);
  });

  it('no "hold" for a pause in the English texts', () => {
    const found = ALL.filter(s => EN_BREATH_HOLD.test(s));
    expect(found).toEqual([]);
  });

  it('the rhythms read "pause": box breathing and 4-2-6-1', () => {
    const box = BREATH_PATTERNS.find(p => p.id === 'box-breathing' || /box/i.test(p.title.en));
    expect(box && strings(box).join(' ')).toMatch(/inhale, pause, exhale, pause/);
    expect(strings(BREATH_PATTERNS).join(' ')).toMatch(/inhale 4, pause 2, exhale 6, pause 1/);
    expect(strings(BREATH_PATTERNS).join(' ')).toMatch(/εισπνοή 4, παύση 2, εκπνοή 6, παύση 1/);
  });
});
