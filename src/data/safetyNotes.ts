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
