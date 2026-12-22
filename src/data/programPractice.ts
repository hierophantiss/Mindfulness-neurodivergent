// The 8-week Program and the app's practices: which practice does, step by step,
// what a day asks for. A day with none (a mantra of one's own, a conversation)
// keeps its steps and, if it names minutes, its timer. The titles are the ones
// the practices show, kept in step by a test (programPractice.test.ts), so this
// file stays small and the page does not load every practice.

type T = { el: string; en: string };
export interface DayPractice { to: string; title: T }

const P: Record<string, T> = {
  "/practice/body/axis-pause": { el: "1 Δευτερόλεπτο (Βαρύτητα & Άξονας)", en: "1 Second (Gravity & Axis)" },
  "/practice/body/contact-observe": { el: "Παρατήρηση Επαφής (Γείωση)", en: "Contact Observation (Grounding)" },
  "/practice/body/grounding-scan": { el: "Αίσθηση Γείωσης", en: "Sense of Grounding" },
  "/practice/body/pelvis-root": { el: "Η Λεκάνη ως Βάση", en: "The Pelvis as a Base" },
  "/practice/body/vertical-axis": { el: "Ο Κατακόρυφος Άξονας", en: "The Vertical Axis" },
  "/practice/body/mindful-walking": { el: "Ενσυνείδητο Περπάτημα", en: "Mindful Walking" },
  "/practice/body/body-scan": { el: "Μικρο-Γείωση Σώματος", en: "Micro Body Grounding" },
  "/practice/body/shoulder-drop": { el: "Απελευθέρωση Ώμων", en: "Shoulder Drop" },
  "/practice/body/soft-belly": { el: "Μαλακή Κοιλιά", en: "Soft Belly" },
  "/practice/body/unlocked-knees": { el: "Ξεκλείδωτα Γόνατα", en: "Unlocked Knees" },
  "/practice/swaying": { el: "Λίκνισμα", en: "Swaying" },
  "/practice/breath/breath-observation": { el: "Ακρόαση Αναπνοής", en: "Breath Observation" },
  "/practice/breath/nostril-focus": { el: "Εσωτερική Αφή", en: "Inner Touch" },
  "/practice/breath/breath-5-5": { el: "Καθημερινά · 5-5", en: "Every day · 5-5" },
  "/practice/breath/4-2-7-1": { el: "Βαθιά Χαλάρωση · 4-2-7", en: "Deep Relaxation · 4-2-7" },
  "/practice/breath/belly-breathing": { el: "Αναπνοή Διαφράγματος", en: "Diaphragmatic Breathing" },
  "/practice/breath/breath-path": { el: "Η Διαδρομή του Αέρα", en: "The Path of the Air" },
  "/practice/breath/stealth-breath": { el: "Αόρατη Αναπνοή (Παύση)", en: "Invisible Breath (The Pause)" },
  "/practice/breath/be-like-a-flower-5-5": { el: "Συγχρονισμός & Άνοιγμα · Χαιρετισμός στο Άπειρο (5-5)", en: "Sync & Openness · Greeting the Infinite (5-5)" },
  "/practice/breath/a-major-resonance": { el: "«Α» · Αντήχηση στο Στήθος", en: "“AH” · Resonance in the Chest" },
  "/practice/breath/breath-4-6": { el: "Στην Κορύφωση · 4-6", en: "At the Peak · 4-6" },
  "/practice/breath/bhramari-humming": { el: "Το Βουητό της Μέλισσας · Βουητό (Bhramari)", en: "The Bee's Hum · Humming (Bhramari)" },
  "/practice/breath/winds": { el: "Οι Άνεμοι του Συναισθήματος", en: "The Winds of Emotion" },
  "/practice/breath/deep-bow-5-5": { el: "Ταπεινότητα & Γείωση · Βαθιά Υπόκλιση (5-5)", en: "Humility & Grounding · Deep Bow (5-5)" },
  "/practice/focus/anchor-7-sec": { el: "Οπτική Άγκυρα 7\"", en: "Visual Anchor 7\"" },
  "/practice/focus/alternate-focus": { el: "Εναλλάξ Εστίαση", en: "Alternating Focus" },
  "/practice/focus/eye-level": { el: "Άγκυρα στο Ύψος των Ματιών", en: "Anchor at Eye Level" },
  "/practice/focus/triple-anchor": { el: "Τριπλή Άγκυρα", en: "Triple Anchor" },
  "/practice/space/soft-eyes": { el: "Περιφερειακή Όραση (Μαλακά Μάτια)", en: "Peripheral Vision (Soft Eyes)" },
  "/practice/focus/fixed-point": { el: "Κλειστή Εστίαση (Σταθερό Σημείο)", en: "Closed Focus (Fixed Point)" },
  "/practice/focus/samatha-micro": { el: "Σκέψεις που Περνούν", en: "Passing Thoughts" },
  "/practice/focus/labeling-technique": { el: "Η Τεχνική της Ταμπέλας", en: "The Labelling Technique" },
  "/practice/focus/like-a-friend": { el: "Όπως σε Έναν Φίλο", en: "As You Would a Friend" },
  "/practice/focus/gentle-return": { el: "Η Απαλή Επιστροφή", en: "The Gentle Return" },
  "/practice/space/far-gaze": { el: "Βλέμμα στο Μακρινό", en: "Gazing into the Distance" },
  "/practice/space/four-stages": { el: "Τα Τέσσερα Στάδια", en: "The Four Stages" },
  "/practice/space/short-moment": { el: "Στιγμιαία Παύση", en: "A Short Moment" },
  "/practice/space/sky-clouds": { el: "Ο Χώρος που Χωράει τα Πάντα", en: "The Space That Holds Everything" },
  "/practice/space/tilopa-rest": { el: "Ο Χώρος Ανάμεσα στα Μάτια", en: "The Space Between the Eyes" },
  "/practice/space/silence-background": { el: "Η Σιωπή πίσω από τα πάντα", en: "The Silence Behind Everything" },
  "/practice/space/chest-space": { el: "Ο Χώρος στο Στήθος", en: "The Space in the Chest" },
};

/** By week, then by day (1–7). */
const DAYS: Record<number, Record<number, string[]>> = {
  1: {
    1: ["/practice/body/axis-pause"],
    2: ["/practice/body/axis-pause"],
    3: ["/practice/body/contact-observe"],
    4: ["/practice/body/grounding-scan"],
    5: ["/practice/body/pelvis-root"],
    6: ["/practice/body/vertical-axis"],
    7: ["/practice/body/mindful-walking"],
  },
  2: {
    1: ["/practice/body/body-scan"],
    2: ["/practice/body/shoulder-drop"],
    4: ["/practice/body/soft-belly"],
    5: ["/practice/body/unlocked-knees"],
    6: ["/practice/body/mindful-walking"],
    7: ["/practice/swaying"],
  },
  3: {
    1: ["/practice/breath/breath-observation"],
    2: ["/practice/breath/nostril-focus"],
    3: ["/practice/breath/breath-5-5", "/practice/breath/4-2-7-1"],
    4: ["/practice/breath/belly-breathing"],
    5: ["/practice/breath/breath-path"],
    6: ["/practice/breath/stealth-breath"],
    7: ["/practice/breath/be-like-a-flower-5-5"],
  },
  4: {
    1: ["/practice/breath/breath-5-5"],
    2: ["/practice/breath/4-2-7-1"],
    3: ["/practice/breath/stealth-breath"],
    4: ["/practice/breath/a-major-resonance"],
    5: ["/practice/breath/breath-4-6"],
    6: ["/practice/breath/bhramari-humming", "/practice/breath/winds"],
    7: ["/practice/breath/deep-bow-5-5"],
  },
  5: {
    1: ["/practice/focus/anchor-7-sec"],
    2: ["/practice/focus/alternate-focus"],
    3: ["/practice/focus/eye-level"],
    4: ["/practice/focus/triple-anchor"],
    5: ["/practice/space/soft-eyes"],
    6: ["/practice/focus/fixed-point"],
    7: ["/practice/space/soft-eyes"],
  },
  6: {
    1: ["/practice/space/soft-eyes"],
    2: ["/practice/focus/samatha-micro"],
    3: ["/practice/breath/breath-5-5"],
    4: ["/practice/focus/labeling-technique", "/practice/focus/like-a-friend"],
    6: ["/practice/focus/gentle-return"],
    7: ["/practice/focus/samatha-micro"],
  },
  7: {
    1: ["/practice/space/far-gaze"],
    2: ["/practice/space/soft-eyes"],
    3: ["/practice/space/four-stages"],
    4: ["/practice/space/four-stages"],
    5: ["/practice/space/short-moment"],
    6: ["/practice/space/sky-clouds"],
    7: ["/practice/body/axis-pause"],
  },
  8: {
    1: ["/practice/focus/like-a-friend"],
    2: ["/practice/space/tilopa-rest"],
    3: ["/practice/focus/gentle-return"],
    4: ["/practice/space/silence-background"],
    5: ["/practice/space/chest-space"],
    7: ["/practice/space/four-stages"],
  },
};

export const practicesOfDay = (week: number, day: number): DayPractice[] =>
  (DAYS[week]?.[day] ?? []).map(to => ({ to, title: P[to] }));

/** The minutes a day names ("5 λεπτά", "5-10 minutes": the first number), or 0 if it names none. */
export const minutesOfDay = (dur: string): number => {
  const m = /^(\d+)(?:\s*[-–]\s*\d+)?\s*(?:λεπτ|min)/.exec(dur.trim());
  return m ? Number(m[1]) : 0;
};
