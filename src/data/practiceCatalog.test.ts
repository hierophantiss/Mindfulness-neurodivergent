import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, it, expect } from 'vitest';
import { PRACTICE_CATALOG, CHECKIN_TAGS, forTag, pickForTag, pickWithUsage, usageFromLogs } from './practiceCatalog';
import { CHECKIN_OPTIONS, CHECKIN_DETAILS, getCheckinActions, getAllForChoice } from './stateCheckin';
import { BREATH_PATTERNS } from './breathPatterns';
import { GUIDED_EXERCISES } from './guidedExercises';
import { MICRODOSES_EXERCISES } from './microdoses';
import { STUDY_NOTES } from './studyNotes';
import { PRACTICE_TEXTS } from './practiceTexts';
import { SHORT_BREATHS, shortBreathPath, shortBreathFor, shortBreathCycles, doseOfOldPage } from './shortBreath';

// Mirrors the router: /practice/breath/:id is a pattern if the id is one,
// otherwise it falls through to the exercise page, which knows guided
// exercises and microdoses.
const opensRealExercise = (path: string) => {
  // A rhythmic small dose: its breathing guide, short (?dose=, data/shortBreath.ts).
  const [page, query] = path.split('?');
  if (query) {
    const dose = new URLSearchParams(query).get('dose');
    const id = page.split('/').pop()!;
    return page.startsWith('/practice/breath/') && BREATH_PATTERNS.some(p => p.id === id) && !!shortBreathFor(dose, id);
  }
  const parts = path.split('/');
  if (parts[1] !== 'practice' || parts.length !== 4) return true;
  const id = parts[3];
  if (parts[2] === 'breath' && BREATH_PATTERNS.some(p => p.id === id)) return true;
  return Boolean(GUIDED_EXERCISES[id]) ||
    MICRODOSES_EXERCISES.some(m => m.link.split('/').pop() === id || m.id === id);
};

describe('practice catalogue', () => {
  it('every tag points at a practice that exists', () => {
    const ids = new Set(PRACTICE_CATALOG.map(i => i.id));
    for (const id of Object.keys(CHECKIN_TAGS)) expect(ids.has(id), id).toBe(true);
  });

  it('every practice opens its own exercise, not a fallback', () => {
    for (const i of PRACTICE_CATALOG) expect(opensRealExercise(i.path), `${i.id} → ${i.path}`).toBe(true);
    for (const m of MICRODOSES_EXERCISES) expect(opensRealExercise(m.link), `${m.id} → ${m.link}`).toBe(true);
  });

  it('paths are unique', () => {
    const paths = PRACTICE_CATALOG.map(i => i.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('each check-in choice has a practice of every kind it asks for', () => {
    for (const opt of CHECKIN_OPTIONS) {
      expect(pickForTag(opt.id, opt.kinds).length, opt.id).toBe(opt.kinds.length);
      if (opt.id === 'unsure') continue;
      expect(getCheckinActions(opt.id).length).toBeGreaterThanOrEqual(2);
      expect(forTag(opt.id).length).toBeGreaterThan(2);
    }
  });

  it('picks stay the same within a day and change across days', () => {
    expect(pickForTag('hyper', ['dose'], [], 100)).toEqual(pickForTag('hyper', ['dose'], [], 100));
    const week = new Set(Array.from({ length: 7 }, (_, d) => pickForTag('hyper', ['dose'], [], d)[0].id));
    expect(week.size).toBeGreaterThan(1);
  });

  it('"not sure" offers exactly one practice and no list', () => {
    expect(getCheckinActions('unsure')).toHaveLength(1);
    expect(getAllForChoice('unsure')).toHaveLength(0);
  });

  it('tension always offers SOS', () => {
    expect(getCheckinActions('hyper').some(a => a.path.endsWith('sos-breath'))).toBe(true);
  });

  it('the second step has at most four choices (five in tension), each with a step and real practices', () => {
    for (const [state, list] of Object.entries(CHECKIN_DETAILS)) {
      expect(list!.length, state).toBeLessThanOrEqual(state === 'hyper' ? 5 : 4);
      for (const d of list!) {
        expect(d.step.el && d.step.en, d.id).toBeTruthy();
        for (const a of d.actions) if (a.path) expect(opensRealExercise(a.path), `${d.id} → ${a.path}`).toBe(true);
      }
    }
  });

  it('with history, the most-done practice keeps its place, and the rest are new to the person', () => {
    const counts = { 'jaw-release': 5, '4-2-6-1': 2 };
    const picks = pickWithUsage('hyper', ['dose', 'breath'], counts, [], 10);
    expect(picks[0].id).toBe('jaw-release');
    expect(picks).toHaveLength(2);
    expect(counts[picks[1].id as keyof typeof counts]).toBeUndefined();
  });

  it('with history, a real practice still comes first: the most-done small dose goes second', () => {
    const counts = { 'jaw-release': 9, 'breath-4-6': 2 };
    const picks = pickWithUsage('hyper', ['breath', 'dose'], counts, [], 10);
    // The first place takes the familiar breath; the favourite small dose keeps the second.
    expect(picks.map(i => i.id)).toEqual(['breath-4-6', 'jaw-release']);
    // No breath done before: the first place is the day's breath, the favourite dose still second.
    const fresh = pickWithUsage('hyper', ['breath', 'dose'], { 'jaw-release': 9 }, [], 10);
    expect(fresh[0].kind).toBe('breath');
    expect(fresh[1].id).toBe('jaw-release');
  });

  it('without history, picks are the daily rotation', () => {
    expect(pickWithUsage('hypo', ['movement', 'dose'], {}, [], 42)).toEqual(pickForTag('hypo', ['movement', 'dose'], [], 42));
  });

  it("today's practice does not change today's picks", () => {
    const now = new Date('2026-10-15T09:00:00Z');
    const logs = [
      { itemId: 'jaw-release', timestamp: '2026-10-14T08:00:00Z', completed: true },
      { itemId: 'soft-belly', timestamp: '2026-10-15T08:30:00Z', completed: true },
      { itemId: 'gravity-sink', timestamp: '2026-10-13T08:00:00Z', completed: false },
    ];
    expect(usageFromLogs(logs, now)).toEqual({ 'jaw-release': 1 });
  });

  it('a microdose logged under its guided exercise still counts', () => {
    // open-presence opens /practice/space/soft-eyes and is logged as soft-eyes
    const picks = pickWithUsage('balanced', ['dose', 'movement'], { 'soft-eyes': 3 }, [], 1);
    expect(picks[0].id).toBe('open-presence');
  });

  it('"a few seconds" gives only microdoses up to a minute; "a few minutes" none', () => {
    for (const id of ['hyper', 'hypo', 'balanced'] as const) {
      const short = getCheckinActions(id, {}, 'seconds').filter(a => !a.path.endsWith('sos-breath') && !a.read);
      const shortItems = short.map(a => PRACTICE_CATALOG.find(i => i.path === a.path)!);
      expect(shortItems.every(i => i.kind === 'dose' && i.seconds <= 60), id).toBe(true);
      const long = getCheckinActions(id, {}, 'minutes').filter(a => !a.path.endsWith('sos-breath') && !a.read);
      const longItems = long.map(a => PRACTICE_CATALOG.find(i => i.path === a.path)!);
      expect(longItems.every(i => i.kind !== 'dose'), id).toBe(true);
      expect(short.length).toBeGreaterThan(0);
      expect(long.length).toBeGreaterThan(0);
    }
  });

  it('every study cited under "Why this works" has an asterisk note', () => {
    const refs = new Set<string>();
    for (const m of MICRODOSES_EXERCISES as any[]) if (m.evidence) refs.add(m.evidence.ref);
    for (const b of BREATH_PATTERNS as any[]) if (b.evidence) refs.add(b.evidence.ref);
    for (const g of Object.values(GUIDED_EXERCISES) as any[]) if (g.evidence) refs.add(g.evidence.ref);
    for (const r of refs) expect(STUDY_NOTES[r], r).toBeTruthy();
  });
});

describe('tension starts from the body and the breath', () => {
  it('offers no practice that turns attention outwards', () => {
    const outward = forTag('hyper').filter(i => (i.axis === 'attention' || i.axis === 'space') && i.id !== 'triple-anchor');
    expect(outward.map(i => i.id)).toEqual([]);
  });
});

describe('numbness starts with gentle activation', () => {
  it('offers no open-space practice, and offers the voice', () => {
    const hypo = forTag('hypo');
    expect(hypo.filter(i => i.axis === 'space').map(i => i.id)).toEqual([]);
    expect(hypo.some(i => i.kind === 'voice')).toBe(true);
  });

  it('no tag hides inside a comment (a line comment swallows what follows it)', () => {
    const src = readFileSync(resolve('src/data/practiceCatalog.ts'), 'utf8');
    const swallowed = src.split('\n').filter(line => /\/\/.*'[\w-]+':\s*\[/.test(line));
    expect(swallowed).toEqual([]);
    expect(CHECKIN_TAGS['sos-breath']).toEqual(['hyper']);
    expect(CHECKIN_TAGS['be-like-a-flower-5-5']).toEqual(['hypo', 'balanced']);
  });
});

describe('in numbness, cyclic sighing comes after the bodily suggestions', () => {
  it('is the last suggestion, never the first, whatever the person has done before', () => {
    const histories: Record<string, number>[] = [{}, { 'cyclic-sigh': 40, 'cyclic-sigh-short': 40 }, { 'tai-chi-tree': 3 }];
    for (const counts of histories) {
      const picks = getCheckinActions('hypo', counts);
      expect(picks.map(a => a.path).slice(-1)).toEqual(['/practice/breath/cyclic-sigh']);
      expect(picks[0].path).not.toMatch(/cyclic-sigh/);
      expect(picks.length).toBeGreaterThan(1);
    }
    expect(getCheckinActions('hypo', {}, 'seconds').slice(-1).map(a => a.path)).toEqual([shortBreathPath('cyclic-sigh-short')]);
    expect(getCheckinActions('hypo', {}, 'minutes').slice(-1).map(a => a.path)).toEqual(['/practice/breath/cyclic-sigh']);
    // It is not in numbness's daily rotation, so it can never come first from there.
    expect(CHECKIN_TAGS['cyclic-sigh']).not.toContain('hypo');
  });
});

describe('in tension, no held breath', () => {
  it('the breaths offered for tension are 4-6 and cyclic sighing, without a hold', () => {
    const breaths = forTag('hyper').filter(i => i.kind === 'breath' && i.id !== 'sos-breath').map(i => i.id);
    expect(breaths).toEqual(['breath-4-6', 'cyclic-sigh']);
    for (const id of breaths) {
      const p = BREATH_PATTERNS.find(b => b.id === id)!;
      expect(p.phases.some(ph => ph.armFrom === ph.armTo), id).toBe(false);
    }
    // SOS is offered on its own (pinned); the suggestion beside it is one of the two, day by day.
    expect(getCheckinActions('hyper')[0].path).toMatch(/\/(breath-4-6|cyclic-sigh)$/);
    const days = new Set(Array.from({ length: 4 }, (_, d) => pickForTag('hyper', ['breath'], ['/practice/breath/sos-breath'], d)[0].id));
    expect([...days].sort()).toEqual(['breath-4-6', 'cyclic-sigh']);
  });

  it('cyclic sighing is offered for tension, in full and as a small dose of about 30 seconds', () => {
    expect(CHECKIN_TAGS['cyclic-sigh']).toEqual(['hyper']);
    expect(CHECKIN_TAGS['cyclic-sigh-short']).toEqual(['hyper']);
    const dose = PRACTICE_CATALOG.find(i => i.id === 'cyclic-sigh-short')!;
    expect(dose.kind).toBe('dose');
    // It opens the cyclic-sighing guide, three breaths: 30 seconds at 3-1-6, as its card says.
    expect(dose.path).toBe('/practice/breath/cyclic-sigh?dose=cyclic-sigh-short');
    expect(dose.seconds).toBe(30);
    expect(dose.dur).toEqual({ el: '30 δευτ.', en: '30 sec' });
    const sigh = BREATH_PATTERNS.find(b => b.id === 'cyclic-sigh')!;
    expect(shortBreathCycles(SHORT_BREATHS['cyclic-sigh-short'], sigh.totalCycleDurationMs) * sigh.totalCycleDurationMs).toBe(30_000);
    expect(GUIDED_EXERCISES['cyclic-sigh-short']).toBeUndefined();
    // "A few seconds" can offer it.
    expect(forTag('hyper').filter(i => i.kind === 'dose' && i.seconds <= 60).map(i => i.id)).toContain('cyclic-sigh-short');
  });
});

describe('the rhythmic small doses open the breathing guide, short (the author, 12/12/2026)', () => {
  const guideOf = (id: string) => BREATH_PATTERNS.find(b => b.id === id)!;
  const seconds = (dose: string) => {
    const p = guideOf(SHORT_BREATHS[dose].pattern);
    return (shortBreathCycles(SHORT_BREATHS[dose], p.totalCycleDurationMs) * p.totalCycleDurationMs) / 1000;
  };

  it('each opens its own guide, and nothing else does', () => {
    expect(Object.fromEntries(Object.entries(SHORT_BREATHS).map(([d, s]) => [d, s.pattern]))).toEqual({
      'rhythm-5-5': 'breath-5-5', 'breath-4-2-7': '4-2-7-1', 'cyclic-sigh-short': 'cyclic-sigh', 'humming-vibration': 'bhramari-humming',
    });
    for (const dose of Object.keys(SHORT_BREATHS)) {
      expect(guideOf(SHORT_BREATHS[dose].pattern), dose).toBeTruthy();
      const m = MICRODOSES_EXERCISES.find(x => x.id === dose)!;
      // Still in the Small doses list, pointing to the guide; the check-in offers the same address.
      expect(m.link, dose).toBe(shortBreathPath(dose));
      expect(PRACTICE_CATALOG.find(i => i.id === dose)!.path, dose).toBe(shortBreathPath(dose));
      // No page of text and timer of its own any more.
      expect(GUIDED_EXERCISES[SHORT_BREATHS[dose].oldPage], dose).toBeUndefined();
    }
    // The non-rhythmic breath doses keep their pages.
    for (const dose of ['nostril-touch', 'breath-path', 'ocean-breath', 'stealth-breath']) {
      expect(MICRODOSES_EXERCISES.find(x => x.id === dose)!.link, dose).not.toContain('?');
    }
  });

  it('for about a minute (5-5, 4-2-7, humming) or two-three sighs (~30 s), ending on a whole breath', () => {
    expect(seconds('rhythm-5-5')).toBe(60);
    expect(seconds('humming-vibration')).toBe(60);
    expect(seconds('breath-4-2-7')).toBeGreaterThanOrEqual(50);
    expect(seconds('breath-4-2-7')).toBeLessThanOrEqual(70);
    expect(seconds('cyclic-sigh-short')).toBe(30);
    // The card says what the guide runs.
    for (const dose of Object.keys(SHORT_BREATHS)) {
      const m = MICRODOSES_EXERCISES.find(x => x.id === dose)!;
      expect(Math.abs(m.maxSeconds - seconds(dose)), dose).toBeLessThanOrEqual(5);
    }
  });

  it('their old addresses still open them (the guide, short)', () => {
    expect(doseOfOldPage('rhythm-5-5')).toBe('rhythm-5-5');
    expect(doseOfOldPage('breath-4-2-7')).toBe('breath-4-2-7');
    expect(doseOfOldPage('cyclic-sigh-short')).toBe('cyclic-sigh-short');
    expect(doseOfOldPage('vocal-vibration')).toBe('humming-vibration');
    expect(doseOfOldPage('breath-5-5')).toBeUndefined();
    const redirects = readFileSync(resolve('public/_redirects'), 'utf8');
    for (const [dose, s] of Object.entries(SHORT_BREATHS)) {
      for (const l of ['el', 'en']) {
        expect(redirects, `${l} ${s.oldPage}`).toMatch(new RegExp(`^/${l}/practice/breath/${s.oldPage}\\s+/${l}${shortBreathPath(dose).replace(/[?]/g, '\\?')}\\s+301$`, 'm'));
      }
    }
  });

  it('a dose only shortens its own guide', () => {
    expect(shortBreathFor('breath-4-2-7', '4-2-7-1')?.dose).toBe('breath-4-2-7');
    expect(shortBreathFor('breath-4-2-7', 'breath-4-6')).toBeNull();
    expect(shortBreathFor('nostril-touch', 'breath-5-5')).toBeNull();
    expect(shortBreathFor(null, 'breath-5-5')).toBeNull();
  });

  it('a short dose done before still counts for the check-in (logged under its own id)', () => {
    const picks = pickWithUsage('balanced', ['dose'], { 'breath-4-2-7': 4 }, [], 3);
    expect(picks[0].id).toBe('breath-4-2-7');
  });
});

describe('4-2-7 is for a quiet moment, never for tension (the book, Chapter 2)', () => {
  it('the small dose says what the book says', () => {
    expect(PRACTICE_TEXTS['breath-4-2-7'].sub).toEqual({ el: 'Σε ήσυχη στιγμή, για βαθιά χαλάρωση.', en: 'In a quiet moment, for deep relaxation.' });
  });

  it('no text calls 4-2-7 a rhythm for tension', () => {
    const texts: string[] = [];
    for (const t of Object.values(PRACTICE_TEXTS)) texts.push(t.card?.el ?? '', t.card?.en ?? '', t.sub?.el ?? '', t.sub?.en ?? '', t.title?.el ?? '', t.title?.en ?? '');
    for (const b of BREATH_PATTERNS) texts.push(b.desc.el, b.desc.en, b.subtitle.el, b.subtitle.en);
    for (const m of MICRODOSES_EXERCISES) texts.push(m.desc.el, m.desc.en);
    const forTension = texts.filter(t => /4-2-7/.test(t) && /(για την ένταση|for tension)/i.test(t));
    expect(forTension).toEqual([]);
  });

  it('4-2-7 is not offered in tension', () => {
    const hyper = forTag('hyper').map(i => i.id);
    expect(hyper).not.toContain('breath-4-2-7');
    expect(hyper).not.toContain('4-2-7-1');
  });
});

describe('tension: no practice that rests in or holds the breath (the author, 12/12/2026)', () => {
  it('the Invisible Breath and alternate-nostril breathing are for calm, not tension', () => {
    expect(CHECKIN_TAGS['stealth-breath']).toEqual(['balanced']);
    expect(CHECKIN_TAGS['nadi-shodhana']).toEqual(['balanced']);
    expect(forTag('hyper').map(i => i.id)).not.toEqual(expect.arrayContaining(['stealth-breath']));
    expect(forTag('hyper').map(i => i.id)).not.toEqual(expect.arrayContaining(['nadi-shodhana']));
  });

  it('no breathing pattern with a hold is tagged for tension', () => {
    const held = forTag('hyper').filter(i => i.kind === 'breath' || i.kind === 'dose')
      .map(i => BREATH_PATTERNS.find(b => b.id === i.id || b.id === SHORT_BREATHS[i.id]?.pattern))
      .filter((b): b is (typeof BREATH_PATTERNS)[number] => !!b && b.category === 'breath')
      .filter(b => b.phases.some(ph => ph.armFrom === ph.armTo))
      .map(b => b.id);
    expect(held).toEqual([]);
  });

  it('in tension, a pause of at most 1 s (before a sound, in a flow); nothing longer (the author, 12/12)', () => {
    const long = forTag('hyper')
      .map(i => ({ i, b: BREATH_PATTERNS.find(b => b.id === i.id || b.id === SHORT_BREATHS[i.id]?.pattern) }))
      .filter(({ b }) => b && b.phases.some(ph => ph.armFrom === ph.armTo && ph.dur > 1000))
      .map(({ i }) => i.id);
    expect(long).toEqual([]);
    // These stay in tension, with their 1 s pause.
    for (const id of ['bhramari-humming', 'aum-resonance', 'taichi-fourfold']) expect(CHECKIN_TAGS[id], id).toContain('hyper');
    expect(CHECKIN_TAGS['c-major-resonance']).not.toContain('hyper');
  });

  it('«ΟΥ» (2 s pause) is offered for calm and numbness, not tension (the author, 12/12)', () => {
    expect(CHECKIN_TAGS['c-major-resonance']).toEqual(['balanced', 'hypo']);
    expect(forTag('balanced').map(i => i.id)).toContain('c-major-resonance');
    expect(forTag('hypo').map(i => i.id)).toContain('c-major-resonance');
  });
});

describe('numbness: the box rhythm stays (the author: a hold can help to breathe better there)', () => {
  it('box breathing and the box flows are offered for numbness', () => {
    for (const id of ['box-breathing', 'taichi-box', 'lotus-box']) expect(CHECKIN_TAGS[id], id).toContain('hypo');
  });
});

describe('the home suggestion: a real practice first, small doses after it', () => {
  const histories: Record<string, number>[] = [
    {}, { 'jaw-release': 12 }, { 'short-moment': 20, 'breath-5-5': 1 }, { 'contact-observe': 7, 'eye-horizon': 3 }, { 'rhythm-5-5': 9 },
  ];

  it('with no time chosen, the first suggestion is never a small dose', () => {
    for (const id of ['hyper', 'hypo', 'balanced'] as const) {
      for (const counts of histories) {
        for (let day = 0; day < 14; day++) {
          const first = pickWithUsage(id, CHECKIN_OPTIONS.find(o => o.id === id)!.kinds, counts, [], day)[0];
          expect(first.kind, `${id} day ${day} ${JSON.stringify(counts)}`).not.toBe('dose');
        }
        const first = getCheckinActions(id, counts)[0];
        expect(PRACTICE_CATALOG.find(i => i.path === first.path)?.kind, id).not.toBe('dose');
        // A small dose is among the next ones.
        expect(getCheckinActions(id, counts).some(a => PRACTICE_CATALOG.find(i => i.path === a.path)?.kind === 'dose'), id).toBe(true);
      }
    }
  });

  it('in "a few seconds" the small doses stay', () => {
    for (const id of ['hyper', 'hypo', 'balanced'] as const) {
      const first = getCheckinActions(id, {}, 'seconds')[0];
      expect(PRACTICE_CATALOG.find(i => i.path === first.path)?.kind, id).toBe('dose');
    }
  });
});

describe('calm: Space and Attention first, as the card says', () => {
  it('the first suggestion is a Space or Attention practice, whatever was done before', () => {
    const histories: Record<string, number>[] = [{}, { 'breath-5-5': 30 }, { '5-5': 12, 'box-breathing': 4 }, { 'sky-clouds': 2 }, { 'rhythm-5-5': 9 }];
    for (const counts of histories) {
      for (let day = 0; day < 14; day++) {
        const opt = CHECKIN_OPTIONS.find(o => o.id === 'balanced')!;
        const first = pickWithUsage('balanced', opt.kinds, counts, [], day)[0];
        expect(['space', 'attention'], `${first.id} ${JSON.stringify(counts)}`).toContain(first.axis);
      }
      const first = getCheckinActions('balanced', counts)[0];
      expect(['space', 'attention']).toContain(first.axis);
      // In "a few seconds" too.
      expect(['space', 'attention']).toContain(getCheckinActions('balanced', counts, 'seconds')[0].axis);
    }
  });

  it('a breathing pattern comes lower, and opens the guide', () => {
    const actions = getCheckinActions('balanced').filter(a => !a.read);
    const breathAt = actions.findIndex(a => PRACTICE_CATALOG.find(i => i.path === a.path)?.kind === 'breath');
    expect(breathAt).toBeGreaterThan(1);
    expect(actions[breathAt].path).toMatch(/^\/practice\/breath\//);
  });

  it('beside the suggestion: the Rabbit Hole and «Continue the book»', () => {
    const reads = getCheckinActions('balanced').filter(a => a.read);
    expect(reads.map(a => a.title.el)).toEqual(['Η Κουνελότρυπα', 'Συνέχισε το βιβλίο']);
    expect(reads.map(a => a.title.en)).toEqual(['The Rabbit Hole', 'Continue the book']);
    expect(reads[1].book).toBe(true);
    // Nothing read yet: chapter 1 (the page itself asks lib/readingSpot where you left off).
    expect(reads[1].path).toBe('/chapters/1');
  });
});

describe('«Κλείδωμα» is hyperfocus, not numbness (Chapter 5)', () => {
  it('is offered under tension, not numbness, with grounding first', () => {
    expect(CHECKIN_DETAILS.hypo!.map(d => d.id)).not.toContain('hyperfocus');
    const locked = CHECKIN_DETAILS.hyper!.find(d => d.id === 'hyperfocus')!;
    expect(locked.actions[0].path).toBe('/practice/body/contact-observe');
  });
  it('numbness offers no open-space step', () => {
    for (const d of CHECKIN_DETAILS.hypo!) for (const a of d.actions) expect(a.path, d.id).not.toMatch(/\/practice\/space\//);
  });
});

describe('hand on belly, hand on chest · 5-5 (the author\'s idea, 12/12)', () => {
  it('is a 5-5 breath with no hold, offered for calm and numbness, not tension', () => {
    const p = BREATH_PATTERNS.find(b => b.id === 'hands-belly-chest')!;
    expect(p.hands).toBe(true);
    expect(p.phases.map(ph => ph.dur)).toEqual([5000, 5000]);
    expect(p.phases.some(ph => ph.armFrom === ph.armTo)).toBe(false);
    expect(CHECKIN_TAGS['hands-belly-chest']).toEqual(['balanced', 'hypo']);
    expect(PRACTICE_CATALOG.find(i => i.id === 'hands-belly-chest')!.path).toBe('/practice/breath/hands-belly-chest');
    expect(p.desc.el).toContain('η κοιλιά μαζεύεται απαλά, χωρίς ζόρισμα');
    expect(p.desc.en).toContain('the belly draws in gently, without strain');
  });
});
