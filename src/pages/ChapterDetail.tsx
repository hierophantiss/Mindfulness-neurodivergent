import { useAccessibility } from '../hooks/useAccessibility';
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { CHAPTERS_DATA } from '../data/chapters';
import { CHAPTER_TAKEAWAYS } from '../data/takeaways';
import { CHAPTER_PRACTICE, tryNow } from '../data/tryNow';
import { CHAPTER_TITLES } from '../data/chapterTitles';
import NotFound from './NotFound';
import { DriftNote } from '../components/DriftNote';
import { HelpLinesNote } from '../components/HelpLinesNote';
import { ReflectInJournal } from '../components/ReflectInJournal';
import { chapterObjectives } from '../data/chapterObjectives';
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Check, Zap, Sparkles, Music, Pause } from 'lucide-react';
import { useCompanion } from '../hooks/useCompanion';
import { useLanguage } from '../hooks/useLanguage';
import { useReward } from '../contexts/RewardContext';
import { useProgress } from '../contexts/ProgressContext';
import { useAudioMixer } from '../contexts/AudioContext';
import { readMix } from '../lib/myMix';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import InteractiveRenderer from '../components/InteractiveRenderer';
import ChapterReaderBar from '../components/ChapterReaderBar';
import { chapterPages, chapterPageLabel, pageOfSection, type ChapterPage } from '../lib/chapterPages';
import { savedPage } from '../lib/readingSpot';
import type { Chapter } from '../data/types';
import { buildChapterSegments } from '../lib/chapterReading';
import { MeditatorFigure } from '../components/MeditatorFigure';
import { axisOfChapter } from '../lib/axisOfChapter';
import { ChapterIcon } from '../components/ChapterIcon';
import { useCoversSky } from '../lib/skyCover';
import { useSpeechReader, loadReaderSettings, saveReaderSettings, type ReaderSettings } from '../hooks/useSpeechReader';

const READER_POS_KEY = 'n_mindfulness_reader_pos';
/** Set once the reader has turned a page: the hint «Σαν βιβλίο…» is not shown again. */
const PAGE_HINT_KEY = 'n_mindfulness_page_hint_seen';
/** The chapter's axis, shown next to "Chapter N" in the reader's language. */
const AXIS_LABEL: Record<string, { el: string; en: string }> = {
  body: { el: 'Σώμα', en: 'Body' },
  breath: { el: 'Αναπνοή', en: 'Breath' },
  attention: { el: 'Προσοχή', en: 'Attention' },
  space: { el: 'Χώρος', en: 'Space' },
  kindness: { el: 'Καλοσύνη', en: 'Kindness' },
};

function readSavedPositions(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(READER_POS_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function writeSavedPosition(id: string, key: string | null) {
  try {
    const all = readSavedPositions();
    if (key) all[id] = key;
    else delete all[id];
    localStorage.setItem(READER_POS_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}

type ReadState = 'active' | 'dim' | undefined;

/** Highlight for the text being read: the current piece lights up, the rest steps back. */
const readClass = (state: ReadState) =>
  cn(
    'rounded-2xl -mx-3 px-3 -my-2 py-2 transition-[opacity,background-color,box-shadow] duration-500',
    // The paragraph being read sits on a solid card: nothing shows through it.
    state === 'active' && 'bg-[var(--color-surface)] shadow-[inset_0_0_0_1px_rgba(127,169,228,0.15)]',
    state === 'dim' && 'opacity-45'
  );

import { ConceptInfoIcon, ConceptModal } from '../components/ConceptInfoOverlay';

const CHAPTER_CONCEPTS_MAP: Record<number, { id: string; labelEn: string; labelEl: string; icon: string }[]> = {
  1: [
    { id: 'gibson_1979', labelEn: 'Gibson (1979) • Ecological Ground', labelEl: 'Gibson (1979) • Οικολογικό Έδαφος', icon: '🌲' },
    { id: 'gibson_2019', labelEn: 'Gibson (2019) • Interoception', labelEl: 'Μελέτη Gibson (2019) • Δια-αίσθηση', icon: '🔬' },
    { id: 'zylowska_2007', labelEn: 'Zylowska (2008) • ADHD', labelEl: 'Μελέτη Zylowska (2008) • ΔΕΠΥ', icon: '🔬' },
    { id: 'mackrous_2019', labelEn: 'Mackrous (2019) • Gravity Prediction', labelEl: 'Mackrous (2019) • Πρόβλεψη Βαρύτητας', icon: '🔬' },
    { id: 'vater_2022', labelEn: 'Vater (2022) • Peripheral Vision', labelEl: 'Vater (2022) • Περιφερειακή Όραση', icon: '👁️' },
    { id: 'corrigan_2010', labelEn: 'Corrigan (2011) • Window of Tolerance', labelEl: 'Corrigan (2011) • Παράθυρο Ανοχής', icon: '⚖️' },
    { id: 'grounding', labelEn: 'Grounding & Gravity', labelEl: 'Γείωση & Βαρύτητα', icon: '⛰️' },
    { id: 'proprioception', labelEn: 'Proprioception', labelEl: 'Ιδιοδεκτικότητα', icon: '🧠' },
    { id: 'movement_vs_breathwork', labelEn: 'Tai Chi & Movement', labelEl: 'Τάι Τσι & Κίνηση', icon: '🪷' },
  ],
  2: [
    { id: 'corrigan_2010', labelEn: 'Corrigan (2011) • Window of Tolerance', labelEl: 'Μελέτη Corrigan (2011) • Παράθυρο Ανοχής', icon: '⚖️' },
    { id: 'vagus_nerve', labelEn: 'Slow exhale and the vagus nerve', labelEl: 'Αργή εκπνοή και πνευμονογαστρικό', icon: '⚡' },
    { id: 'parasympathetic', labelEn: 'Parasympathetic Response', labelEl: 'Παρασυμπαθητικό Σύστημα', icon: '🌿' },
    { id: 'interoception', labelEn: 'Inner Touch', labelEl: 'Εσωτερική Αφή', icon: '🫁' },
    { id: 'slow_exhale', labelEn: 'Slow Exhale', labelEl: 'Αργή Εκπνοή', icon: '🌬️' }
  ],
  3: [
    { id: 'farb_2007', labelEn: 'Farb (2007) • Neural Self-Reference', labelEl: 'Μελέτη Farb (2007) • Αυτοαναφορά', icon: '🔬' },
    { id: 'zylowska_2007', labelEn: 'ADHD Cognitive Practice', labelEl: 'ΔΕΠΥ & Γνωστική Πρακτική', icon: '🔬' },
    { id: 'gentle_return', labelEn: 'The Gentle Return', labelEl: 'Η Απαλή Επιστροφή', icon: '🔥' },
    { id: 'attention_modes', labelEn: 'Attentional Flashlight', labelEl: 'Φακός της Προσοχής', icon: '🔦' }
  ],
  4: [
    { id: 'davidson_2004', labelEn: 'Lutz (2004) • Gamma Synchrony', labelEl: 'Μελέτη Lutz (2004) • Κύματα Gamma', icon: '🔬' },
    { id: 'farb_2007', labelEn: 'Farb (2007) • Experiential Focus', labelEl: 'Μελέτη Farb (2007) • Βιωματική Εστίαση', icon: '🔬' },
    { id: 'open_awareness', labelEn: 'Open Awareness', labelEl: 'Ανοιχτή Επίγνωση', icon: '🌌' },
    { id: 'sky_metaphor', labelEn: 'The Sky as a Pointer', labelEl: 'Ο Ουρανός ως Δείκτης', icon: '🪷' },
    { id: 'peripheral_vision', labelEn: 'Peripheral Gaze', labelEl: 'Περιφερειακή Όραση', icon: '👁️' }
  ],
  5: [
    { id: 'corrigan_2010', labelEn: 'Corrigan (2011) • Window of Tolerance', labelEl: 'Μελέτη Corrigan (2011) • Παράθυρο Ανοχής', icon: '⚖️' },
    { id: 'kim_2025', labelEn: 'Kim (2025) • Adult ADHD', labelEl: 'Μελέτη Kim (2025) • ΔΕΠΥ', icon: '🔬' },
    { id: 'zylowska_2007', labelEn: 'ADHD Adaptation', labelEl: 'ΔΕΠΥ & Προσαρμογή', icon: '🔬' },
    { id: 'cearns_2022', labelEn: 'Habit & Adherence', labelEl: 'Μελέτη Cearns & Clark (2023) • Δόση', icon: '📊' },
    { id: 'hyperfocus', labelEn: 'Hyperfocus: a Source to Care For', labelEl: 'Υπερεστίαση: Πηγή που Θέλει Φροντίδα', icon: '🧠' },
    { id: 'amygdala', labelEn: 'Amygdala (No Self-Criticism)', labelEl: 'Αμυγδαλή (Όχι Αυτοκριτική)', icon: '🛡️' }
  ],
  6: [
    { id: 'cearns_2022', labelEn: 'Consistency & Small Doses', labelEl: 'Συνέπεια & Μικροδόσεις', icon: '⚡' },
    { id: 'peripheral_vision', labelEn: 'Peripheral Safety Sign', labelEl: 'Περιφερειακό Σήμα Ασφάλειας', icon: '👁️' },
    { id: 'parasympathetic', labelEn: 'Active Recovery', labelEl: 'Ενεργή Ανάκαμψη', icon: '🌿' }
  ],
  7: [
    { id: 'corrigan_2010', labelEn: 'Corrigan (2011) • Window of Tolerance', labelEl: 'Corrigan (2011) • Παράθυρο Ανοχής', icon: '⚖️' },
    { id: 'gravity', labelEn: 'Gravity', labelEl: 'Βαρύτητα', icon: '⛰️' },
    { id: 'mechanical_mind', labelEn: 'Mechanical Mind', labelEl: 'Μηχανικός Νους', icon: '⚙️' },
    { id: 'self_criticism', labelEn: 'Self-Criticism', labelEl: 'Αυτοκριτική', icon: '🪞' },
    { id: 'kindness', labelEn: 'Kindness', labelEl: 'Καλοσύνη', icon: '🤍' },
    { id: 'trauma', labelEn: 'Trauma-Informed', labelEl: 'Με Σεβασμό στο Τραύμα (trauma-informed)', icon: '🛡️' }
  ],
  8: [
    { id: 'polyvagal', labelEn: 'Porges (1995) • Polyvagal Theory', labelEl: 'Θεωρία Porges (1995) • Πολυβαγική', icon: '🛡️' },
    { id: 'sos', labelEn: 'Somatic Crisis Protocol', labelEl: 'Πρωτόκολλο Κρίσης SOS', icon: '🚨' },
    { id: 'vagus_nerve', labelEn: 'Slow Exhale Vagus', labelEl: 'Πνευμονογαστρική Εκπνοή', icon: '🌬️' },
    { id: 'trauma', labelEn: 'Trauma-Informed Anchor', labelEl: 'Άγκυρα με Σεβασμό στο Τραύμα', icon: '🛡️' }
  ],
  9: [
    { id: 'cearns_2022', labelEn: 'Dose & Practice Adherence', labelEl: 'Δόση & Τήρηση Πρακτικής', icon: '🔬' },
    { id: 'sky_metaphor', labelEn: 'The Sky as a Pointer', labelEl: 'Ο Ουρανός ως Δείκτης', icon: '🌌' },
    { id: 'vagus_nerve', labelEn: 'Physiological Brake', labelEl: 'Φυσιολογικό Φρένο', icon: '⚡' }
  ],
  10: [
    { id: 'gentle_return', labelEn: 'Non-Judgmental Practice', labelEl: 'Μη-επικριτική Επιστροφή', icon: '🔥' },
    { id: 'grounding', labelEn: 'Somatic Stability', labelEl: 'Σωματική Σταθερότητα', icon: '⛰️' },
    { id: 'trauma', labelEn: 'Internal Safe Space', labelEl: 'Εσωτερικός Ασφαλής Χώρος', icon: '🛡️' }
  ],
  11: [
    { id: 'zylowska_2007', labelEn: 'Clinical ADHD Study', labelEl: 'Κλινική Μελέτη ΔΕΠΥ', icon: '🔬' },
    { id: 'farb_2007', labelEn: 'Farb Neural Modes fMRI Study', labelEl: 'Μελέτη fMRI Farb • Νευρικοί Τρόποι', icon: '🔬' },
    { id: 'gibson_2019', labelEn: 'Gibson (2019) • Interoception', labelEl: 'Μελέτη Gibson (2019) • Δια-αίσθηση', icon: '🔬' },
    { id: 'cearns_2022', labelEn: 'Cearns & Clark (2023) • 280,000 Sessions', labelEl: 'Μελέτη Cearns & Clark (2023) • 280.000 Συνεδρίες', icon: '🔬' },
    { id: 'polyvagal', labelEn: 'Porges Vagal Safety Model', labelEl: 'Μοντέλο Vagal Porges (Πολυβαγική)', icon: '🛡️' },
    { id: 'davidson_2004', labelEn: 'Lutz (2004) • Gamma Synchrony', labelEl: 'Μελέτη Lutz (2004) • Κύματα Gamma', icon: '🔬' },
    { id: 'binaural_beats', labelEn: 'Binaural Beats • Mixed Findings', labelEl: 'Διωτικά Κύματα • Ευρήματα Ανάμεικτα', icon: '🔬' },
    { id: 'vagus_nerve', labelEn: 'Vagal Regulation', labelEl: 'Πνευμονογαστρική Ρύθμιση', icon: '⚡' },
    { id: 'proprioception', labelEn: 'Proprioception', labelEl: 'Ιδιοδεκτικότητα', icon: '🧠' },
    { id: 'sky_metaphor', labelEn: 'Dzogchen: the Open Space', labelEl: 'Ντζόγκτσεν: ο Ανοιχτός Χώρος', icon: '🪷' },
    { id: 'movement_vs_breathwork', labelEn: 'Somatic Movement (Tai Chi)', labelEl: 'Σωματική Κίνηση (Τάι Τσι)', icon: '🪷' }
  ]
};

// Kept (memo): the chapter page redraws often (pages, the reader), its words do not.
const ConceptAnnotatedText = React.memo(function ConceptAnnotatedText({ text, plain = false }: { text: string; plain?: boolean }) {
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return (
    <>
      {parts.map((part, i) => {
        const match = part.match(/\{\{([^}]+)\}\}/);
        if (match && plain) return null;
        if (match) {
          const conceptId = match[1];
          return (
            <span key={i} className="inline-flex items-center align-middle mx-1.5 -translate-y-[2px]">
              <ConceptInfoIcon conceptId={conceptId} className="w-5 h-5 ml-0" />
            </span>
          );
        }
        
        const strongParts = part.split(/(<strong>.*?<\/strong>|\*\*.*?\*\*|\*[^*]+\*)/g);
        return (
          <React.Fragment key={i}>
            {strongParts.map((sp, j) => {
              if (sp.startsWith('<strong>') && sp.endsWith('</strong>')) {
                return <strong key={j} className="font-semibold text-ink/95">{sp.slice(8, -9)}</strong>;
              }
              if (sp.startsWith('**') && sp.endsWith('**')) {
                return <strong key={j} className="font-semibold text-ink/95">{sp.slice(2, -2)}</strong>;
              }
              if (sp.startsWith('*') && sp.endsWith('*')) {
                return <strong key={j} className="font-semibold text-ink/95">{sp.slice(1, -1)}</strong>;
              }
              return <span key={j}>{sp}</span>;
            })}
          </React.Fragment>
        );
      })}
    </>
  );
});

const ZenParagraph = ({ text, index, readKey, readState }: { text: string, index: number, readKey?: string, readState?: ReadState }) => {
    const { reduceMotion } = useAccessibility();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={reduceMotion ? { duration: 0.01 } : { delay: index * 0.05, duration: 1.2, ease: "easeOut" }}
      className="relative"
    >
      <div 
        data-read-key={readKey}
        className={cn("read-text font-sans text-ink/85 leading-loose whitespace-pre-line", readClass(readState))}
      >
        <ConceptAnnotatedText text={text} />
      </div>
    </motion.div>
  );
};

/**
 * The text of a page you are not on: the chapter's other pages sit in the
 * page too, hidden until you turn to them (like tabs). Search engines read the
 * whole chapter; you still read it page by page, as before. Only the words:
 * no animations, no buttons, nothing to load.
 */
const PageText = React.memo(function PageText({ chapter, page, lang, isLast }: { chapter: Chapter; page: ChapterPage; lang: 'el' | 'en'; isLast: boolean }) {
  const el = lang === 'el';
  const objectives = isLast ? chapterObjectives(chapter.num, lang) : [];
  return (
    <>
      {page.type === 'intro' && (
        <>
          <h1><span>{el ? `Κεφάλαιο ${chapter.num}: ` : `Chapter ${chapter.num}: `}</span>{chapter.title}</h1>
          <p>{chapter.sub}</p>
          <p>{chapter.summary}</p>
          {chapter.tldr && <p>{chapter.tldr}</p>}
        </>
      )}
      {page.type === 'theory' && (
        <>
          <h2>{page.section.title}</h2>
          {page.section.paragraphs.map((par, i) => <p key={i}><ConceptAnnotatedText text={par} plain /></p>)}
          {page.section.actionLink && <p><Link to={page.section.actionLink.url}>{page.section.actionLink.label}</Link></p>}
          {page.index === chapter.theorySections.length - 1 && (
            <ul>
              {CHAPTER_TAKEAWAYS[lang][chapter.num]?.slice(0, 3).map((take, i) => <li key={i}><ConceptAnnotatedText text={take} plain /></li>)}
            </ul>
          )}
        </>
      )}
      {page.type === 'exercise' && (
        <>
          {chapter.exercise && (
            <>
              <h2>{chapter.exercise.title}</h2>
              <ol>{chapter.exercise.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
            </>
          )}
          {chapter.insight && <p>{chapter.insight}</p>}
          {chapter.reflection && <p>{chapter.reflection}</p>}
        </>
      )}
      {objectives.length > 0 && (
        <ul>{objectives.map((line, i) => <li key={i}><ConceptAnnotatedText text={line} plain /></li>)}</ul>
      )}
    </>
  );
});

export default function ChapterDetail() {
    const { reduceMotion } = useAccessibility();
  

  const { id } = useParams();
  const navigate = useNavigate();
  const { updateChapterProgress, companionData } = useCompanion();
  const { language } = useLanguage();
  const { markChapterComplete, isChapterComplete } = useProgress();
  const { triggerReward } = useReward();
  // «Ήχος» while reading: the Sanctuary's own mix if there is one, else calm
  // rain, softly, through the app's one mixer; it stops when the chapter closes.
  // The button follows the mixer, the one place that knows what plays: a sound
  // still on from the Sanctuary shows here too (by its name) and this stops it,
  // and the "now playing" control stops this one.
  const { startAudio, stopAudio, setGlobalVolume, nowPlaying } = useAudioMixer();
  const bgSound = !!nowPlaying;
  const readingMix = useMemo(() => readMix(), []);
  const ownName = readingMix.length ? { el: 'Η μίξη μου', en: 'My mix' } : { el: 'Βροχή', en: 'Rain' };
  const bgName = (nowPlaying?.name ?? ownName)[language === 'el' ? 'el' : 'en'];
  const toggleBgSound = () => {
    if (bgSound) { stopAudio(); return; }
    setGlobalVolume(0.5);
    const playing = { source: 'chapter' as const, name: ownName };
    startAudio(readingMix.length
      ? { base: 0, beat: 0, disableSynth: true, ambientLayers: readingMix.map(p => p.layer), layerLevels: Object.fromEntries(readingMix.map(p => [p.layer, p.level])), nowPlaying: playing }
      : { base: 0, beat: 0, disableSynth: true, ambientLayers: ['rain'], nowPlaying: playing });
  };
  // Closing the chapter stops its own sound only (one from the Sanctuary goes on).
  const ownSoundRef = useRef(false);
  ownSoundRef.current = nowPlaying?.source === 'chapter';
  // Reading: the stars behind the words fade out, so the eye stays on the text.
  useCoversSky();
  useEffect(() => () => { if (ownSoundRef.current) stopAudio(); }, [stopAudio]);
  
  const currentLang = language === 'en' && CHAPTERS_DATA['en'] ? 'en' : 'el';
  const chapter = CHAPTERS_DATA[currentLang].find(c => c.num === Number(id));

  // The same page objects on every redraw, so the hidden pages' text (PageText) is not built again.
  const pages: any[] = useMemo(() => chapterPages(chapter), [chapter]);
  // "?p=3" opens page 3 — the cat uses it to bring you back where you stopped.
  const [searchParams] = useSearchParams();
  // Without "?p", a chapter not yet finished opens where the reader left it
  // (the same place the home page's "Continue" uses), from any link, the Book
  // tab included; "?p=1" opens the first page.
  // "?s=5" opens the page where the chapter's fifth section starts (the links
  // after a practice, data/afterPractice.ts); with "?listen=1" the narration
  // starts from there.
  const sectionPage = pageOfSection(pages, searchParams.get('s'));
  const [page, setPage] = useState(() => {
    if (sectionPage !== null) return sectionPage;
    const p = Number(searchParams.get('p'));
    if (searchParams.has('p')) return Number.isFinite(p) && p > 1 ? Math.min(p - 1, Math.max(0, pages.length - 1)) : 0;
    if (!chapter || isChapterComplete(chapter.num)) return 0;
    return savedPage(companionData.chapterProgress?.[chapter.num], pages.length);
  });
  /** Opened where it was left (not at page 1): a quiet line says so, with "from the start". */
  const [resumedAt] = useState(sectionPage !== null ? 0 : page);
  const [direction, setDirection] = useState(1);
  const touchStartX = useRef(0);
  // The pages turn like a book's. Until the reader has turned one, a quiet line
  // under the header says so (once per device).
  const [pageHint, setPageHint] = useState(() => {
    try { return localStorage.getItem(PAGE_HINT_KEY) !== '1'; } catch { return false; }
  });
  const openedOnPage = useRef(page);
  useEffect(() => {
    if (!pageHint || page === openedOnPage.current) return;
    setPageHint(false);
    try { localStorage.setItem(PAGE_HINT_KEY, '1'); } catch { /* storage blocked: the line just shows again next time */ }
  }, [page, pageHint]);
  const [visibleParagraphs, setVisibleParagraphs] = useState(1);
  const [activeConceptId, setActiveConceptId] = useState<string | null>(null);

  useEffect(() => {
    if (!chapter || pages.length === 0) return;
    const pct = pages.length > 1 ? page / (pages.length - 1) : 1;
    updateChapterProgress(chapter.num, pct, page);
  }, [page, chapter, pages.length, updateChapterProgress]);


  const allParagraphs = [];
  if (chapter) {
    allParagraphs.push(chapter.title);
    allParagraphs.push(chapter.summary);
    if (chapter.tldr) allParagraphs.push(chapter.tldr);
    chapter.theorySections?.forEach(sec => {
      allParagraphs.push(sec.title);
      sec.paragraphs?.forEach(p => allParagraphs.push(p));
    });
  }

  // ── Read aloud ────────────────────────────────────────────────
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(() => loadReaderSettings(currentLang));
  // Each language keeps its own speed (Greek starts at 0.8).
  useEffect(() => { setReaderSettings(loadReaderSettings(currentLang)); }, [currentLang]);
  const takeaways = chapter ? CHAPTER_TAKEAWAYS[currentLang][chapter.num] : undefined;
  const segments = useMemo(
    () => (chapter ? buildChapterSegments(chapter, takeaways, currentLang) : []),
    [chapter, takeaways, currentLang]
  );
  const readerMedia = useMemo(
    () => (chapter ? { title: chapter.title, artist: currentLang === 'el' ? `Κεφάλαιο ${chapter.num}` : `Chapter ${chapter.num}` } : undefined),
    [chapter, currentLang]
  );
  const reader = useSpeechReader(segments, currentLang, readerSettings, chapter ? chapter.num : null, readerMedia);
  const readerActive = reader.status !== 'idle';
  const activeSeg = readerActive ? segments[reader.index] : undefined;
  const posId = chapter ? `${currentLang}-${chapter.num}` : '';
  const [savedKey, setSavedKey] = useState<string | undefined>(() => readSavedPositions()[posId]);
  const lastIndexRef = useRef(0);

  const rs = (key: string): ReadState =>
    !readerActive ? undefined : activeSeg?.key === key ? 'active' : 'dim';

  const updateReaderSettings = (s: ReaderSettings) => {
    setReaderSettings(s);
    saveReaderSettings(s, currentLang);
  };

  // Keep the page in step with the reading, and remember where the listener is.
  useEffect(() => {
    if (!activeSeg) return;
    lastIndexRef.current = reader.index;
    if (activeSeg.page !== page) {
      setDirection(activeSeg.page > page ? 1 : -1);
      setPage(activeSeg.page);
      setVisibleParagraphs(1);
    }
    writeSavedPosition(posId, activeSeg.key);
    setSavedKey(activeSeg.key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSeg?.key]);

  // Reaching the end clears the saved place; closing the player keeps it.
  useEffect(() => {
    if (reader.status === 'idle' && lastIndexRef.current >= segments.length - 1 && segments.length) {
      writeSavedPosition(posId, null);
      setSavedKey(undefined);
      lastIndexRef.current = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reader.status]);

  // Bring the text being read into view (after the page transition, if any).
  useEffect(() => {
    if (!activeSeg || !readerSettings.follow) return;
    let tries = 0;
    let timer = 0;
    const find = () => {
      const el = document.querySelector<HTMLElement>(`[data-read-key="${activeSeg.key}"]`);
      if (el) el.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
      else if (tries++ < 8) timer = window.setTimeout(find, 120);
    };
    timer = window.setTimeout(find, 80);
    return () => window.clearTimeout(timer);
  }, [activeSeg?.key, readerSettings.follow, reduceMotion]);

  const firstSegmentOfPage = (pg: number) => {
    const i = segments.findIndex((sg) => sg.page >= pg);
    return i === -1 ? 0 : i;
  };

  // "?listen=1" (the "Listen" button on the home page) starts the narration once,
  // from the page you stopped at.
  const listenStarted = useRef(false);
  useEffect(() => {
    if (listenStarted.current || searchParams.get('listen') !== '1' || segments.length === 0) return;
    listenStarted.current = true;
    reader.playFrom(firstSegmentOfPage(page));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments.length]);

  // "&anim=1" (the "Watch the animation" link after a practice): the page opens at its animation.
  useEffect(() => {
    if (searchParams.get('anim') !== '1' || sectionPage === null) return;
    let tries = 0;
    let timer = 0;
    const find = () => {
      const el = document.getElementById('chapter-animation');
      if (el) el.scrollIntoView({ block: 'start', behavior: 'auto' });
      else if (tries++ < 10) timer = window.setTimeout(find, 150);
    };
    timer = window.setTimeout(find, 150);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Arrow keys turn the page; the handler is set below, on every render.
  const onKeyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => onKeyRef.current(e);
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!chapter) {
    // An unknown chapter is an unknown page: the app's own "not found".
    return <NotFound />;
  }

  const scrollToTop = () => {
    document.getElementById('main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNext = () => {
    if (page < pages.length - 1) {
      if (readerActive) reader.jump(firstSegmentOfPage(page + 1));
      setDirection(1);
      setPage(p => p + 1);
      setVisibleParagraphs(1);
      scrollToTop();
    } else {
      reader.stop();
      updateChapterProgress(chapter.num, 1, pages.length - 1);
      markChapterComplete(chapter.num);
      triggerReward('program');
      navigate('/chapters');
    }
  };

  const handlePrev = () => {
    if (page > 0) {
      if (readerActive) reader.jump(firstSegmentOfPage(page - 1));
      setDirection(-1);
      setPage(p => p - 1);
      setVisibleParagraphs(1);
      scrollToTop();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (diff > 40) handleNext();
    else if (diff < -40) handlePrev();
  };

  // The keys (see the listener above the "not found" return, so the hooks
  // stay in the same order on every render).
  onKeyRef.current = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') handleNext();
    if (e.key === 'ArrowLeft') handlePrev();
    // Space starts, pauses or resumes listening (not while typing, not on a focused button).
    const t = e.target as HTMLElement | null;
    const typing = t?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(t?.tagName || '');
    if (e.key === ' ' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (reader.status === 'playing') reader.pause();
      else if (reader.status === 'paused') reader.resume();
      else reader.playFrom(firstSegmentOfPage(page));
    }
  };

  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? 20 : -20, opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (dir: number) => ({ zIndex: 0, x: dir < 0 ? 20 : -20, opacity: 0 })
  };

  const curPage = pages[page];

  // On a wide screen: the chapter's pages listed beside the text, to go straight to one.
  const goToPage = (i: number) => {
    if (i === page || i < 0 || i >= pages.length) return;
    if (readerActive) reader.jump(firstSegmentOfPage(i));
    setDirection(i > page ? 1 : -1);
    setPage(i);
    setVisibleParagraphs(1);
    scrollToTop();
  };
  const tocLang = language === 'el' ? 'el' : 'en';

  const isLastPage = page >= pages.length - 1;

  return (
    <div className="flex flex-col min-h-full animate-in fade-in duration-700 max-w-4xl mx-auto px-1 w-full min-w-0 desk:max-w-[680px] desk:px-0 wide:max-w-none wide:grid wide:grid-cols-[180px_minmax(0,680px)_220px] wide:gap-10 wide:justify-center wide:items-start">

      {/* Wide screen: the pages of the chapter (the same order you read them in). */}
      <nav aria-label={language === 'el' ? 'Σελίδες του κεφαλαίου' : 'Pages of the chapter'} className="hidden wide:flex flex-col gap-0.5 sticky top-6 col-start-1 row-start-1 pt-8">
        <span className="px-3 pb-3 text-[13px] text-ink/70">
          {language === 'el' ? `Κεφάλαιο ${chapter.num} · σελίδες` : `Chapter ${chapter.num} · pages`}
        </span>
        {pages.map((pg, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goToPage(i)}
            aria-current={i === page ? 'page' : undefined}
            className={cn(
              "text-left px-3 py-2 rounded-xl border-l-2 text-[14px] leading-snug transition-colors",
              i === page ? "text-ink bg-white/[0.05]" : "border-transparent text-ink/65 hover:text-ink/90 hover:bg-white/[0.03]"
            )}
            style={i === page ? { borderLeftColor: chapter.hex } : undefined}
          >
            {chapterPageLabel(pg, tocLang)}
          </button>
        ))}
      </nav>

      <div className="flex flex-col min-w-0 w-full wide:col-start-2 wide:row-start-1">
      {/* Header Controls */}
      <header className="flex flex-wrap desk:flex-nowrap items-center justify-between pt-6 pb-2 shrink-0 gap-y-4 w-full">
        <button aria-label={language === 'en' ? 'Back' : 'Πίσω'} 
          onClick={() => navigate('/chapters')} 
          className="btn-zen !px-3 !py-3 shrink-0"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex flex-col items-center shrink min-w-0">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="text-[13px] font-medium text-ink/70 font-sans whitespace-nowrap">
              {language === 'el' ? 'Κεφάλαιο' : 'Chapter'} {chapter.num}
            </span>{' '}
            {/* Only where the axis is the chapter's own subject (chapters 1–4). */}
            {axisOfChapter(chapter.num) && (
              <span className="text-[12px] font-medium px-2 py-0.5 rounded-full bg-white/5 text-ink/70 border border-white/5 font-sans whitespace-nowrap">
                {AXIS_LABEL[axisOfChapter(chapter.num)!][language === 'el' ? 'el' : 'en']}
              </span>
            )}
          </div>
          <div className="flex gap-1 mt-2">
            {pages.map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "h-1 rounded-full transition-all duration-500",
                  i === page ? "w-6" : "w-1 bg-white/10"
                )}
                style={{ backgroundColor: i === page ? chapter.hex : undefined }}
              />
            ))}
          </div>
          <span className="wide:hidden mt-1.5 text-[12px] text-ink/65 font-sans">
            {language === 'el' ? `Σελίδα ${page + 1} από ${pages.length}` : `Page ${page + 1} of ${pages.length}`}
          </span>
        </div>
        
        {/* A soft sound under the reading: says which, and plays it (again: stops it). */}
        <button
          onClick={toggleBgSound}
          aria-pressed={bgSound}
          aria-label={language === 'el' ? `Ήχος υποβάθρου: ${bgName}` : `Background sound: ${bgName}`}
          className={cn(
            "rounded-full min-h-[44px] px-3 border flex items-center justify-center gap-2 transition-all duration-700 font-sans text-[12px] desk:text-[13px] shrink-0 whitespace-nowrap",
            bgSound
              ? "text-teal-300 bg-teal-500/10 border-teal-500/20"
              : "text-ink/75 bg-white/[0.04] border-white/10 hover:bg-white/[0.07] hover:text-ink"
          )}
        >
          {bgSound ? <Pause size={14} aria-hidden="true" /> : <Music size={14} aria-hidden="true" />}
          <span className="hidden desk:inline">{language === 'el' ? `Ήχος υποβάθρου: ${bgName}` : `Background sound: ${bgName}`}</span>
          <span className="desk:hidden max-w-[9rem] truncate">{bgName}</span>
        </button>
      </header>

      {pageHint && pages.length > 1 && (
        <p role="note" className="mx-auto mt-1 mb-2 max-w-md flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] text-ink/75 bg-white/[0.04] border border-white/10 font-sans">
          <BookOpen size={15} aria-hidden="true" className="shrink-0 text-ink/60" />
          <span className="desk:hidden">
            {language === 'el' ? 'Σαν βιβλίο: σύρε προς τα αριστερά για την επόμενη σελίδα.' : 'Like a book: swipe left for the next page.'}
          </span>
          <span className="hidden desk:inline">
            {language === 'el' ? 'Σαν βιβλίο: τα βελάκια του πληκτρολογίου αλλάζουν σελίδα.' : 'Like a book: the arrow keys turn the page.'}
          </span>
        </p>
      )}

      {resumedAt > 0 && page === resumedAt && (
        <p role="note" data-testid="chapter-resumed" className="mx-auto mt-1 mb-2 max-w-md flex items-center justify-center flex-wrap gap-x-2 rounded-full px-4 py-1 text-[13px] text-ink/75 bg-white/[0.04] border border-white/10 font-sans">
          <span>{language === 'el' ? `Συνεχίζεις από τη σελίδα ${page + 1}.` : `You go on from page ${page + 1}.`}</span>
          <button type="button" onClick={() => { setDirection(-1); setPage(0); setVisibleParagraphs(1); }} className="min-h-[44px] underline underline-offset-4 decoration-white/30 text-ink/90 hover:text-ink">
            {language === 'el' ? 'Από την αρχή' : 'From the start'}
          </button>
        </p>
      )}

      {/* Main Content Area */}
      <div
        className="relative flex flex-col w-full items-center"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={page}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={reduceMotion ? { duration: 0.01 } : { duration: 0.4, ease: "easeOut" }}
            className="flex flex-col w-full"
          >
            <div className="flex flex-col justify-start pt-4 pb-32 max-w-[65ch] mx-auto w-full text-center">
            {curPage.type === 'intro' && (
              <div className="space-y-8">
                <div className="space-y-6 text-center">
                  {axisOfChapter(chapter.num) ? (
                    <div aria-hidden="true" className="w-[150px] desk:w-[180px] mx-auto -mb-2" style={{ filter: `drop-shadow(0 0 16px ${chapter.hex}45)` }}>
                      <MeditatorFigure focus={axisOfChapter(chapter.num)!} bare />
                    </div>
                  ) : (
                   <div 
                    className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mx-auto backdrop-blur-md border border-white/5 shadow-inner"
                    style={{ backgroundColor: `${chapter.hex}15`, color: chapter.hex }}
                  >
                    <ChapterIcon num={chapter.num} color={chapter.hex} size={44} />
                  </div>
                  )}
                  <div data-read-key="intro-title" className={readClass(rs('intro-title'))}>
                    <h1 className="font-display text-4xl desk:text-6xl text-ink/90 leading-tight px-4">
                      {/* "Chapter N" is shown just above, in the header; the heading carries it too. */}
                      <span className="sr-only">{language === 'el' ? `Κεφάλαιο ${chapter.num}: ` : `Chapter ${chapter.num}: `}</span>
                      {chapter.title}
                    </h1>
                    <p className="text-lg desk:text-xl text-ink/70 leading-relaxed font-sans px-6 mt-5">
                      {chapter.sub}
                    </p>
                  </div>
                </div>

                <div className="py-6 space-y-6 relative w-full text-left">
                  <div className="space-y-3 text-left">
                    <span className="block text-[14px] font-medium text-teal-300 font-sans">
                      {language === 'el' ? 'Σύνοψη' : 'Summary'}
                    </span>
                    <p data-read-key="intro-summary" className={cn("text-[21px] desk:text-[26px] text-ink/90 leading-[1.55]", readClass(rs('intro-summary')))}>
                      {chapter.summary}
                    </p>
                  </div>

                  {/* The chapter in one breath, on the line of the axis. */}
                  {chapter.tldr && (
                    <div className="axis-line text-left text-ink/85 text-[17px] desk:text-[19px] font-sans leading-[1.65]" style={{ '--axis-line': chapter.color } as React.CSSProperties}>
                      <div data-read-key="intro-tldr" className={readClass(rs('intro-tldr'))}>{chapter.tldr}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {curPage.type === 'theory' && curPage.section && (
              <article className="space-y-12 desk:space-y-16 text-center w-full break-words">
                <header className="space-y-4 text-center mt-8">
                  <span className="text-[13px] font-medium text-teal-300/90 font-sans block">
                    {language === 'el' ? 'Θεωρία' : 'Theory'}
                  </span>
                  <h2
                    data-read-key={`s${curPage.index}-title`}
                    className={cn("font-display text-3xl desk:text-4xl text-ink/90 leading-snug px-2", readClass(rs(`s${curPage.index}-title`)))}
                  >
                    {curPage.section.title}
                  </h2>
                </header>

                <div className="space-y-8 text-lg desk:text-xl text-left px-1">
                  {curPage.section.paragraphs.map((par: string, p_idx: number) => (
                    <ZenParagraph key={p_idx} text={par} index={p_idx} readKey={`s${curPage.index}-p${p_idx}`} readState={rs(`s${curPage.index}-p${p_idx}`)} />
                  ))}

                  {/* Chapter 8's Pocket Card: the helplines, as an element of the page (not read aloud). */}
                  {chapter.num === 8 && /^(Η Κάρτα της Τσέπης|The Pocket Card)$/.test(curPage.section.title) && (
                    <HelpLinesNote lang={currentLang} />
                  )}
                  
                  {curPage.section.actionLink && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={reduceMotion ? { duration: 0.01 } : { delay: 0.3, duration: 0.8 }}
                      className="pt-6 flex justify-center"
                    >
                      <Link 
                        to={curPage.section.actionLink.url}
                        className="text-ink/90 font-medium inline-block p-4 px-6 bg-white/[0.05] hover:bg-white/[0.1] rounded-2xl border border-white/10 hover:border-white/20 transition-all duration-300"
                      >
                        {curPage.section.actionLink.label}
                      </Link>
                    </motion.div>
                  )}
                  
                  <motion.div 
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={reduceMotion ? { duration: 0.01 } : { delay: 0.2, duration: 1 }}
                    className="pt-16 space-y-8"
                  >
                      {curPage.section.interactive && (
                        <div id="chapter-animation" className="my-12 scroll-mt-24">
                          <InteractiveRenderer id={curPage.section.interactive} asModal={false} />
                        </div>
                      )}

                      {curPage.section.image && (
                        <img 
                          src={curPage.section.image} 
                          alt="" 
                          className="w-full rounded-2xl opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-1000 my-10" 
                        />
                      )}

                      {/* The chapter's key points: once, on the last theory page (where "Listen" reads them). */}
                      {curPage.index === chapter.theorySections.length - 1 && (
                      <div
                        data-read-key={`s${curPage.index}-key`}
                        className={cn(
                          "card-relief rounded-3xl p-8 desk:p-10 space-y-8 mt-16 transition-[opacity,outline-color] duration-500",
                          rs(`s${curPage.index}-key`) === 'active' && 'outline outline-1 outline-teal-400/30',
                          readerActive && activeSeg?.key !== `s${curPage.index}-key` && 'opacity-45'
                        )}
                      >
                        <div className="flex items-center gap-3 justify-center text-center">
                          <span className="text-[13px] font-medium text-ink/70 font-sans">
                            {language === 'el' ? 'Βασικά σημεία' : 'Key points'}
                          </span>
                        </div>
                        <ul className="space-y-6">
                          {CHAPTER_TAKEAWAYS[currentLang][chapter.num]?.slice(0, 3).map((take, idx) => (
                            <li key={idx} className="flex gap-4 items-start text-base desk:text-lg text-ink/70 font-light leading-relaxed">
                              <span aria-hidden="true" className="text-ink/70 mt-1.5">—</span>
                              {/* One flowing line: the words and the term buttons inside it are not columns. */}
                              <span className="flex-1 min-w-0"><ConceptAnnotatedText text={take} /></span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      )}
                    </motion.div>
                </div>
              </article>
            )}

            {curPage.type === 'exercise' && (
              <div className="space-y-16 text-left w-full mt-10">
                {chapter.exercise && (
                  <div className="card-relief rounded-[2rem] p-5 desk:p-12 space-y-10">
                    <header className="space-y-4 text-center">
                      <div className="flex items-center justify-center gap-4">
                        <span className="text-[13px] font-medium text-teal-300/90 font-sans">
                          {language === 'el' ? 'Πρακτική άσκηση' : 'Practice'}
                        </span>
                      </div>
                      <h2 data-read-key="ex-title" className={cn("font-display text-3xl text-ink/90 leading-tight", readClass(rs('ex-title')))}>{chapter.exercise.title}</h2>
                    </header>
                    <ul className="space-y-6 desk:pl-4">
                      {chapter.exercise.steps.map((step, idx) => (
                        <li key={idx} data-read-key={`ex-step${idx}`} className={cn("flex gap-3.5 items-start group", readClass(rs(`ex-step${idx}`)))}>
                          <span className="icon-relief w-7 h-7 mt-0.5 rounded-full border border-white/10 flex items-center justify-center text-[12px] font-sans font-medium text-ink/70 shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-[17px] desk:text-xl text-ink/85 font-sans leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ul>

                    {/* The way back if opening feels like drifting away: under the Space exercise, as in the book. */}
                    {axisOfChapter(chapter.num) === 'space' && <DriftNote lang={currentLang} />}

                    {/* From reading to doing: one practice to try now (chapters 1–6, 11), or the chapter's card (7–10). */}
                    {(() => {
                      const el = language === 'el';
                      const tryIt = tryNow(chapter.num, el ? 'el' : 'en');
                      const to = tryIt ? tryIt.to : [7, 8, 9, 10].includes(chapter.num) ? `/cards#card-${chapter.num}` : null;
                      if (!to) return null;
                      return (
                        <Link to={to} className="glass flex items-center gap-4 min-h-[64px] rounded-[20px] pl-5 pr-4 py-3 hover:brightness-110 active:scale-[0.99] transition-[filter,transform]">
                          <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                            <span className="text-[16px] leading-snug text-ink">{tryIt ? (el ? 'Δοκίμασέ το τώρα' : 'Try it now') : (el ? 'Κράτα το στις Κάρτες' : 'Keep it in the Cards')}</span>
                            <span className="text-[13px] leading-snug text-ink/70">{tryIt ? tryIt.sub : (el ? 'Οι περιλήψεις του βιβλίου, με ένα πάτημα' : 'The book\'s summaries, one tap away')}</span>
                          </span>
                          <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-white/[0.06] border border-white/10">
                            <ChevronRight size={20} aria-hidden="true" className="text-ink/80" />
                          </span>
                        </Link>
                      );
                    })()}

                    {/* Evidence & Foundations Section */}
                    {CHAPTER_CONCEPTS_MAP[chapter.num] && CHAPTER_CONCEPTS_MAP[chapter.num].length > 0 && (
                      <div className="pt-8 border-t border-white/5 space-y-4">
                        <div className="flex items-center gap-2 text-teal-400">
                          <span className="text-[13px] font-medium">
                            {language === 'el' ? '🔬 Επιστημονική & Παραδοσιακή Θεμελίωση' : '🔬 Scientific & Traditional Foundations'}
                          </span>
                        </div>
                        <p className="text-[13px] text-ink/70 leading-relaxed font-sans max-w-2xl">
                          {language === 'el'
                            ? 'Από πού αντλεί αυτή η άσκηση: μελέτες για επιμέρους στοιχεία της, και οι παραδόσεις της. Καμία μελέτη δεν έχει εξετάσει τη μέθοδο ως σύνολο. Πάτησε μια πηγή:'
                            : 'Where this practice draws from: studies of some of its parts, and its traditions. No study has tested the method as a whole. Tap a source:'}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {CHAPTER_CONCEPTS_MAP[chapter.num].map((concept) => (
                            <button
                              key={concept.id}
                              onClick={() => setActiveConceptId(concept.id)}
                              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/5 text-[12px] text-ink/70 hover:text-teal-300 hover:bg-teal-500/10 hover:border-teal-500/20 active:scale-95 transition-all duration-300"
                            >
                              <span>{concept.icon}</span>
                              <span className="font-medium">{language === 'el' ? concept.labelEl : concept.labelEn}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 desk:grid-cols-2 gap-8">
                  {chapter.insight && (
                    <div
                      data-read-key="insight"
                      className={cn(
                        "card-relief p-8 rounded-3xl space-y-6 relative group transition-all duration-500",
                        rs('insight') === 'active' && 'outline outline-1 outline-teal-400/30',
                        rs('insight') === 'dim' && 'opacity-45'
                      )}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-teal-500/[0.02] to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl"></div>
                      <span className="text-[13px] font-medium text-teal-300/90 relative z-10 block font-sans">{language === 'el' ? 'Με μια φράση' : 'In one sentence'}</span>
                      <p className="text-lg desk:text-xl text-ink/80 font-light leading-relaxed relative z-10">{chapter.insight}</p>
                    </div>
                  )}
                  {chapter.reflection && (
                    <div
                      data-read-key="reflection"
                      className={cn(
                        "card-relief p-8 rounded-3xl space-y-6 relative group transition-all duration-500",
                        rs('reflection') === 'active' && 'outline outline-1 outline-teal-400/30',
                        rs('reflection') === 'dim' && 'opacity-45'
                      )}
                    >
                      <span className="text-[13px] font-medium text-ink/70 relative z-10 block font-sans">{language === 'el' ? 'Αναστοχασμός' : 'Reflection'}</span>
                      <p className="text-lg desk:text-xl text-ink/80 font-sans font-light leading-relaxed relative z-10">{chapter.reflection}</p>
                      <ReflectInJournal question={chapter.reflection} axis={axisOfChapter(chapter.num) ?? undefined} lang={currentLang} className="relative z-10" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* At the chapter's end: what you can now do. The method is something
                you learn (to regulate body, breath, attention, space), so each chapter
                says what it gives; no ticks, no scores, and "Listen" does not read it. */}
            {isLastPage && chapterObjectives(chapter.num, language === 'el' ? 'el' : 'en').length > 0 && (
              <section aria-labelledby="chapter-gains" className="card-relief rounded-3xl p-8 desk:p-10 space-y-7 mt-16 text-left">
                <div className="space-y-2 text-center">
                  <h2 id="chapter-gains" className="text-[13px] font-medium text-ink/70 font-sans">
                    {language === 'el' ? 'Τι παίρνεις από αυτό το κεφάλαιο' : 'What you take from this chapter'}
                  </h2>
                  {/* Reading is not enough: some of it you know once you have read it, most of
                      it is a skill that becomes yours with thought and practice. */}
                  <p className="text-[14px] leading-relaxed text-ink/65 font-sans max-w-[34ch] mx-auto">
                    {language === 'el'
                      ? 'Κάποια τα παίρνεις διαβάζοντας· τα περισσότερα γίνονται κτήμα σου όταν τα σκεφτείς και τα ασκήσεις, λίγο λίγο.'
                      : 'Some of this you take by reading; most of it becomes yours as you think it through and practise it, little by little.'}
                  </p>
                </div>
                <ul className="space-y-5">
                  {chapterObjectives(chapter.num, language === 'el' ? 'el' : 'en').map((line, idx) => (
                    <li key={idx} className="flex gap-4 items-start text-base desk:text-lg text-ink/75 font-light leading-relaxed">
                      <span aria-hidden="true" className="text-ink/60 mt-1.5">—</span>
                      <span className="flex-1 min-w-0"><ConceptAnnotatedText text={line} /></span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* α4: from the chapter to the Program weeks that practise it (and from Space to the full practice). */}
            {isLastPage && axisOfChapter(chapter.num) && (
              <nav aria-label={language === 'el' ? 'Συνέχισε την πρακτική' : 'Carry on the practice'} className="mt-10 flex flex-col gap-2.5 text-left">
                {[chapter.num * 2 - 1, chapter.num * 2].map((w) => {
                  // A week not yet open leads to the Program, which shows where you are.
                  const open = w <= (companionData.programProgress?.week || 1);
                  return (
                    <Link key={w} to={open ? `/program/week/${w}` : '/program'} className="glass flex items-center gap-3 min-h-[56px] rounded-[18px] pl-4 pr-3 py-2.5 hover:brightness-110 active:scale-[0.99] transition-[filter,transform]">
                      <span className="flex-1 min-w-0 flex flex-col">
                        <span className="text-[12.5px] text-ink/70">{language === 'el' ? 'Πρόγραμμα 8 εβδομάδων' : '8-week Program'}</span>
                        <span className="text-[15px] leading-snug text-ink">{language === 'el' ? `Εβδομάδα ${w}` : `Week ${w}`}</span>
                      </span>
                      <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ink/70" />
                    </Link>
                  );
                })}
                {chapter.num === 4 && (
                  <Link to="/chapters/10" className="glass flex items-center gap-3 min-h-[56px] rounded-[18px] pl-4 pr-3 py-2.5 hover:brightness-110 active:scale-[0.99] transition-[filter,transform]">
                    <span className="flex-1 min-w-0 flex flex-col">
                      <span className="text-[12.5px] text-ink/70">{language === 'el' ? 'Κεφάλαιο 10' : 'Chapter 10'}</span>
                      <span className="text-[15px] leading-snug text-ink">{CHAPTER_TITLES[currentLang][10]}</span>
                    </span>
                    <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ink/70" />
                  </Link>
                )}
              </nav>
            )}

            {/* The whole practice made from this chapter (Chapters 2, 5 and 10). */}
            {isLastPage && CHAPTER_PRACTICE[chapter.num] && (
              <Link to={CHAPTER_PRACTICE[chapter.num].to} className="glass mt-2.5 flex items-center gap-3 min-h-[56px] rounded-[18px] pl-4 pr-3 py-2.5 text-left hover:brightness-110 active:scale-[0.99] transition-[filter,transform]">
                <span className="flex-1 min-w-0 flex flex-col">
                  <span className="text-[12.5px] text-ink/70">{language === 'el' ? 'Κάνε την πρακτική' : 'Do the practice'}</span>
                  <span className="text-[15px] leading-snug text-ink">{CHAPTER_PRACTICE[chapter.num].title[language === 'el' ? 'el' : 'en']}</span>
                </span>
                <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ink/70" />
              </Link>
            )}

            {/* In-content Navigation Buttons */}
            <div className="mt-8 pb-12 flex flex-col items-center gap-8">
              {page < pages.length - 1 ? (
                // Says where it leads: the name of the next page, not only "Continue".
                <button
                  onClick={handleNext}
                  className="glass w-full max-w-md flex items-center gap-4 min-h-[68px] rounded-[22px] pl-5 pr-4 py-3 text-left hover:brightness-110 active:scale-[0.99] transition-[filter,transform]"
                >
                  <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <span className="text-[13px] text-ink/70">{language === 'el' ? 'Επόμενη σελίδα' : 'Next page'}</span>
                    <span className="text-[16px] leading-snug text-ink">{chapterPageLabel(pages[page + 1], language === 'el' ? 'el' : 'en')}</span>
                  </span>
                  <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-white/[0.06] border border-white/10">
                    <ChevronRight size={20} aria-hidden="true" className="text-ink/80" />
                  </span>
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="w-full max-w-sm py-6 rounded-2xl flex justify-center items-center gap-4 text-[var(--color-bg)] font-medium transition-all duration-500 active:scale-[0.98] shadow-2xl"
                  style={{ 
                    backgroundColor: chapter.hex,
                    boxShadow: `0 20px 40px -10px ${chapter.hex}50`
                  }}
                >
                  <span className="text-sm">{language === 'el' ? 'Ολοκλήρωση' : 'Complete'}</span>
                  <Check size={20} />
                </button>
              )}

              {page > 0 && (
                <button 
                  onClick={handlePrev}
                  className="min-h-[44px] px-3 text-[14px] font-medium text-ink/65 hover:text-ink/85 transition-colors"
                >
                  {language === 'el' ? 'Προηγούμενο' : 'Previous'}
                </button>
              )}
            </div>
            
            </div>
          </motion.div>
        </AnimatePresence>

        {pages.map((pg, i) => i === page ? null : (
          <div key={`page-text-${i}`} hidden>
            <PageText chapter={chapter} page={pg} lang={currentLang} isLast={i === pages.length - 1} />
          </div>
        ))}
      </div>
      </div>

      {/* Wide screen: where you are in the chapter, and the way on. */}
      <aside aria-label={language === 'el' ? 'Πρόοδος στο κεφάλαιο' : 'Progress in the chapter'} className="hidden wide:flex flex-col gap-4 sticky top-6 col-start-3 row-start-1 pt-8">
        <div className="glass rounded-[22px] p-5">
          <p className="text-[14px] text-ink/70">
            {language === 'el' ? `Σελίδα ${page + 1} από ${pages.length}` : `Page ${page + 1} of ${pages.length}`}
          </p>
          <div className="mt-3 h-[3px] rounded-full bg-black/30 overflow-hidden" aria-hidden="true">
            <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.round(((page + 1) / pages.length) * 100)}%`, backgroundColor: chapter.hex }} />
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={page === 0}
              className="flex-1 min-h-[42px] px-2 whitespace-nowrap rounded-2xl border border-white/[0.12] text-[13.5px] text-ink/85 hover:bg-white/[0.05] transition-colors disabled:opacity-35 disabled:hover:bg-transparent"
            >
              {language === 'el' ? '← Πίσω' : '← Back'}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 min-h-[42px] px-2 whitespace-nowrap rounded-2xl border border-[var(--color-sign-gold)]/40 text-[13.5px] text-sign-gold hover:bg-[var(--color-sign-gold)]/[0.07] transition-colors"
            >
              {isLastPage ? (language === 'el' ? 'Ολοκλήρωση' : 'Complete') : (language === 'el' ? 'Επόμενη →' : 'Next →')}
            </button>
          </div>
        </div>
        <p className="px-1 text-[12.5px] leading-relaxed text-ink/70">
          {language === 'el' ? 'Τα βελάκια του πληκτρολογίου αλλάζουν σελίδα· το κενό ξεκινά ή σταματά την ακρόαση.' : 'The arrow keys turn the page; the space bar starts or pauses listening.'}
        </p>
      </aside>

      {segments.length > 0 && (
        <ChapterReaderBar
          lang={currentLang}
          status={reader.status}
          index={reader.index}
          total={segments.length}
          kind={activeSeg?.kind}
          silence={reader.silence}
          waiting={reader.waiting}
          errorCode={reader.errorCode}
          errorDetail={reader.errorDetail}
          hasResume={!!savedKey && segments.some((sg) => sg.key === savedKey) && segments[0].key !== savedKey}
          settings={readerSettings}
          reduceMotion={reduceMotion}
          onStart={() => reader.playFrom(firstSegmentOfPage(page))}
          onResumeSaved={() => reader.playFrom(Math.max(0, segments.findIndex((sg) => sg.key === savedKey)))}
          onPause={reader.pause}
          onResume={reader.resume}
          onPrev={() => reader.jump(Math.max(0, reader.index - 1))}
          onNext={() => reader.jump(Math.min(segments.length - 1, reader.index + 1))}
          onStop={reader.stop}
          onSettings={updateReaderSettings}
        />
      )}

      <ConceptModal 
        isOpen={!!activeConceptId} 
        conceptId={activeConceptId || ''} 
        onClose={() => setActiveConceptId(null)} 
      />
    </div>
  );
}

