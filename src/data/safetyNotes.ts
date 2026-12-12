// The book's note for opening into space, word for word, small enough to load
// anywhere. Kept in step with the book and data/chapters.ts by a test
// (safetyNotes.test.ts). The note on when to stop is in the welcome
// (hooks/useLanguage.tsx, 'onboarding.stop').

type T = { el: string; en: string };

/**
 * Chapter 4, under "A Little More Room": when to stop widening, and the way
 * back when opening into space feels like too much. Shown where Space is practised: the chapter's
 * practice page, the Space practices, and weeks 7–8 of the Program.
 */
export const DRIFT_NOTE: { title: T; body: T; close: T } = {
  title: {
    el: 'Πότε σταματάς τη διεύρυνση',
    en: 'When to stop widening',
  },
  body: {
    el: 'Αν νιώσεις πιο απόμακρος/η, σαν να μην είναι αληθινά τα πράγματα, αποσυνδεδεμένος/η ή υπερφορτωμένος/η, σταμάτα τη διεύρυνση. Άνοιξε τα μάτια, αν βοηθά, ή πήγαινε σε μια άλλη οικεία αίσθηση. Πρόσεξε κάτι κοντά σου και θύμισε στον εαυτό σου πού βρίσκεσαι. Μείωσε τις απαιτήσεις, ξεκουράσου ή ζήτησε στήριξη.',
    en: 'If you feel more distant, unreal, disconnected or overwhelmed, stop widening. Open your eyes if helpful, or use another familiar sense. Notice something near you and remind yourself where you are. Reduce demands, rest or seek support.',
  },
  close: {
    el: 'Δεν χρειάζεται να ξαναγυρίσεις στην άσκηση.',
    en: 'You do not have to return to the exercise.',
  },
};

/**
 * When to stop, in one line, under every short or guided practice outside Space (Space has the
 * drift note above) and under the steps of the movements (the safety review, 12/12/2026).
 */
export const STOP_LINE: T = {
  el: 'Αν κάτι γίνει πολύ (ζάλη, λίγος αέρας, απόσταση), σταμάτα. Άνοιξε τα μάτια, αν βοηθά, και νιώσε πού στηρίζεσαι. Δεν χρειάζεται να τελειώσεις.',
  en: 'If something becomes too much (dizziness, too little air, feeling distant), stop. Open your eyes if it helps, and feel what is holding you. You do not need to finish.',
};

/**
 * Beside a rhythm with a long pause (4 s or more: box breathing, 4-7-8, the activating flows).
 * No health promise, only when to skip or ask.
 */
export const HEALTH_NOTE: T = {
  el: 'Αν έχεις πρόβλημα στην καρδιά ή στην αναπνοή, ή είσαι έγκυος, παράλειψε ή μίκρυνε τις παύσεις· αν δεν είσαι σίγουρος/η, ρώτα τον γιατρό σου.',
  en: 'If you have a heart or breathing condition, or are pregnant, skip or shorten the pauses; if you are unsure, ask your doctor.',
};

/** Whether a rhythm has a held pause of 4 s or more (the health note goes with it). */
export const hasLongPause = (phases: { dur: number; armFrom: number; armTo: number }[]) =>
  phases.some(ph => ph.armFrom === ph.armTo && ph.dur >= 4000);
