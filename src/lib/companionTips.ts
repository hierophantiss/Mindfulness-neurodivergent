// The cat as a guide: the first time you open a place, one line under the
// page's title says what that place is (with the cat's face), in the page's
// own flow, so it can never cover a button or be lost for want of room; then
// never again there (and the cat's sheet says it again when asked: "What is
// on this page?"). Fixed words, written here; no chatbot. "Quiet cat" turns the
// lines off. The home page has its own first-visit card instead (welcome.ts).

export type TipPlace =
  | 'home' | 'practice' | 'microdoses' | 'sanctuary' | 'cards'
  | 'chapters' | 'program' | 'rabbithole' | 'journal' | 'method';

export const TIPS: Record<TipPlace, { el: string; en: string }> = {
  home: { el: 'Καλώς ήρθες. Αν δεν ξέρεις από πού να ξεκινήσεις, πάτα με.', en: 'Welcome. If you don\'t know where to start, tap me.' },
  practice: { el: 'Εδώ κάνεις πράξη τη μέθοδο. Διάλεξε τι θέλεις να κάνεις, ή πες πώς νιώθεις και θα σου πω τι ταιριάζει τώρα.', en: 'Here you put the method into practice. Choose what you want to do, or say how you feel and I\'ll say what fits now.' },
  microdoses: { el: 'Πολύ σύντομες πρακτικές. Μία αρκεί για σήμερα.', en: 'Very short practices. One is enough for today.' },
  sanctuary: { el: 'Ήχοι για να ξεκουραστείς. Πάτα ▶ και άφησέ τον να παίζει.', en: 'Sounds to rest with. Press ▶ and let it play.' },
  cards: { el: 'Οι περιλήψεις του βιβλίου. Κράτα αυτή που ταιριάζει στη στιγμή.', en: 'The book\'s summaries. Keep the one that fits the moment.' },
  chapters: { el: 'Ξεκίνα από το Κεφάλαιο 1, το Σώμα. Οι Κάρτες και η Κουνελότρυπα είναι για αργότερα.', en: 'Start with Chapter 1, the Body. The Cards and the Rabbit Hole are for later.' },
  program: { el: 'Οκτώ εβδομάδες, ένα μικρό βήμα τη μέρα. Χωρίς βιασύνη.', en: 'Eight weeks, one small step a day. No hurry.' },
  rabbithole: { el: 'Όπως στην Αλίκη: κείμενα για όταν θες να πας πιο βαθιά. Δεν χρειάζονται για να ξεκινήσεις.', en: 'As in Alice: writing for when you want to go deeper. You don\'t need it to begin.' },
  journal: { el: 'Εδώ γράφεις τι πρόσεξες. Μένει μόνο στη συσκευή σου.', en: 'Here you write what you noticed. It stays only on your device.' },
  method: { el: 'Η μέθοδος σε μία σελίδα: τέσσερα βήματα, με σειρά.', en: 'The method on one page: four steps, in order.' },
};

/** Which place a path belongs to (the path without its language prefix). */
export function placeOf(pathname: string): TipPlace | null {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/') return 'home';
  if (p === '/practice') return 'practice';
  if (p === '/practice/microdoses') return 'microdoses';
  if (p === '/sanctuary') return 'sanctuary';
  if (p === '/cards') return 'cards';
  if (p === '/chapters') return 'chapters';
  if (p === '/program') return 'program';
  if (p === '/rabbithole') return 'rabbithole';
  if (p === '/journal') return 'journal';
  if (p === '/method') return 'method';
  return null;
}

const SEEN_KEY = 'companion_tips_seen';
const QUIET_KEY = 'companion_quiet';

function readSeen(): TipPlace[] {
  try {
    const v = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}

export function tipSeen(place: TipPlace): boolean {
  return readSeen().includes(place);
}

export function markTipSeen(place: TipPlace) {
  try {
    const seen = readSeen();
    if (!seen.includes(place)) localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, place]));
  } catch { /* storage may be off: the line may then show again, which is harmless */ }
}

/**
 * Whether this place's one-line note shows now: for someone new (welcome.ts),
 * the first time there, never on the home page (it has its own card), never
 * with "quiet cat".
 */
export function noteDue(place: TipPlace | null, isNew: boolean): place is TipPlace {
  return !!place && place !== 'home' && isNew && !isQuiet() && !tipSeen(place);
}

export function isQuiet(): boolean {
  try { return localStorage.getItem(QUIET_KEY) === '1'; } catch { return false; }
}

/** Said when "Quiet cat" changes, so the cat's sheet and Settings show the same. */
export const QUIET_EVENT = 'companion-quiet-change';

export function setQuiet(quiet: boolean) {
  try {
    if (quiet) localStorage.setItem(QUIET_KEY, '1');
    else localStorage.removeItem(QUIET_KEY);
  } catch { /* nothing to do */ }
  try { window.dispatchEvent(new Event(QUIET_EVENT)); } catch { /* no window */ }
}
