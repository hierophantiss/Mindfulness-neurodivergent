// Every practice in the app in one list, each marked with the check-in
// states it suits: hyper = tension, hypo = numbness, balanced = calm,
// unsure = "I don't know" (a short look at the body).
// An item without tags still exists in the app; it is just never offered
// by the check-in.

import type { Axis } from './types';
import { MICRODOSES_EXERCISES } from './microdoses';
import { BREATH_PATTERNS, breathName } from './breathPatterns';
import { GUIDED_EXERCISES } from './guidedExercises';

export type CheckinTag = 'hyper' | 'hypo' | 'balanced' | 'unsure';
export type PracticeKind = 'dose' | 'breath' | 'voice' | 'movement' | 'guided';
type T = { el: string; en: string };

/** One place in the check-in's suggestions: a kind of practice, or a kind on some axes only
 *  (calm: Space and Attention first). */
export type PracticeSlot = PracticeKind | { kind: PracticeKind; axes: Axis[] };

export const slotKind = (s: PracticeSlot): PracticeKind => (typeof s === 'string' ? s : s.kind);
export const fitsSlot = (i: CatalogItem, s: PracticeSlot) =>
  typeof s === 'string' ? i.kind === s : i.kind === s.kind && s.axes.includes(i.axis);
/** The same place, with another kind of practice (the time chosen: "seconds" or "minutes"). */
export const withKind = (s: PracticeSlot, kind: PracticeKind): PracticeSlot =>
  typeof s === 'string' ? kind : { ...s, kind };

/** An address without its query (a short breathing guide: /practice/breath/breath-5-5?dose=rhythm-5-5). */
export const pagePath = (path: string) => path.split('?')[0];

export interface CatalogItem {
  id: string;
  kind: PracticeKind;
  axis: Axis;
  title: T;
  path: string;
  seconds: number;
  dur: T;
  tags: CheckinTag[];
}

const H: CheckinTag = 'hyper', L: CheckinTag = 'hypo', B: CheckinTag = 'balanced', U: CheckinTag = 'unsure';

// In tension the method starts from the body and the breath (Chapter 8's
// Pocket Card: less input, one anchor, choose, stop; Chapter 4: opening only on
// a grounded body). So "Tension" offers body and breath practices; the ones that
// turn attention outwards (a sound in the room, open awareness, watching
// thoughts) are offered for calm or numbness. "Triple anchor" stays: it starts
// from the soles and the breath.
// In numbness (shutdown) it is the other way round: gentle activation from the
// body (movement, voice) and orienting to the room (what you see and hear) help;
// a deep turn inwards or an open gaze into the distance can deepen the
// disconnection (Chapter 4: opening only on a grounded body).
export const CHECKIN_TAGS: Record<string, CheckinTag[]> = {
  // microdoses — body
  'axis-pause': [H, B, U], 'soft-belly': [H], 'unlocked-knees': [H], 'contact-observe': [H, L, U],
  'shoulder-drop': [H], 'hand-weight': [H], 'pelvis-root': [H, B], 'jaw-release': [H], 'gravity-sink': [H],
  // microdoses — breath
  // 5-5, 4-2-7, the sighs and the humming open their breathing guide, short (data/shortBreath.ts).
  // The Invisible Breath rests in the pauses: for calm, not for tension (the author, 12/12).
  'rhythm-5-5': [B, L], 'nostril-touch': [B], 'stealth-breath': [B], 'breath-path': [B],
  // breath-4-2-7 holds the breath: not offered in tension (12/11).
  'humming-vibration': [H], 'breath-4-2-7': [B], 'ocean-breath': [H],
  // The cyclic sigh, two or three times (no hold): for tension (30/11).
  'cyclic-sigh-short': [H],
  // microdoses — attention
  'anchor-7-sec': [B], 'triple-anchor': [L, H], 'alternate-focus': [B], 'gentle-return': [B],
  'eye-horizon': [L], 'one-sound': [L], 'sensory-54321': [L, U],
  // microdoses — space
  'thoughts-as-objects': [B],
  'short-moment': [B], 'tilopa-rest': [B], 'silence-background': [B], 'open-presence': [B],
  'sky-gazing-micro': [B], 'spacious-metta': [B],
  // breathing patterns
  // 4-7-8: only a variant of 4-2-7 (17/10); its 7-second hold is not a first step in tension.
  // In tension the breath is 4-6, without a hold, as in the book (ch. 8, Protocol 1):
  // holding the breath can raise the tension (12/11). 4-2-6-1 and 4-2-7-1 suit calm.
  // Hand on belly, hand on chest (5-5, no hold): calm and numbness; tension's breath is 4-6.
  'hands-belly-chest': [B, L],
  'breath-5-5': [B], 'breath-4-6': [H], '4-2-6-1': [B], '4-2-7-1': [B], '4-7-8': [], 'box-breathing': [L, B], 'sos-breath': [H],
  // Cyclic sighing: two inhales and a long exhale, no hold, so it is offered for tension beside 4-6 (30/11).
  'cyclic-sigh': [H],
  // movement
  // lotus-bloom-5-5: removed (17/10); its link opens lotus-resonant.
  '5-5': [B, L], 'deep-bow-5-5': [L, B], 'lotus-bloom-5-5': [], 'be-like-a-flower-5-5': [L, B],
  // Cloud Hands: removed (the author, 22/12); its link opens Greeting the Infinite.
  'qigong-lifting-sky': [L],
  // The Tree: balance on one leg, standing; gentle activation (numbness) or calm, not a first step in tension.
  'tai-chi-tree': [L, B],
  'taichi-fourfold': [B, H], 'taichi-box': [L, B], 'taichi-resonant': [B, H], 'taichi-active': [L],
  'lotus-fourfold': [B], 'lotus-box': [L, B], 'lotus-resonant': [B, H], 'lotus-active': [L],
  // voice
  // In tension a pause of 1 s before the sound is fine (Bhramari, A-U-M); «ΟΥ» has 2 s, so it
  // is not offered there; it is offered for calm and numbness (the author, 12/12).
  'bhramari-humming': [H], 'aum-resonance': [H, B, L], 'a-major-resonance': [B, L], 'c-major-resonance': [B, L],
  'throat-resonance': [B], 'om-pure-resonance': [B],
  // guided exercises
  'body-scan': [H, B, U], 'grounding-scan': [H, U], 'sound-focus': [L], 'vertical-axis': [B, L],
  'gravity-surrender': [H], 'mindful-swaying': [H, L], 'mindful-walking': [L, H], 'belly-breathing': [H],
  // Alternate-nostril breathing: for calm, not a first step in tension (the author, 12/12).
  'exhale-rhythm': [H], 'nadi-shodhana': [B], 'attention-observation': [B], 'fixed-point': [B],
  'labeling-technique': [B], 'samatha-micro': [B], 'sky-clouds': [B],
  // Whole practices from the book (22/12): they look inwards for some minutes, so they are for calm.
  'four-stages': [B], 'winds': [B], 'like-a-friend': [B],
};

const AXIS_SEGMENT: Record<Axis, string> = { body: 'body', breath: 'breath', attention: 'focus', space: 'space' };

const minutes = (s: number): T => {
  const m = Math.max(1, Math.round(s / 60));
  return { el: `${m} λεπτ${m === 1 ? 'ό' : 'ά'}`, en: `${m} min` };
};

function build(): CatalogItem[] {
  const items: CatalogItem[] = [];

  for (const m of MICRODOSES_EXERCISES) {
    items.push({
      id: m.id, kind: 'dose', axis: m.axis, title: m.title, path: m.link,
      seconds: m.maxSeconds, dur: m.dur, tags: CHECKIN_TAGS[m.id] || [],
    });
  }

  for (const p of BREATH_PATTERNS) {
    const kind: PracticeKind = p.category === 'vocal' ? 'voice' : p.category === 'breath' ? 'breath' : 'movement';
    items.push({
      id: p.id, kind, axis: p.axis,
      // What it does first, the rhythm after ("Deep relaxation · 4-2-7"): the numbers mean nothing yet to someone new.
      title: breathName(p),
      path: `/practice/breath/${p.id}`,
      // A breath has no fixed end; 2–5 minutes is what the welcome promises.
      seconds: 180, dur: { el: '2–5 λεπτά', en: '2–5 min' }, tags: CHECKIN_TAGS[p.id] || [],
    });
  }

  // Guided exercises that a microdose card already opens are not listed twice.
  const openedByDose = new Set(MICRODOSES_EXERCISES.map(m => pagePath(m.link).split('/').pop()));
  for (const [id, g] of Object.entries(GUIDED_EXERCISES)) {
    if (openedByDose.has(id) || !g.axis) continue;
    const axis = g.axis as Axis;
    items.push({
      id, kind: 'guided', axis, title: g.title, path: `/practice/${AXIS_SEGMENT[axis]}/${id}`,
      seconds: g.duration || 300, dur: minutes(g.duration || 300), tags: CHECKIN_TAGS[id] || [],
    });
  }

  return items;
}

export const PRACTICE_CATALOG: CatalogItem[] = build();

export const KIND_LABEL: Record<PracticeKind, T> = {
  dose: { el: 'Μικρο-δόσεις', en: 'Small doses' },
  breath: { el: 'Αναπνοή', en: 'Breathing' },
  voice: { el: 'Φωνή & ήχος', en: 'Voice & sound' },
  movement: { el: 'Κίνηση', en: 'Movement' },
  guided: { el: 'Καθοδηγούμενες', en: 'Guided' },
};

export const forTag = (tag: CheckinTag) => PRACTICE_CATALOG.filter(i => i.tags.includes(tag));

export const dayOfYear = (date = new Date()) => {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
};

// One practice for each place asked for, for this state, the same all day and
// a different one tomorrow.
export function pickForTag(
  tag: CheckinTag, kinds: PracticeSlot[], exclude: string[] = [], day = dayOfYear(), keep: (i: CatalogItem) => boolean = () => true,
): CatalogItem[] {
  const pool = forTag(tag).filter(i => !exclude.includes(i.path) && keep(i));
  const out: CatalogItem[] = [];
  kinds.forEach((slot, k) => {
    const ofKind = pool.filter(i => fitsSlot(i, slot) && !out.includes(i));
    if (ofKind.length) out.push(ofKind[(day + k * 7) % ofKind.length]);
  });
  return out;
}

// ── Picks that follow what the person actually does ─────────────────────

export type UsageCounts = Record<string, number>;

// Completed practices per id, counting only days before today, so the
// picks stay the same for the whole day.
export function usageFromLogs(logs: { itemId?: string; timestamp: string; completed?: boolean }[], now = new Date()): UsageCounts {
  const today = now.toISOString().slice(0, 10);
  const counts: UsageCounts = {};
  for (const l of logs) {
    if (!l.itemId || l.completed === false || l.timestamp.slice(0, 10) >= today) continue;
    counts[l.itemId] = (counts[l.itemId] || 0) + 1;
  }
  return counts;
}

// A practice can be logged under its own id or under the id in its path
// (a microdose that opens a guided exercise).
const usesOf = (i: CatalogItem, counts: UsageCounts) => {
  const pathId = pagePath(i.path).split('/').pop() || '';
  return (counts[i.id] || 0) + (pathId !== i.id ? counts[pathId] || 0 : 0);
};

// With history: the practice done most for this state (the familiar one) keeps
// its place, and the first place takes the familiar one of its own kind, so a
// real practice still comes first; the other places go to ones not tried yet
// (gentle discovery). Without history: the daily rotation.
export function pickWithUsage(
  tag: CheckinTag, kinds: PracticeSlot[], counts: UsageCounts, exclude: string[] = [], day = dayOfYear(),
  keep: (i: CatalogItem) => boolean = () => true,
): CatalogItem[] {
  if (!kinds.length) return [];
  const pool = forTag(tag).filter(i => !exclude.includes(i.path) && keep(i));
  const byUse = (a: CatalogItem, b: CatalogItem) => usesOf(b, counts) - usesOf(a, counts);
  const used = pool.filter(i => usesOf(i, counts) > 0).sort(byUse);
  if (!used.length) return pickForTag(tag, kinds, exclude, day, keep);

  // The favourite's place: the first that fits it.
  const favPlace = kinds.findIndex(s => fitsSlot(used[0], s));
  const out: (CatalogItem | undefined)[] = kinds.map(() => undefined);
  if (favPlace >= 0) out[favPlace] = used[0];
  const taken = () => out.filter((i): i is CatalogItem => !!i);
  kinds.forEach((slot, k) => {
    if (out[k]) return;
    const fits = pool.filter(i => fitsSlot(i, slot) && !taken().includes(i));
    let pick: CatalogItem | undefined;
    if (k === 0) pick = fits.filter(i => usesOf(i, counts) > 0).sort(byUse)[0];
    if (!pick) {
      const untried = fits.filter(i => usesOf(i, counts) === 0);
      const cands = untried.length ? untried : fits;
      if (cands.length) pick = cands[(day + k * 7) % cands.length];
    }
    out[k] = pick;
  });
  return taken();
}
