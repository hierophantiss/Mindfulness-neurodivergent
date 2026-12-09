import { execFileSync } from 'child_process';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { CHAPTERS_DATA } from '../data/chapters';
import { CHAPTER_TAKEAWAYS } from '../data/takeaways';
import narration from '../data/narration.json';
import { buildChapterSegments, textHash, toSentences, toSpeech } from './chapterReading';

/**
 * What the voice hears: typographic marks (« » “ ”, & and + in Greek, the
 * middle dot in English) are taken out in ONE place, voice_text() in
 * tools/audiobook/synth.py, just before the text is sent to the voice, for the
 * app's chapters, the book and the animations alike. The reader's text keeps
 * them, so the hashes in the timing maps (textHash of that text) do not change.
 */

const tools = path.resolve(__dirname, '../../tools/audiobook');

/** Runs synth.voice_text over the texts (null if Python is not there). */
function voiceText(texts: { text: string; locale: string }[]): string[] | null {
  const code = [
    'import json, sys',
    `sys.path.insert(0, ${JSON.stringify(tools)})`,
    'import synth',
    'items = json.loads(sys.stdin.read())',
    'print(json.dumps([synth.voice_text(i["text"], i["locale"]) for i in items], ensure_ascii=False))',
  ].join('\n');
  try {
    return JSON.parse(execFileSync('python3', ['-I', '-c', code], { input: JSON.stringify(texts), encoding: 'utf-8' }));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw e;
  }
}

const hasPython = voiceText([]) !== null;
const LOCALE = { el: 'el-GR', en: 'en-US' } as const;

describe('the text on screen keeps its marks (the hashes stay)', () => {
  it('the reader text still has the guillemets, and its hash is of that text', () => {
    const text = toSpeech('Η Βαρύτητα: Το Αναμφίβολο «Εδώ»', 'el');
    expect(text).toBe('Η Βαρύτητα: Το Αναμφίβολο «Εδώ»');
    expect(textHash(text)).toBe(textHash('Η Βαρύτητα: Το Αναμφίβολο «Εδώ»'));
  });
});

describe.skipIf(!hasPython)('what the voice hears (synth.voice_text)', () => {
  it('drops quotation marks and reads symbols as words', () => {
    const out = voiceText([
      { text: 'Η Βαρύτητα: Το Αναμφίβολο «Εδώ»', locale: 'el-GR' },
      { text: 'Σώμα, Γείωση & Βαρύτητα.', locale: 'el-GR' },
      { text: 'Σώμα (Γείωση) + Αναπνοή (Ρυθμός).', locale: 'el-GR' },
      { text: 'το μέλλον· χρήσιμο εργαλείο', locale: 'el-GR' },
      { text: 'PNAS.· Fehmi, L. & Robbins, J.', locale: 'el-GR' },
      { text: 'LESS INPUT·', locale: 'en-US' },
      { text: 'Body· Breath· Attention· Space.', locale: 'en-US' },
      { text: 'Don’t “fix” anything, Body & Breath.', locale: 'en-US' },
    ]);
    expect(out).toEqual([
      'Η Βαρύτητα: Το Αναμφίβολο Εδώ',
      'Σώμα, Γείωση και Βαρύτητα.',
      'Σώμα (Γείωση) και Αναπνοή (Ρυθμός).',
      'το μέλλον· χρήσιμο εργαλείο',
      'PNAS. Fehmi, L. και Robbins, J.',
      'LESS INPUT.',
      'Body, Breath, Attention, Space.',
      'Don’t fix anything, Body & Breath.',
    ]);
  });

  it('leaves text that needs nothing exactly as it is (its spoken audio is reused)', () => {
    const plain = ['Η βαρύτητα είναι πάντα εδώ.', 'Breathe in…', 'Ρυθμός 4, 7, 8.'];
    expect(voiceText(plain.map((text) => ({ text, locale: 'el-GR' })))).toEqual(plain);
  });

  it('no chapter sentence and no animation line reaches the voice with a mark it would read out', () => {
    const items: { text: string; locale: string; where: string }[] = [];
    for (const lang of ['el', 'en'] as const) {
      for (const chapter of CHAPTERS_DATA[lang]) {
        for (const s of buildChapterSegments(chapter, CHAPTER_TAKEAWAYS[lang][chapter.num], lang)) {
          for (const text of toSentences(s.text)) items.push({ text, locale: LOCALE[lang], where: `${lang} ${chapter.num} ${s.key}` });
        }
      }
    }
    for (const [id, langs] of Object.entries(narration as Record<string, unknown>)) {
      if (id.startsWith('_')) continue;
      for (const [lang, scenes] of Object.entries(langs as Record<string, { say?: string }[][]>)) {
        for (const step of scenes.flat()) if (step.say) items.push({ text: step.say, locale: LOCALE[lang as 'el' | 'en'], where: `anim ${id} ${lang}` });
      }
    }
    const out = voiceText(items)!;
    const bad = out
      .map((text, i) => ({ text, where: items[i].where, el: items[i].locale === 'el-GR' }))
      .filter(({ text, el }) => /[«»‹›“”„‟]/.test(text) || (el && /\s[&+]\s/.test(text)) || (!el && /·/.test(text)));
    expect(bad).toEqual([]);
  });
});
