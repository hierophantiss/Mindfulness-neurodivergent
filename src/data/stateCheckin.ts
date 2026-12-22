// "How do you feel right now?" on the home page. Tension starts from the body
// and the breath; numbness from gentle activation (movement, voice) and a look
// around the room (see the notes in practiceCatalog.ts). The practices come
// from the practice catalogue, so every tagged exercise can be offered.

import type { Axis } from './types';
import { deviceStorage } from '../lib/storage';
import { CHECKIN_LABEL } from '../lib/checkinLook';
import {
  PRACTICE_CATALOG, pickWithUsage, forTag, slotKind, withKind,
  type CatalogItem, type PracticeSlot, type UsageCounts,
} from './practiceCatalog';
import { shortBreathPath } from './shortBreath';

export type CheckinState = 'hyper' | 'hypo' | 'balanced';
export type CheckinChoice = CheckinState | 'unsure';

type T = { el: string; en: string };
export type CheckinAction = {
  title: T; path: string; dur?: T; axis?: Axis;
  /** Reading, not a practice (the Rabbit Hole, the book): shown beside the suggestion, not in its turn. */
  read?: boolean;
  /** "Continue the book": the page opens where the person left off (lib/readingSpot); `path` is chapter 1. */
  book?: boolean;
};

export interface CheckinOption {
  id: CheckinChoice;
  label: T;        // short chip label
  hint: T;         // what it can feel like
  title: T;        // response heading
  desc: T;         // response text — an observation, never a diagnosis
  /** One practice for each place, changing daily. A real practice first (a breathing guide,
   *  Tai Chi, the voice, a guided exercise), small doses after it; in "a few seconds", all
   *  small doses (the author, 12/12/2026). */
  kinds: PracticeSlot[];
  /** One more practice after those (never the first suggestion), by its id in the practice catalogue;
   *  in "a few seconds", its short version. */
  extra?: { minutes: string; seconds: string };
  pinned: CheckinAction[];     // always shown after them
}

export const AXIS_LABEL: Record<Axis, T> = {
  body: { el: 'Σώμα', en: 'Body' },
  breath: { el: 'Αναπνοή', en: 'Breath' },
  attention: { el: 'Προσοχή', en: 'Attention' },
  space: { el: 'Χώρος', en: 'Space' },
};

export { AXIS_COLOR } from './axisColor';

export const SOS_PATH = '/practice/breath/sos-breath';

// In the order of the week's picture: tension (high), calm (middle), numbness (low).
export const CHECKIN_OPTIONS: CheckinOption[] = [
  {
    id: 'hyper',
    label: CHECKIN_LABEL.hyper,
    hint: { el: 'Σφίξιμο, γρήγορη καρδιά, σκέψεις που τρέχουν', en: 'Tightness, a racing heart, thoughts that run' },
    title: { el: 'Γείωση και μακριά εκπνοή', en: 'Grounding and a long exhale' },
    desc: {
      el: 'Μοιάζει να υπάρχει ένταση. Βοηθάει να νιώσεις το βάρος σου και να αφήσεις την εκπνοή να γίνει πιο μακριά από την εισπνοή.',
      en: 'It sounds like there is tension. It helps to feel your weight and let the exhale grow longer than the inhale.',
    },
    // Body and breath: the breath first (4-6 or the sighs, no hold), a small dose after it.
    kinds: ['breath', 'dose'],
    pinned: [{ title: { el: 'SOS', en: 'SOS' }, path: SOS_PATH }],
  },
  {
    id: 'balanced',
    label: CHECKIN_LABEL.balanced,
    hint: { el: 'Παρουσία, ασφάλεια, συγκέντρωση', en: 'Present, safe, focused' },
    title: { el: 'Καλή στιγμή για εξερεύνηση', en: 'A good moment to explore' },
    desc: {
      el: 'Μοιάζει να υπάρχει ηρεμία. Είναι καλή στιγμή για μια πιο ανοιχτή πρακτική ή για λίγο διάβασμα.',
      en: 'It sounds like there is calm. It is a good moment for a more open practice, or for some reading.',
    },
    // As the card says: Space and Attention first, a guided practice and then a small dose;
    // movement after them, and a breathing pattern last (it opens the guide).
    kinds: [
      { kind: 'guided', axes: ['space', 'attention'] },
      { kind: 'dose', axes: ['space', 'attention'] },
      'movement',
      'breath',
    ],
    // "Or for some reading": both always in view, beside the suggestion.
    pinned: [
      { title: { el: 'Η Κουνελότρυπα', en: 'The Rabbit Hole' }, path: '/rabbithole', read: true },
      { title: { el: 'Συνέχισε το βιβλίο', en: 'Continue the book' }, path: '/chapters/1', read: true, book: true },
    ],
  },
  {
    id: 'hypo',
    label: CHECKIN_LABEL.hypo,
    hint: { el: 'Κούραση, ομίχλη, αποσύνδεση', en: 'Tiredness, fog, disconnection' },
    title: { el: 'Απαλή ενεργοποίηση', en: 'Gentle activation' },
    desc: {
      el: 'Μοιάζει να έχει πέσει η ενέργεια. Βοηθάει μια απαλή ενεργοποίηση από το σώμα: λίγη κίνηση, η φωνή, και μια ματιά γύρω σου (τι βλέπεις, τι ακούς), χωρίς βιασύνη.',
      en: 'It sounds like your energy has dropped. A gentle activation from the body helps: a little movement, your voice, and a look around you (what you see, what you hear), without hurry.',
    },
    // In shutdown, gentle activation and orienting outwards; not a deep turn
    // inwards or an open gaze into the distance, which can deepen disconnection.
    kinds: ['movement', 'voice', 'dose'],
    // Cyclic sighing, after the bodily suggestions (the author, 30/11).
    extra: { minutes: 'cyclic-sigh', seconds: 'cyclic-sigh-short' },
    pinned: [],
  },
  {
    id: 'unsure',
    label: CHECKIN_LABEL.unsure,
    hint: { el: 'Δεν είναι ξεκάθαρο τι νιώθω', en: 'It is not clear what I feel' },
    title: { el: 'Δεν χρειάζεται να το ονομάσεις', en: 'You do not need to name it' },
    desc: {
      el: 'Συμβαίνει συχνά να μην είναι ξεκάθαρο τι νιώθεις. Βοηθάει μια σύντομη ματιά στο σώμα: πού ακουμπάει, πού σφίγγει, πού είναι ήσυχο. Μετά, αν θέλεις, ξαναδιάλεξε.',
      en: 'It is common not to be sure what you feel. A short look at the body helps: where it touches, where it is tight, where it is quiet. Then, if you like, choose again.',
    },
    // Only one practice here: someone unsure of what they feel needs
    // one clear next step, not a choice.
    kinds: [],
    pinned: [{
      title: { el: 'Παρατήρηση επαφής', en: 'Noticing contact' },
      path: '/practice/body/contact-observe',
      dur: { el: '2 λεπτά', en: '2 min' },
      axis: 'body',
    }],
  },
];

export const getCheckinOption = (id: CheckinChoice) => CHECKIN_OPTIONS.find(o => o.id === id)!;

const asAction = (i: CatalogItem): CheckinAction => ({ title: i.title, path: i.path, dur: i.dur, axis: i.axis });

// The practices shown right away: one per kind, then the pinned ones.
// "How much time do you have?" — seconds: microdoses up to a minute;
// minutes: breathing, movement, voice and guided practices.
export type CheckinTime = 'seconds' | 'minutes';

export const TIME_LABEL: Record<CheckinTime, T> = {
  seconds: { el: 'Λίγα δευτερόλεπτα', en: 'A few seconds' },
  minutes: { el: 'Λίγα λεπτά', en: 'A few minutes' },
};

// With usage counts, the picks follow what the person has done before.
export function getCheckinActions(id: CheckinChoice, counts: UsageCounts = {}, time?: CheckinTime): CheckinAction[] {
  const opt = getCheckinOption(id);
  const pinnedPaths = opt.pinned.map(p => p.path);
  if (!opt.kinds.length) return opt.pinned;
  let kinds = opt.kinds;
  let keep: (i: CatalogItem) => boolean = () => true;
  if (time === 'seconds') {
    kinds = opt.kinds.map(k => withKind(k, 'dose'));
    keep = i => i.kind === 'dose' && i.seconds <= 60;
  } else if (time === 'minutes') {
    kinds = opt.kinds.map(k => (slotKind(k) === 'dose' ? withKind(k, 'guided') : k));
    keep = i => i.kind !== 'dose';
  }
  const extraId = opt.extra && (time === 'seconds' ? opt.extra.seconds : opt.extra.minutes);
  const extraItem = extraId ? PRACTICE_CATALOG.find(i => i.id === extraId) : undefined;
  const extra = extraItem ? [asAction(extraItem)] : [];
  const extraPaths = extra.map(e => e.path);
  return [
    ...pickWithUsage(id, kinds, counts, [...pinnedPaths, ...extraPaths], undefined, keep).map(asAction),
    ...extra,
    ...opt.pinned,
  ];
}

// Every practice that suits this choice, for "see all".
// "Not sure" has no list — one clear step is the point.
export const getAllForChoice = (id: CheckinChoice) => (id === 'unsure' ? [] : forTag(id));

const INTENTION: Record<CheckinState, string> = { hyper: 'anxiety', hypo: 'focus', balanced: 'awareness' };

// Saves the answer; the Practice page's quiet-axis hint (lib/quietAxis.ts)
// reads it for the next 90 minutes.
// "Not sure" is not a state, so nothing is saved for it.
export function saveCheckinState(choice: CheckinChoice) {
  recordCheckinDay(choice);
  if (choice === 'unsure') return;
  try {
    localStorage.setItem('n_mindfulness_intention', INTENTION[choice]);
    localStorage.setItem('n_mindfulness_state', JSON.stringify({ state: choice, ts: Date.now() }));
  } catch {
    // storage unavailable — the answer still shows on screen
  }
  window.dispatchEvent(new Event('storage'));
}

// ── The day's answer, for the Journal's "How I felt" ─────────────────────
// The last answer of each day (the person's local day), the last 120 days.
// The Journal shows it already chosen, and the person can change it there.

export const CHECKIN_DAYS_KEY = 'n_mindfulness_checkin_days';
const KEEP_DAYS = 120;
const pad2 = (n: number) => String(n).padStart(2, '0');
export const localDay = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const isChoice = (v: unknown): v is CheckinChoice => v === 'hyper' || v === 'hypo' || v === 'balanced' || v === 'unsure';

function readDays(storage: Storage): Record<string, CheckinChoice> {
  try {
    const o = JSON.parse(storage.getItem(CHECKIN_DAYS_KEY) || '{}');
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}

export function recordCheckinDay(choice: CheckinChoice, now = new Date(), storage: Storage = deviceStorage()) {
  try {
    const days = readDays(storage);
    days[localDay(now)] = choice;
    const keep = Object.keys(days).sort().slice(-KEEP_DAYS);
    storage.setItem(CHECKIN_DAYS_KEY, JSON.stringify(Object.fromEntries(keep.map(k => [k, days[k]]))));
  } catch {
    // storage unavailable
  }
}

/** The last "How do you feel?" answer of that day ("YYYY-MM-DD"), if any. */
export function checkinOnDay(day: string, storage: Storage = deviceStorage()): CheckinChoice | null {
  const v = readDays(storage)[day];
  return isChoice(v) ? v : null;
}

// The answer given in the last 90 minutes, if any.
export function readRecentCheckinState(): CheckinState | null {
  try {
    const parsed = JSON.parse(localStorage.getItem('n_mindfulness_state') || 'null');
    if (parsed && typeof parsed.ts === 'number' && Date.now() - parsed.ts < 90 * 60 * 1000 &&
        (parsed.state === 'hyper' || parsed.state === 'hypo' || parsed.state === 'balanced')) {
      return parsed.state;
    }
  } catch {
    // ignore
  }
  return null;
}

// ── Second, optional step: "Say it more precisely" ──────────────────────
// Only for tension and numbness, one concrete step and two practices; at most
// four for numbness, five for tension (with «Κλείδωμα», hyperfocus). Shown only
// after the check-in has been used a few times, so new users see the simple
// version first.

export interface CheckinDetail {
  id: string;
  label: T;
  msg: T;
  step: T;
  actions: CheckinAction[];   // an action without a path just closes the panel
}

const SOS_ACTION: CheckinAction = { title: { el: 'SOS', en: 'SOS' }, path: SOS_PATH };
const CONTACT: CheckinAction = { title: { el: 'Παρατήρηση επαφής', en: 'Noticing contact' }, path: '/practice/body/contact-observe' };

export const CHECKIN_DETAILS: Partial<Record<CheckinState, CheckinDetail[]>> = {
  hyper: [
    {
      id: 'overwhelm',
      label: { el: 'Υπερφόρτωση', en: 'Overwhelm' },
      msg: { el: 'Πάρε μια στιγμή. Δεν χρειάζεται να κάνεις τίποτα άλλο.', en: 'Take a moment. You do not need to do anything else.' },
      step: { el: 'Νιώσε τα πέλματά σου. Μία αργή εκπνοή από το στόμα. Αυτό αρκεί.', en: 'Feel your soles. One slow exhale through the mouth. That is enough.' },
      actions: [SOS_ACTION, CONTACT],
    },
    {
      id: 'panic',
      label: { el: 'Πανικός', en: 'Panic' },
      msg: { el: 'Ο πανικός είναι πολύ έντονος, αλλά περνάει.', en: 'Panic is very intense, but it passes.' },
      step: { el: 'Εκπνοή από το στόμα, αργά, σαν να φυσάς απαλά μια φλόγα.', en: 'Breathe out through the mouth, slowly, as if gently blowing on a flame.' },
      actions: [SOS_ACTION, { title: { el: 'Μακριά εκπνοή · 4-6', en: 'Long exhale · 4-6' }, path: '/practice/breath/breath-4-6' }],
    },
    {
      id: 'anxiety',
      label: { el: 'Άγχος', en: 'Anxiety' },
      msg: { el: 'Υπάρχει πολλή ενέργεια χωρίς κατεύθυνση, και ο νους τρέχει. Μπορείς να της δώσεις μία.', en: 'There is a lot of energy without direction, and the mind races. You can give it one.' },
      // The Pocket Card of Chapter 8, as the book has it now.
      step: { el: 'Λιγότερα ερεθίσματα — μία άγκυρα — διάλεξε — σταμάτα. Αν σε βολεύει, μια άνετη εκπνοή πιο μακριά από την εισπνοή, χωρίς παύση. Αν το σώμα θέλει κίνηση, πάτα δυνατά στο πάτωμα τρεις φορές.', en: 'Less input — one anchor — choose — stop. If it suits you, an easy exhale longer than the inhale, no pause. If the body wants to move, press firmly into the floor three times.' },
      actions: [
        { title: { el: 'Διαδρομές · Κεφάλαιο 8', en: 'Routes · Chapter 8' }, path: '/chapters/8' },
        { title: { el: 'Λίκνισμα', en: 'Swaying' }, path: '/practice/body/mindful-swaying' },
      ],
    },
    {
      id: 'selfcritical',
      label: { el: 'Αυτοκριτική', en: 'Self-criticism' },
      msg: { el: 'Αυτή η φωνή συχνά είναι παλιός απόηχος, όχι η αλήθεια για σένα.', en: 'That voice is often an old echo, not the truth about you.' },
      step: { el: 'Νιώσε πρώτα τα πέλματά σου. Μετά πες μέσα σου: «Α, η παλιά φωνή. Δεν χρειάζεται να την ακολουθήσω.»', en: 'First feel your soles. Then say to yourself: “Ah, the old voice. I do not need to follow it.”' },
      actions: [
        { title: { el: 'Κεφάλαιο 5 · Νευροδιαφορετικός νους', en: 'Chapter 5 · Neurodivergent mind' }, path: '/chapters/5' },
        { title: { el: 'Η τεχνική της ταμπέλας', en: 'The labelling technique' }, path: '/practice/focus/labeling-technique' },
      ],
    },
    {
      // «Κλειδώνει»: hyperfocus on a special interest or a worry (Chapter 5), not a shutdown,
      // so it is not under numbness. The book's tool for it: Body (grounding) + Space.
      id: 'hyperfocus',
      label: { el: 'Κλείδωμα', en: 'Locked in' },
      msg: { el: 'Ο νους κλείδωσε σε ένα τούνελ. Δεν πειράζει, ήδη το πρόσεξες.', en: 'The mind locked into a tunnel. That is okay, you already noticed.' },
      step: { el: 'Νιώσε τη βαρύτητα. Μετά, αν σε βολεύει, μαλάκωσε το βλέμμα και νιώσε τον χώρο γύρω σου.', en: 'Feel gravity. Then, if it suits you, soften your gaze and feel the space around you.' },
      actions: [
        CONTACT,
        { title: { el: 'Ανοιχτό βλέμμα', en: 'Open gaze' }, path: '/practice/space/soft-eyes' },
      ],
    },
  ],
  hypo: [
    {
      id: 'tired',
      label: { el: 'Κούραση', en: 'Tiredness' },
      msg: { el: 'Η κούραση είναι σήμα. Σεβάσου το.', en: 'Tiredness is a signal. Respect it.' },
      step: { el: 'Αν θέλεις, τρεις αργές αναπνοές 5-5. Ή απλώς ξεκουράσου.', en: 'If you like, three slow 5-5 breaths. Or simply rest.' },
      actions: [
        { title: { el: 'Αναπνοή 5-5', en: '5-5 breathing' }, path: shortBreathPath('rhythm-5-5') },
        { title: { el: 'Τίποτα, ξεκουράσου', en: 'Nothing, rest' }, path: '' },
      ],
    },
    {
      id: 'disconnected',
      label: { el: 'Αποσύνδεση', en: 'Disconnection' },
      msg: { el: 'Μερικές φορές το σύστημα χαμηλώνει για να προστατευτεί. Δεν φταις εσύ.', en: 'Sometimes the system turns down to protect itself. It is not your fault.' },
      step: { el: 'Ακούμπησε κάτι με υφή ή θερμοκρασία, όσο σου είναι άνετο. Νιώσε τη βαρύτητα.', en: 'Touch something with texture or temperature, as much as is comfortable. Feel gravity.' },
      actions: [CONTACT, { title: { el: 'Χαιρετισμός στο Άπειρο · απαλή ροή', en: 'Greeting the Infinite · gentle flow' }, path: '/practice/breath/be-like-a-flower-5-5' }],
    },
  ],
};

// How many times the check-in has been used; the second step appears after 3.
const USES_KEY = 'n_mindfulness_checkin_uses';
export const DETAIL_AFTER_USES = 3;

export function readCheckinUses(): number {
  try { return parseInt(localStorage.getItem(USES_KEY) || '0', 10) || 0; } catch { return 0; }
}

export function countCheckinUse(): number {
  const n = readCheckinUses() + 1;
  try { localStorage.setItem(USES_KEY, String(n)); } catch { /* ignore */ }
  return n;
}
