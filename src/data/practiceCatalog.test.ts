import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, it, expect } from 'vitest';
import { PRACTICE_CATALOG, CHECKIN_TAGS, forTag, pickForTag, pickWithUsage, usageFromLogs } from './practiceCatalog';
import { CHECKIN_OPTIONS, CHECKIN_DETAILS, getCheckinActions, getAllForChoice } from './stateCheckin';
import { BREATH_PATTERNS } from './breathPatterns';
import { GUIDED_EXERCISES } from './guidedExercises';
import { MICRODOSES_EXERCISES } from './microdoses';
import { STUDY_NOTES } from './studyNotes';

// Mirrors the router: /practice/breath/:id is a pattern if the id is one,
// otherwise it falls through to the exercise page, which knows guided
// exercises and microdoses.
const opensRealExercise = (path: string) => {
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

  it('the second step has at most four choices, each with a step and real practices', () => {
    for (const [state, list] of Object.entries(CHECKIN_DETAILS)) {
      expect(list!.length, state).toBeLessThanOrEqual(4);
      for (const d of list!) {
        expect(d.step.el && d.step.en, d.id).toBeTruthy();
        for (const a of d.actions) if (a.path) expect(opensRealExercise(a.path), `${d.id} → ${a.path}`).toBe(true);
      }
    }
  });

  it('with history, the most-done practice comes first and the rest are new to the person', () => {
    const counts = { 'jaw-release': 5, '4-2-6-1': 2 };
    const picks = pickWithUsage('hyper', ['breath', 'dose'], counts, [], 10);
    expect(picks[0].id).toBe('jaw-release');
    expect(picks).toHaveLength(2);
    expect(counts[picks[1].id as keyof typeof counts]).toBeUndefined();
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
      const short = getCheckinActions(id, {}, 'seconds').filter(a => !a.path.endsWith('sos-breath') && a.path !== '/rabbithole');
      const shortItems = short.map(a => PRACTICE_CATALOG.find(i => i.path === a.path)!);
      expect(shortItems.every(i => i.kind === 'dose' && i.seconds <= 60), id).toBe(true);
      const long = getCheckinActions(id, {}, 'minutes').filter(a => !a.path.endsWith('sos-breath') && a.path !== '/rabbithole');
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
    expect(getCheckinActions('hypo', {}, 'seconds').slice(-1).map(a => a.path)).toEqual(['/practice/breath/cyclic-sigh-short']);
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
    expect(dose.path).toBe('/practice/breath/cyclic-sigh-short');
    // The card says what the page runs.
    expect(dose.seconds).toBe(30);
    expect(dose.dur).toEqual({ el: '30 δευτ.', en: '30 sec' });
    expect(GUIDED_EXERCISES['cyclic-sigh-short'].duration).toBe(30);
    // "A few seconds" can offer it.
    expect(forTag('hyper').filter(i => i.kind === 'dose' && i.seconds <= 60).map(i => i.id)).toContain('cyclic-sigh-short');
  });
});
