import { PageHeader } from '../components/PageHeader';
import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Wind, Compass, Activity, BookOpen, ChevronDown, ChevronUp, Volume2 } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { BREATH_PATTERNS, BreathPattern } from '../data/breathPatterns';
import { MICRODOSES_EXERCISES } from '../data/microdoses';
import { cn } from '../lib/utils';
import { keepRhythm } from '../lib/keepRhythm';
import { ArrowDown, Check } from 'lucide-react';
import { ConceptInfoIcon, ConceptText } from '../components/ConceptInfoOverlay';
import HomeCheckin from '../components/HomeCheckin';
import { MeditatorFigure } from '../components/MeditatorFigure';
import TaiChiHero from '../components/TaiChiHero';
import { QuietAxisHint } from '../components/QuietAxisHint';
import { useAccessibility } from '../hooks/useAccessibility';
import { CardFoot, MicrodoseCard, axisInk } from '../components/PracticeCard';
import { PRACTICE_CATALOG, type CatalogItem } from '../data/practiceCatalog';
import { GUIDED_EXERCISES } from '../data/guidedExercises';
import type { Axis } from '../data/types';

/** A guided practice of some minutes: its name, what it is, how long. */
function GuidedCard({ g, language }: { g: CatalogItem; language: 'en' | 'el' }) {
  const lang = language === 'el' ? 'el' : 'en';
  const desc = GUIDED_EXERCISES[g.id]?.desc?.[lang];
  return (
    <Link to={g.path} className="practice-card group glass-card border border-white/5 flex flex-col p-4 overflow-hidden">
      <h3 className="text-base font-light text-ink/95 leading-tight">{keepRhythm(g.title[lang])}</h3>
      {desc && <p className="mt-1.5 text-[13px] text-ink/70 leading-normal font-sans">{desc}</p>}
      <CardFoot className="pt-3 mt-auto" infoWidth="flex-[1_1_4.5rem]" axis={g.axis} language={language} items={[g.dur[lang]]} />
    </Link>
  );
}

/** The whole practices, in the order they are offered: the method first. */
const WHOLE_PRACTICES = ['four-stages', 'winds', 'like-a-friend'].map(id => PRACTICE_CATALOG.find(i => i.id === id)!);

/** A long list's names at its top, as buttons in an even grid: a tap goes
 *  straight to that practice further down. Each button is filled and edged in
 *  the colour of its axis, with a small arrow down, so it reads as a button. */
function JumpChips({ items, language, axis = 'body' }: {
  items: { id: string; label: string }[]; language: 'en' | 'el';
  axis?: 'body' | 'breath' | 'attention' | 'space';
}) {
  const { reduceMotion } = useAccessibility();
  const go = (id: string) => {
    const el = document.getElementById(`pattern-${id}`);
    if (!el) return;
    el.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'instant' : 'smooth' });
    el.focus({ preventScroll: true });
  };
  // A rhythm in brackets is shown on the card below; the button keeps the
  // name alone, unless two buttons would then read the same.
  const short = (label: string) => label.replace(/\s*\([^)]*\)\s*$/, '');
  const counts = new Map<string, number>();
  items.forEach(it => counts.set(short(it.label), (counts.get(short(it.label)) ?? 0) + 1));
  const ink = `var(--axis-${axis}-ink)`;
  return (
    <nav aria-label={language === 'el' ? 'Πήγαινε σε άσκηση' : 'Go to a practice'} className="max-w-4xl desk:max-w-none mx-auto w-full">
      <ul className="grid grid-cols-2 desk:grid-cols-4 gap-2">
        {items.map(it => {
          const s = short(it.label);
          const label = (counts.get(s) ?? 0) > 1 ? it.label : s;
          return (
            <li key={it.id} className="flex">
              <button type="button" onClick={() => go(it.id)}
                aria-label={it.label}
                style={{ borderColor: `color-mix(in srgb, ${ink} 40%, transparent)` }}
                className="w-full min-h-12 px-3.5 py-2 rounded-xl border bg-[var(--color-surface)] text-left text-[14px] leading-snug text-ink/90 flex items-center justify-between gap-2 hover:bg-white/[0.06] hover:text-ink transition-colors">
                <span>{keepRhythm(label)}</span>
                <ArrowDown size={15} strokeWidth={1.75} aria-hidden="true" className="shrink-0" style={{ color: ink }} />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** One of the four kinds of practice. On the phone a short row (figure beside the words); on a computer a tall card. */
function CategoryCard({ id, onOpen, figure, conceptId, title, desc, glow, shape }: {
  id: string; onOpen: () => void; figure: React.ReactNode; conceptId: string;
  title: string; desc: string; glow: string; shape: string;
}) {
  return (
    <div className={cn("w-full group relative glass-card overflow-hidden text-left transition-all duration-300 active:scale-[0.98] flex items-center gap-3 py-4 pl-3 pr-12 desk:flex-col desk:items-stretch desk:justify-between desk:gap-0 desk:p-6 desk:min-h-[220px]", shape)}>
      {/* The whole card is one button (its own layer, under the concept "i" button) */}
      <button type="button" onClick={onOpen} aria-labelledby={`practice-cat-${id}`} aria-describedby={`practice-cat-${id}-desc`}
        className="absolute inset-0 z-[15] w-full h-full rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60" />
      <div className={cn("absolute top-[-20%] right-[-20%] w-48 h-48 blur-[60px] rounded-full pointer-events-none transition-transform group-hover:scale-110 duration-1000", glow)} />
      <div aria-hidden="true" className="relative shrink-0 pointer-events-none desk:mb-8 desk:self-start">{figure}</div>
      <ConceptInfoIcon conceptId={conceptId} className="absolute top-3 right-3 desk:top-6 desk:right-6 z-20 w-8 h-8 opacity-60 hover:opacity-100 bg-white/5" />
      <div className="relative min-w-0 flex-1 space-y-1 desk:space-y-2 desk:flex-none desk:mt-auto pointer-events-none">
        <h2 id={`practice-cat-${id}`} className="text-[20px] desk:text-2xl font-light text-ink/90 leading-tight">{title}</h2>
        <p id={`practice-cat-${id}-desc`} className="text-ink/70 font-sans text-[14px] leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}


/** A practice in a list. The whole card is one link; at its foot, a quiet
 *  line of what it is like and «Ξεκίνα ▶» in the colour of its axis. */
function PatternCard({ p, axis, icon: Icon, to, language, hideCycle = false }: {
  p: BreathPattern,
  /** Whose colour the card wears: the axis of the list it is in. */
  axis: Axis,
  icon: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>,
  /** Where the card leads: a real link, so every practice has one. */
  to: string,
  language: 'en' | 'el',
  hideCycle?: boolean
}) {
  const el = language === 'el';
  const ink = axisInk(axis);
  const ids = `pattern-${p.id}`;
  const info: React.ReactNode[] = [
    p.fromBook && <span style={{ color: ink }}>{el ? 'Από το βιβλίο, Κεφ.\u00a02' : 'From the book, Ch.\u00a02'}</span>,
    p.stance && (p.stance === 'standing'
      ? (el ? 'Όρθια' : 'Standing')
      : (el ? 'Όρθια ή καθιστή' : 'Standing or seated')),
    // A no-break space: "12″ κύκλος" never splits over two lines.
    !hideCycle && `${Math.round(p.totalCycleDurationMs / 1000)}″\u00a0${el ? 'κύκλος' : 'cycle'}`,
    p.hasBinaural && 'Binaural',
  ];

  return (
    <Link
      to={to}
      id={`pattern-${p.id}`}
      className={cn(
        "practice-card w-full group border p-6 text-left overflow-hidden flex flex-col scroll-mt-4",
        "glass-card",
      )}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/[0.02] to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%]"></div>

      <div aria-hidden="true" className="absolute -top-4 -right-4 p-6 opacity-[0.04] group-hover:opacity-[0.08] motion-safe:group-hover:rotate-12 transition-all duration-500 pointer-events-none">
        <Icon size={96} style={{ color: ink }} />
      </div>

      <div className="relative z-10 flex flex-col h-full mt-1">
        <h2 className="text-[22px] font-light text-ink/90 drop-shadow-sm leading-tight mb-1">
          {keepRhythm(el ? p.title.el : p.title.en)}
        </h2>
        <div className="text-[13px] font-medium mb-3 drop-shadow-sm" style={{ color: ink }}>
          {el ? p.subtitle.el : p.subtitle.en}
        </div>
        <p className="text-[14px] text-ink/70 leading-relaxed max-w-[85%] font-sans">
          {el ? p.desc.el : p.desc.en}
        </p>

        <CardFoot infoId={`${ids}-info`} className="mt-auto pt-5" axis={axis} language={language} items={info} />
      </div>
    </Link>
  );
}

export default function Practice() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { language } = useLanguage();
  
  const initialCategory = ['breath', 'movement', 'grounding', 'microdoses', 'vocal'].includes(searchParams.get('category') || '') 
    ? (searchParams.get('category') as 'breath' | 'movement' | 'grounding' | 'microdoses' | 'vocal') 
    : null;

  const [activeCategory, setActiveCategory] = useState<'breath' | 'movement' | 'grounding' | 'microdoses' | 'vocal' | null>(initialCategory);

  // Update URL search params when category changes (optional, but good for linking)
  const handleCategoryChange = (cat: 'breath' | 'movement' | 'grounding' | 'microdoses' | 'vocal' | null) => {
    setActiveCategory(cat);
    // Only the search changes, so the page keeps its place: start the new list from its top.
    document.getElementById('main-content')?.scrollTo({ top: 0, behavior: 'instant' });
    if (cat) {
      setSearchParams({ category: cat }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  // "Not sure what to choose?" opens the same "How do you feel right now?" as the home page.
  const [unsureOpen, setUnsureOpen] = useState(false);
  const [activeSomatic, setActiveSomatic] = useState<'all' | 'seated' | 'quick' | 'audio'>('all');


  
  // Somatic filter dynamic matches
  const matchesSomaticFilter = (p: BreathPattern): boolean => {
    if (activeSomatic === 'all') return true;
    if (activeSomatic === 'seated') {
      return p.category === 'breath' || p.category === 'grounding' || p.category === 'vocal' || p.id.includes('lotus') || p.id.includes('bow');
    }
    if (activeSomatic === 'quick') {
      return p.totalCycleDurationMs < 14000 || p.id === 'sos-breath' || p.id.includes('resonant') || p.id === '4-2-6-1';
    }
    if (activeSomatic === 'audio') {
      return !!p.hasBinaural;
    }
    return true;
  };

  // Filter patterns
  const movementExercises = BREATH_PATTERNS.filter(p => p.category === 'movement');
  const breathExercises = BREATH_PATTERNS.filter(p => p.category === 'breath');
  const groundingExercises = BREATH_PATTERNS.filter(p => p.category === 'grounding');
  const vocalExercises = BREATH_PATTERNS.filter(p => p.category === 'vocal');

  const activeAxis = ['body', 'breath', 'attention', 'space'].includes(searchParams.get('axis') || '') ? searchParams.get('axis') as 'body' | 'breath' | 'attention' | 'space' : null;

  
const axisInfo = {
  body: { 
    icon: 'I', 
    title: { en: 'Body • Earth', el: 'Σώμα • Γη' }, 
    color: 'text-[var(--axis-body-ink)]', 
    borderColor: 'border-[var(--color-axis-body)]/30',
    bgColor: 'bg-[var(--color-axis-body)]/15',
    desc: { en: 'Practices to feel gravity: your weight drops and is supported.', el: 'Πρακτικές για να νιώσεις τη βαρύτητα: το βάρος σου πέφτει και στηρίζεται.' } 
  },
  breath: { 
    icon: '○', 
    title: { en: 'Breath • Air', el: 'Αναπνοή • Αέρας' }, 
    color: 'text-[var(--axis-breath-ink)]', 
    borderColor: 'border-[var(--color-axis-breath)]/30',
    bgColor: 'bg-[var(--color-axis-breath)]/15',
    desc: { en: 'Practices with the breath: you feel it, and with a long exhale you regulate it.', el: 'Πρακτικές με την αναπνοή: τη νιώθεις, και με μακριά εκπνοή τη ρυθμίζεις.' } 
  },
  attention: { 
    icon: '△', 
    title: { en: 'Attention • Fire', el: 'Προσοχή • Φωτιά' }, 
    color: 'text-[var(--axis-attention-ink)]', 
    borderColor: 'border-[var(--color-axis-focus)]/30',
    bgColor: 'bg-[var(--color-axis-focus)]/15',
    desc: { en: 'Practices where attention rests on one point, and comes back gently when it drifts.', el: 'Πρακτικές όπου η προσοχή μένει σε ένα σημείο, και γυρνά απαλά όταν φύγει.' } 
  },
  space: { 
    icon: '∞', 
    title: { en: 'Space • Water', el: 'Χώρος • Νερό' }, 
    color: 'text-[var(--axis-space-ink)]', 
    borderColor: 'border-[var(--color-axis-space)]/30',
    bgColor: 'bg-[var(--color-axis-space)]/15',
    desc: { en: 'Open awareness practices: with your body grounded, attention opens to the space around you.', el: 'Πρακτικές ανοιχτής επίγνωσης: με το σώμα γειωμένο, η προσοχή ανοίγει στον χώρο γύρω σου.' } 
  }
};


  const activeCategoryWithReset = (cat: 'breath' | 'movement' | 'grounding' | 'microdoses' | 'vocal' | null) => {
    setActiveSomatic('all');
    handleCategoryChange(cat);
  };

  const renderSomaticFilters = () => (
    <div className="max-w-4xl desk:max-w-none mx-auto w-full border-b border-white/5 pb-6" id="somatic-filters-container">
      <span className="text-[13px] font-medium text-ink/65 pl-1 block mb-3">
        {language === 'el' ? 'Φιλτράρισμα με βάση το Σύστημά σου' : 'Somatic Capacity Filters'}
      </span>
      <div className="flex flex-wrap gap-2 md:gap-3">
        {[
          { id: 'all', label: { el: 'Όλα', en: 'Show All' } },
          { id: 'seated', label: { el: 'Σε Κάθισμα', en: 'Seated Only' } },
          { id: 'quick', label: { el: 'Κάτω από 5λ', en: 'Quick < 5min' } },
          { id: 'audio', label: { el: 'Με Ήχο / Δόνηση', en: 'Audio Sync' } },
        ].map((item) => {
          const isActive = activeSomatic === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSomatic(item.id as any)}
              className={cn(
                "px-4 py-2 border rounded-full text-xs font-semibold tracking-wide transition-all duration-300 flex items-center gap-2 cursor-pointer",
                isActive 
                  ? "bg-teal-500/10 border-teal-500/40 text-teal-300 shadow-[0_0_12px_rgba(95,143,214,0.15)]"
                  : "glass-card border-white/5 text-ink/70 hover:border-white/10 hover:text-ink"
              )}
              id={`somatic-btn-${item.id}`}
            >
              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />}
              <span className="font-medium">{language === 'el' ? item.label.el : item.label.en}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  
  if (activeAxis) {
    const info = axisInfo[activeAxis];
    const axisBreaths = BREATH_PATTERNS.filter(p => p.axis === activeAxis);
    const axisMicrodoses = MICRODOSES_EXERCISES.filter(m => m.axis === activeAxis);
    const axisGuided = PRACTICE_CATALOG.filter(i => i.kind === 'guided' && i.axis === activeAxis);

    return (
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <PageHeader
          size="sub"
          back={() => {
              searchParams.delete('axis');
              setSearchParams(searchParams);
            }}
          eyebrow={language === 'el' ? 'Πρακτική' : 'Practice'}
          title={<span className="flex items-center gap-3"><span aria-hidden="true" className="block w-[64px] desk:w-[76px] shrink-0 -my-2" style={{ background: `radial-gradient(closest-side, color-mix(in srgb, var(--axis-${activeAxis}-ink) 30%, transparent), transparent)` }}>
              <MeditatorFigure focus={activeAxis as 'body'} bare />
            </span><span>{language === 'en' ? info.title.en : info.title.el}</span></span>}
          lead={language === 'en' ? info.desc.en : info.desc.el}
        />

        {axisBreaths.length > 3 && <JumpChips language={language} axis={activeAxis} items={axisBreaths.map(p => ({ id: p.id, label: language === 'en' ? p.title.en : p.title.el }))} />}

        <div className="max-w-4xl desk:max-w-none mx-auto w-full pb-12 space-y-12">
          {axisBreaths.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-light text-ink/80 border-b border-white/5 pb-2">
                {language === 'el' ? 'Βασικές Πρακτικές' : 'Core Practices'}
              </h2>
              <div className="grid grid-cols-1 desk:grid-cols-3 gap-6 desk:gap-4">
                {axisBreaths.map(p => (
                  <PatternCard
                    key={p.id}
                    p={p}
                    axis={activeAxis}
                    icon={Compass}
                    to={`/practice/breath/${p.id}`}
                    language={language}
                  />
                ))}
              </div>
            </div>
          )}

          {axisGuided.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-light text-ink/80 border-b border-white/5 pb-2">
                {language === 'el' ? 'Καθοδηγούμενες' : 'Guided'}
              </h2>
              <div className="grid grid-cols-1 desk:grid-cols-3 gap-4">
                {axisGuided.map(g => <GuidedCard key={g.id} g={g} language={language} />)}
              </div>
            </div>
          )}

          {axisMicrodoses.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-light text-ink/80 border-b border-white/5 pb-2">
                {language === 'el' ? 'Μικροδόσεις' : 'Small doses'}
              </h2>
              <div className="grid grid-cols-1 desk:grid-cols-3 gap-4">
                {axisMicrodoses.map(ex => (
                  <MicrodoseCard key={ex.id} ex={ex} language={language} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeCategory === 'vocal') {
    // Three cards: Humming, A-U-M, and the four body resonances as one card.
    const resonance = vocalExercises.find(p => p.id === 'c-major-resonance');
    const filteredVocals: BreathPattern[] = [
      ...vocalExercises.filter(p => !p.family),
      ...(resonance ? [{
        ...resonance,
        title: { el: 'Αντήχηση στο Σώμα', en: 'Resonance in the Body' },
        subtitle: { el: 'Κοιλιά · Στήθος · Λαιμός · Κεφάλι', en: 'Belly · Chest · Throat · Head' },
        desc: {
          el: 'Ένα φωνήεν, εκεί όπου νιώθεις τη δόνηση: κοιλιά «ΟΥ», στήθος «Α», λαιμός «ΧΑΜ», κεφάλι «ΜΜΜ». Μέσα διαλέγεις πού.',
          en: 'One vowel, where you feel the vibration: belly “OO”, chest “AH”, throat “HAM”, head “MMM”. Inside you choose where.',
        },
      }] : []),
    ];

    return (
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <PageHeader
          size="sub"
          back={() => activeCategoryWithReset(null)}
          eyebrow={language === 'el' ? 'Πρακτική' : 'Practice'}
          title={<span className="inline-flex flex-wrap items-center gap-1">{language === 'el' ? 'Ψάλσιμο και αντήχηση' : 'Humming and voice'}
            <ConceptInfoIcon conceptId="vagus_nerve" /></span>}
          lead={language === 'el' 
              ? 'Βουητό και ψάλσιμο πάνω στην εκπνοή: μακριά εκπνοή με δόνηση. Το σώμα ηρεμεί το σώμα. Αν σου τελειώνει ο αέρας, σταμάτα νωρίτερα· δεν χρειάζεται να φτάσεις ως το τέλος.' 
              : 'Humming and chanting on the exhale: a long exhale with vibration. The body calms the body. If you run out of air, stop earlier; you do not need to reach the end.'}
        />

        <div className="max-w-4xl desk:max-w-none mx-auto w-full pb-12">
          {filteredVocals.length === 0 ? (
            <div className="py-12 text-center text-ink/70 font-sans border border-white/5 rounded-2xl bg-white/[0.01]" id="no-filtered-vocals">
              {language === 'el' 
                ? 'Δεν βρέθηκαν ασκήσεις ψαλσίματος με αυτά τα φίλτρα.' 
                : 'No humming practices found with the active filters.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 desk:grid-cols-3 gap-6 desk:gap-4">
              {filteredVocals.map(p => (
                <PatternCard
                  key={p.id}
                  p={p}
                  axis="space"
                  icon={Volume2}
                  to={`/practice/breath/${p.id}`}
                  language={language}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeCategory === 'breath') {
    // The book's three rhythms first (Chapter 2), then the others.
    const BREATH_ORDER = ['breath-5-5', 'breath-4-6', '4-2-7-1', 'hands-belly-chest', '4-2-6-1', 'cyclic-sigh', '4-7-8', 'box-breathing', 'sos-breath'];
    const filteredBreaths = [...breathExercises].sort((a, b) => {
      const ia = BREATH_ORDER.indexOf(a.id), ib = BREATH_ORDER.indexOf(b.id);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });

    return (
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <PageHeader
          size="sub"
          back={() => activeCategoryWithReset(null)}
          eyebrow={language === 'el' ? 'Πρακτική' : 'Practice'}
          title={<span className="inline-flex flex-wrap items-center gap-1">{language === 'el' ? 'Ρυθμοί αναπνοής' : 'Breath rhythms'}
            <ConceptInfoIcon conceptId="vagus_nerve" /></span>}
          lead={language === 'el' 
              ? 'Οι τρεις ρυθμοί του βιβλίου πρώτα: 5-5 για κάθε μέρα, 4-6 στην κορύφωση, 4-2-7 για βαθιά χαλάρωση. Η εκπνοή είναι το εργαλείο, όχι η εισπνοή.' 
              : 'The book\'s three rhythms first: 5-5 for every day, 4-6 at the peak, 4-2-7 for deep relaxation. The exhale is the tool, not the inhale.'}
        />

        {/* Before you start: the safety note, said calmly (no alarm colours, no warning sign). */}
        <div className="max-w-4xl desk:max-w-none mx-auto w-full">
          <div className="card-relief rounded-2xl p-5 desk:p-6 text-left">
            <h2 className="text-[17px] font-medium text-ink/90 mb-3">
              {language === 'el' ? 'Πριν ξεκινήσεις' : 'Before you start'}
            </h2>
            <div className="space-y-3 text-ink/80 text-[15px] leading-relaxed">
              <p>
                {language === 'el' 
                  ? 'Η αναπνοή είναι εργαλείο, όχι καταναγκασμός. Ειδικά στις ασκήσεις με παύσεις στην αναπνοή ή με πολύ αργή εκπνοή, το νευρικό σύστημα κάποιων ανθρώπων μπορεί να νιώσει πίεση.' 
                  : 'Breathing is a tool, not a compulsion. Especially in exercises with pauses in the breath or a very slow exhale, some people\'s nervous systems may feel pressured.'}
              </p>
              <p>
                {language === 'el' 
                  ? 'Αν οποιαδήποτε στιγμή νιώσεις δυσφορία, άγχος, ζάλη ή «πνίξιμο», ' 
                  : 'If at any point you feel discomfort, anxiety, dizziness, or "suffocation", '}
                <strong className="font-semibold text-ink">
                  {language === 'el' ? 'σταμάτα αμέσως την άσκηση' : 'stop the exercise immediately'}
                </strong>
                {language === 'el' 
                  ? '. Δεν κάνεις κάτι λάθος. Επίστρεψε στον δικό σου, φυσικό ρυθμό αναπνοής ή άνοιξε τα μάτια σου και απλώς νιώσε το βάρος του σώματός σου στην καρέκλα.' 
                  : '. You are doing nothing wrong. Return to your own natural breathing rhythm or open your eyes and simply feel the weight of your body on the chair.'}
              </p>
            </div>
          </div>
        </div>

        <JumpChips language={language} axis="breath" items={filteredBreaths.map(p => ({ id: p.id, label: language === 'en' ? p.title.en : p.title.el }))} />

        <div className="max-w-4xl desk:max-w-none mx-auto w-full pb-12">
          {filteredBreaths.length === 0 ? (
            <div className="py-12 text-center text-ink/70 font-sans border border-white/5 rounded-2xl bg-white/[0.01]" id="no-filtered-breaths">
              {language === 'el' 
                ? 'Δεν βρέθηκαν ασκήσεις αναπνοής με αυτά τα φίλτρα.' 
                : 'No breath exercises found with the active filters.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 desk:grid-cols-3 gap-6 desk:gap-4">
              {filteredBreaths.map(p => (
                <PatternCard
                  key={p.id}
                  p={p}
                  axis="breath"
                  icon={Wind}
                  to={`/practice/breath/${p.id}`}
                  language={language}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeCategory === 'movement') {
    // "Ascetic Breath" is the Lotus flow at 5-5, which the Lotus card already holds.
    const filteredMovements = movementExercises.filter(p => p.id !== 'lotus-bloom-5-5');
    const flowOf = (id: string) => groundingExercises.find(p => p.id === id)!;
    // The flows open at 5-5, the book's everyday rhythm, without pauses (the safety review, 12/12).
    const flowCards: BreathPattern[] = [
      {
        ...flowOf('taichi-resonant'),
        title: { el: 'Ροή Τάι Τσι', en: 'Tai Chi Flow' },
        subtitle: { el: 'Τέσσερις ρυθμοί', en: 'Four rhythms' },
        desc: {
          el: 'Τα χέρια ανεβαίνουν με την εισπνοή και κατεβαίνουν με την εκπνοή. Μέσα διαλέγεις ρυθμό: 5-5, Με παύσεις, Τετράγωνη ή Τονωτική.',
          en: 'The arms rise with the inhale and sink with the exhale. Inside you choose the rhythm: 5-5, With pauses, Box or Activating.',
        },
        stance: 'either',
      },
      {
        ...flowOf('lotus-resonant'),
        title: { el: 'Λωτός', en: 'Lotus' },
        subtitle: { el: 'Τέσσερις ρυθμοί', en: 'Four rhythms' },
        desc: {
          el: 'Τα χέρια ανοίγουν σαν λωτός με την εισπνοή και κλείνουν στο στήθος με την εκπνοή. Μέσα διαλέγεις ρυθμό.',
          en: 'The arms open like a lotus with the inhale and close at the chest with the exhale. Inside you choose the rhythm.',
        },
        stance: 'either',
      },
    ];
    const swayingCard: BreathPattern = {
      ...filteredMovements[0],
      id: 'swaying',
      title: { el: 'Λίκνισμα', en: 'Swaying' },
      subtitle: { el: 'Ρυθμός και ηρεμία', en: 'Rhythm and calm' },
      desc: {
        el: 'Ένα μικρό, ρυθμικό λίκνισμα δεξιά–αριστερά, με τον ρυθμό που σε βολεύει. Το λίκνισμα είναι και φυσικός τρόπος αυτορρύθμισης· δεν χρειάζεται να το κρύβεις.',
        en: 'A small, rhythmic sway from side to side, at the pace that suits you. Swaying is also a natural way to self-regulate; you do not need to hide it.',
      },
      stance: 'either',
    };
    const filteredGrounding = flowCards;

    return (
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <PageHeader
          size="sub"
          back={() => activeCategoryWithReset(null)}
          eyebrow={language === 'el' ? 'Πρακτική' : 'Practice'}
          title={language === 'el' ? 'Κίνηση και Τάι Τσι' : 'Movement and Tai Chi'}
          lead={language === 'el' 
              ? 'Φέρε την προσοχή από τις σκέψεις στο σώμα, με απαλές, ρυθμικές κινήσεις.' 
              : 'Bring your attention from thoughts to the body, with gentle, rhythmic movements.'}
        >
          {/* The two explanations named, instead of two identical (i). */}
          <p className="text-[14px] text-ink/70 leading-relaxed">
            {language === 'el'
              ? <>Λίγη θεωρία: <ConceptText text="[[Ιδιοδεκτικότητα|proprioception]] · [[Κίνηση ή αναπνοή;|movement_vs_breathwork]]" /></>
              : <>A little theory: <ConceptText text="[[Proprioception|proprioception]] · [[Movement or breath?|movement_vs_breathwork]]" /></>}
          </p>
        </PageHeader>

        <JumpChips language={language} axis="body" items={[...filteredMovements, swayingCard, ...filteredGrounding].map(p => ({ id: p.id, label: language === 'en' ? p.title.en : p.title.el }))} />

        <div className="card-relief max-w-4xl desk:max-w-none mx-auto w-full mb-8 font-sans text-ink/80 rounded-2xl p-6 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
          <div>
            <h2 className="text-xl md:text-2xl font-light text-indigo-300 mb-4">{language === 'el' ? 'Πριν ξεκινήσεις' : 'Before you start'}</h2>
            <p className="mb-6">{language === 'el' ? 'Το Τάι Τσι ξεκινά πριν από την πρώτη κίνηση.' : 'Tai Chi begins before the first movement.'}</p>
            <ul className="space-y-4 text-[15px] leading-relaxed">
              <li>
                <strong className="text-indigo-200">{language === 'el' ? 'Στάση:' : 'Posture:'}</strong> {language === 'el' ? 'Στάσου με τα πόδια στο πλάτος των ώμων. Γόνατα ελαφρά λυγισμένα — όχι κλειδωμένα, ποτέ σφιχτά. Σπονδυλική στήλη ίσια και ελεύθερη — σαν να κρέμεσαι από μια αόρατη κλωστή στην κορυφή του κεφαλιού. Πέλματα σταθερά στο έδαφος, βάρος ίσα κατανεμημένο.' : 'Stand with your feet shoulder-width apart. Knees slightly bent — not locked, never tight. Spine straight and free — as if suspended by an invisible thread at the top of your head. Feet planted firmly on the ground, weight distributed evenly.'}
              </li>
              <li>
                <strong className="text-indigo-200">{language === 'el' ? 'Καθιστά:' : 'Seated:'}</strong> {language === 'el' ? 'Πολλές κινήσεις γίνονται και σε καρέκλα. Πέλματα στο πάτωμα, κάθισε λίγο πιο μπροστά ώστε η πλάτη να στέκεται μόνη της.' : 'Many movements can also be done on a chair. Feet on the floor; sit a little forward so your back holds itself up.'}
              </li>
              <li>
                <strong className="text-indigo-200">{language === 'el' ? 'Χέρια:' : 'Hands:'}</strong> {language === 'el' ? 'Κατεβαίνουν φυσικά στα πλάγια ή μπροστά στη λεκάνη. Δάχτυλα χαλαρά — ούτε σφιγμένα ούτε τεντωμένα.' : 'Let them drop naturally to the sides or in front of your pelvis. Fingers relaxed — neither clenched nor tense.'}
              </li>
              <li>
                <strong className="text-indigo-200">{language === 'el' ? 'Βλέμμα:' : 'Gaze:'}</strong> {language === 'el' ? 'Μαλακό, μισάνοιχτο. Κοιτάς μπροστά χωρίς να εστιάζεις πουθενά. Αυτό είναι ήδη ο τέταρτος άξονας, ο Χώρος.' : 'Soft, half-open. Look forward without focusing anywhere. This is already the fourth axis, Space.'}
              </li>
              <li>
                <strong className="text-indigo-200">{language === 'el' ? 'Αναπνοή:' : 'Breath:'}</strong> {language === 'el' ? 'Μια βαθιά εισπνοή από τη μύτη — άφησε την κοιλιά να φουσκώσει. Μια αργή εκπνοή από το στόμα. Το σώμα χαλαρώνει με κάθε εκπνοή.' : 'Take a deep inhale through your nose — let your belly rise. A slow exhale through your mouth. The body relaxes with every exhale.'}
              </li>
            </ul>
            <p className="mt-6 font-medium text-indigo-300">{language === 'el' ? 'Τώρα μπορείς να ξεκινήσεις.' : 'Now you can begin.'}</p>
          </div>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

          <div>
            <h2 className="text-xl md:text-2xl font-light text-indigo-300 mb-4">{language === 'el' ? 'Η Αρχή' : 'The Principle'}</h2>
            <p className="mb-2 leading-relaxed">
              {language === 'el' ? 'Το Τάι Τσι δεν είναι γυμναστική — είναι συντονισμός. Η κίνηση και η αναπνοή είναι αδιαχώριστες. Η βαρύτητα είναι ο δάσκαλος, η αναπνοή ο ρυθμός, η προσοχή ακολουθεί φυσικά.' : 'Tai Chi is not a workout — it is coordination. Movement and breath are inseparable. Gravity is the teacher, breath is the rhythm, attention follows naturally.'}
            </p>
            <p className="leading-relaxed">
              {language === 'el' ? 'Καμία κίνηση δεν είναι λάθος — μόνο πιο ή λιγότερο συνειδητή.' : 'No movement is wrong — only more or less conscious.'}
            </p>
          </div>
        </div>


        <div className="max-w-4xl desk:max-w-none mx-auto w-full space-y-12 pb-12">
          {filteredMovements.length === 0 && filteredGrounding.length === 0 ? (
            <div className="py-12 text-center text-ink/70 font-sans border border-white/5 rounded-2xl bg-white/[0.01]" id="no-filtered-movements">
              {language === 'el' 
                ? 'Δεν βρέθηκαν κινητικές ασκήσεις με αυτά τα φίλτρα.' 
                : 'No movement exercises found with the active filters.'}
            </div>
          ) : (
            <>
              {/* Section 1: Basic movements */}
              {filteredMovements.length > 0 && (
                <div className="space-y-4">
                  <div className="border-b border-white/5 pb-2">
                    <h2 className="text-xl font-light text-indigo-400 leading-tight">
                      {language === 'el' ? 'Βασικές κινήσεις (Τάι Τσι και Qigong)' : 'Core movements (Tai Chi and Qigong)'}
                    </h2>
                    <p className="text-sm text-ink/70 mt-1">
                      {language === 'el' ? 'Μία κίνηση, ξανά και ξανά, με την αναπνοή.' : 'One movement, again and again, with the breath.'}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 desk:grid-cols-3 gap-6 desk:gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    {filteredMovements.map(p => (
                      <PatternCard
                        key={p.id}
                        p={p}
                        axis="body"
                        icon={Activity}
                        to={`/practice/breath/${p.id}`}
                        language={language}
                      />
                    ))}
                    <PatternCard
                      p={swayingCard}
                      axis="body"
                      icon={Activity}
                      to="/practice/swaying"
                      language={language}
                      hideCycle
                    />
                  </div>
                </div>
              )}

              {/* Section 2: Advanced Flows (Tai Chi & Lotus) */}
              {filteredGrounding.length > 0 && (
                <div className="space-y-4">
                  <div className="border-b border-white/5 pb-2 flex justify-between items-end">
                    <div>
                      <h2 className="text-xl font-light text-emerald-400 leading-tight">
                        {language === 'el' ? 'Ροές' : 'Flows'}
                      </h2>
                      <p className="text-sm text-ink/70 mt-1">
                        {language === 'el' ? 'Η ίδια κίνηση σε τέσσερις ρυθμούς· τον ρυθμό τον διαλέγεις μέσα στην άσκηση.' : 'The same movement in four rhythms; you choose the rhythm inside the practice.'}
                      </p>
                    </div>
                    <ConceptInfoIcon conceptId="grounding" className="mb-1" />
                  </div>
                  
                  <div className="grid grid-cols-1 desk:grid-cols-3 gap-6 desk:gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    {filteredGrounding.map(p => (
                      <PatternCard
                        key={p.id}
                        p={p}
                        axis="body"
                        icon={Compass}
                        to={`/practice/breath/${p.id}`}
                        language={language}
                        hideCycle
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  const figureRound = "w-[64px] desk:w-[84px] desk:-mt-3 desk:-mb-3 rounded-full group-hover:scale-105 desk:group-hover:brightness-125 motion-safe:transition-[transform,filter] duration-500";

  // The microdoses have one page of their own; an old link to the category goes there.
  if (activeCategory === 'microdoses') return <Navigate to="/practice/microdoses" replace />;

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <PageHeader
        size="main"
        back={'/'}
        eyebrow={language === 'el' ? 'Οι ασκήσεις του βιβλίου' : 'The book\'s exercises'}
        title={<>{language === 'el' ? 'Πρακτική' : 'Practice'}</>}
        lead={language === 'el' 
            ? 'Διάλεξε τι θέλεις να κάνεις: να κινηθείς, να αναπνεύσεις, να βγάλεις φωνή ή κάτι αθόρυβο, για οπουδήποτε.' 
            : 'Choose what you would like to do: move, breathe, use your voice, or something quiet, for anywhere.'}
      />

      <QuietAxisHint />

      {/* For whoever does not know where to begin: the same "How do you feel right now?" as on the home page. */}
      <section aria-label={language === 'el' ? 'Πώς νιώθεις τώρα;' : 'How do you feel right now?'} className="-mt-4 desk:-mt-6">
        <button
          type="button"
          onClick={() => setUnsureOpen(o => !o)}
          aria-expanded={unsureOpen}
          aria-controls="practice-unsure"
          className="w-full min-h-11 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-[15px] text-ink/85 hover:border-white/20 hover:text-ink transition-colors desk:max-w-[560px]"
        >
          <span>
            {language === 'el' ? 'Δεν ξέρεις από πού; ' : 'Not sure where to start? '}
            <span className="text-ink font-medium whitespace-nowrap">{language === 'el' ? 'Πες πώς νιώθεις' : 'Say how you feel'}</span>
          </span>
          {unsureOpen ? <ChevronUp size={18} aria-hidden="true" className="shrink-0 text-ink/60" /> : <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-ink/60" />}
        </button>
        {unsureOpen && (
          <div id="practice-unsure" className="mt-3 desk:max-w-[560px]">
            <HomeCheckin embedded />
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 desk:grid-cols-2 gap-3 desk:gap-5 max-w-5xl desk:max-w-none mx-auto w-full -mt-4 desk:mt-0">
        <CategoryCard id="movement" onOpen={() => handleCategoryChange('movement')} conceptId="proprioception"
          shape="shape-cloud-3 hover:border-indigo-500/20" glow="bg-indigo-500/15"
          title={language === 'en' ? 'Movement and Tai Chi' : 'Κίνηση και Τάι Τσι'}
          desc={language === 'en'
            ? 'Slow movements with the breath, many of them on a chair too: Greeting the Infinite, Qigong, the Tree, Swaying, the Tai Chi and Lotus flows.'
            : 'Αργές κινήσεις μαζί με την αναπνοή, πολλές και σε καρέκλα: Χαιρετισμός στο Άπειρο, Qigong, Δέντρο, Λίκνισμα, οι ροές Τάι Τσι και Λωτός.'}
          figure={<div className="w-[76px] h-[76px] desk:w-[136px] desk:h-[112px] desk:-ml-4 desk:-mt-3 desk:-mb-3 overflow-hidden group-hover:scale-105 transition-transform duration-500 [mask-image:radial-gradient(ellipse_at_50%_40%,black_55%,transparent_78%)]" style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--axis-body-ink) 32%, transparent), transparent)' }}>
            <div className="w-full origin-[50%_60%] scale-[1.12]">
              <TaiChiHero breathForce={0} isRising={false} breathStateText="" movementType="be-like-a-flower-5-5" bare />
            </div>
          </div>} />
        <CategoryCard id="breath" onOpen={() => handleCategoryChange('breath')} conceptId="vagus_nerve"
          shape="shape-cloud-2 hover:border-teal-500/20" glow="bg-teal-500/15"
          title={language === 'en' ? 'Breath rhythms' : 'Ρυθμοί αναπνοής'}
          desc={language === 'en'
            ? 'Simple rhythms you count with the breath: for every day, for tense moments and before sleep.'
            : 'Απλοί ρυθμοί που μετράς με την ανάσα: για κάθε μέρα, για στιγμές έντασης και πριν τον ύπνο.'}
          figure={<div className={figureRound} style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--axis-breath-ink) 32%, transparent), transparent)' }}>
            <MeditatorFigure focus="breath" bare small />
          </div>} />
        <CategoryCard id="vocal" onOpen={() => handleCategoryChange('vocal')} conceptId="vagus_nerve"
          shape="shape-cloud-4 hover:border-violet-500/20" glow="bg-violet-500/15"
          title={language === 'en' ? 'Humming and voice' : 'Ψάλσιμο και αντήχηση'}
          desc={language === 'en'
            ? 'Humming and simple sounds with your voice, on the exhale. You feel the vibration in your chest and head.'
            : 'Βουητό και απλοί ήχοι με τη φωνή, πάνω στην εκπνοή. Νιώθεις τη δόνηση στο στήθος και στο κεφάλι.'}
          figure={<div className={figureRound} style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--axis-space-ink) 32%, transparent), transparent)' }}>
            <MeditatorFigure showAxisSymbols="none" voice bare small />
          </div>} />
        <CategoryCard id="microdoses" onOpen={() => navigate('/practice/microdoses')} conceptId="neuroplasticity"
          shape="shape-cloud-5 hover:border-amber-500/20" glow="bg-amber-500/15"
          title={language === 'en' ? 'Small doses' : 'Μικροδόσεις'}
          desc={language === 'en'
            ? 'Tiny practices, from a few seconds to a minute or two, that you can do anywhere unnoticed.'
            : 'Μικρές πρακτικές, από λίγα δευτερόλεπτα ως ένα-δυο λεπτά, που γίνονται παντού χωρίς να φανεί.'}
          figure={<div className={figureRound} style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--axis-attention-ink) 32%, transparent), transparent)' }}>
            <MeditatorFigure showAxisSymbols="none" ninja bare small />
          </div>} />
      </div>

      {/* The whole practices, some minutes long, made from the book's Chapters 10, 2 and 5. */}
      <section aria-labelledby="practice-whole-title" className="-mt-4 desk:mt-0">
        <h2 id="practice-whole-title" className="text-[17px] font-medium text-ink/90">
          {language === 'el' ? 'Για λίγα ήσυχα λεπτά' : 'For a few quiet minutes'}
        </h2>
        <p className="text-[14px] text-ink/70 leading-relaxed mt-1 mb-3">
          {language === 'el' ? 'Ολόκληρες πρακτικές από το βιβλίο, βήμα βήμα.' : 'Whole practices from the book, step by step.'}
        </p>
        <div className="grid grid-cols-1 desk:grid-cols-3 gap-3 desk:gap-4">
          {WHOLE_PRACTICES.map(g => <GuidedCard key={g.id} g={g} language={language} />)}
        </div>
      </section>

      {/* The four axes of the method, after the kinds of practice: another way in, for whoever knows them. */}
      <section aria-labelledby="practice-axes-title" className="pb-12 -mt-4 desk:mt-0">
        <h2 id="practice-axes-title" className="text-[17px] font-medium text-ink/90">
          {language === 'el' ? 'Ή διάλεξε με βάση τον άξονα' : 'Or choose by axis'}
        </h2>
        <p className="text-[14px] text-ink/70 leading-relaxed mt-1 mb-3">
          {language === 'el' ? 'Οι ασκήσεις μαζεμένες στους τέσσερις άξονες της μεθόδου.' : 'The exercises gathered under the four axes of the method.'}
        </p>
        <div className="grid grid-cols-2 gap-2 desk:flex desk:flex-wrap desk:gap-2.5">
          {(['body', 'breath', 'attention', 'space'] as const).map(id => (
            <Link
              key={id}
              to={`/practice?axis=${id}`}
              className="inline-flex items-center gap-2 h-11 px-4 rounded-full border border-white/10 bg-white/[0.03] text-[14px] text-ink/85 hover:border-white/20 hover:text-ink transition-colors"
            >
              <span aria-hidden="true" className="font-display text-[18px] leading-none" style={{ color: `var(--axis-${id}-ink)` }}>{axisInfo[id].icon}</span>
              {(language === 'el' ? axisInfo[id].title.el : axisInfo[id].title.en).split(' • ')[0]}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

