import { PageHeader } from '../components/PageHeader';
import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Zap, Focus, Anchor, Box, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { keepRhythm } from '../lib/keepRhythm';
import { useLanguage } from '../hooks/useLanguage';
import { MICRODOSES_EXERCISES } from '../data/microdoses';
import { useProgress } from '../contexts/ProgressContext';
import { MicrodoseCard } from '../components/PracticeCard';

export default function PracticeMicrodoses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language } = useLanguage();
  const { progress } = useProgress();
  const readFirstChapter = progress.completedChapters.length > 0;
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'all');
  const [activeSpeed, setActiveSpeed] = useState<'all' | 'sos' | 'brief' | 'deep'>('all');
  const [activeSomatic, setActiveSomatic] = useState<'all' | 'stealth' | 'seated' | 'vibration'>('all');
  
  const matchesSomaticFilter = (exId: string, filterId: string): boolean => {
    if (filterId === 'all') return true;
    
    const stealthIds = [
      'axis-pause', 'soft-belly', 'unlocked-knees', 'shoulder-drop', 
      'hand-weight', 'jaw-release', 'rhythm-5-5', 'nostril-touch', 
      'stealth-breath', 'breath-path', 'anchor-7-sec', 'alternate-focus', 
      'gentle-return', 'eye-horizon', 'short-moment', 'open-presence'
    ];
    
    const seatedIds = [
      'contact-observe', 'pelvis-root', 'gravity-sink', 'breath-4-2-7', 
      'triple-anchor', 'samatha-micro', 'sky-gazing-micro', 'tilopa-rest', 
      'spacious-metta', 'silence-background'
    ];
    
    const vibrationIds = [
      'humming-vibration', 'ocean-breath', 'one-sound'
    ];

    if (filterId === 'stealth') return stealthIds.includes(exId);
    if (filterId === 'seated') return seatedIds.includes(exId);
    if (filterId === 'vibration') return vibrationIds.includes(exId);
    
    return true;
  };

  useEffect(() => {
    if (searchParams.get('tab')) {
      setActiveTab(searchParams.get('tab') as string);
    }
  }, [searchParams]);

  const setTab = (tab: string) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const categories = [
    { id: 'all', label: { el: 'Όλα', en: 'All' }, color: 'text-ink/70' },
    { id: 'body', label: { el: 'Σώμα', en: 'Body' }, color: 'text-[var(--axis-body-ink)]' },
    { id: 'breath', label: { el: 'Αναπνοή', en: 'Breath' }, color: 'text-[var(--axis-breath-ink)]' },
    { id: 'focus', label: { el: 'Προσοχή', en: 'Attention' }, color: 'text-[var(--axis-attention-ink)]' },
    { id: 'space', label: { el: 'Χώρος', en: 'Space' }, color: 'text-[var(--axis-space-ink)]' }
  ];

  const getIcon = (name: string) => {
    switch (name) {
      case 'Anchor': return <Anchor size={28} strokeWidth={1.5} />;
      case 'Zap': return <Zap size={28} strokeWidth={1.5} />;
      case 'Focus': return <Focus size={28} strokeWidth={1.5} />;
      case 'Box': return <Box size={28} strokeWidth={1.5} />;
      default: return <Anchor size={28} strokeWidth={1.5} />;
    }
  };

  const exercises = MICRODOSES_EXERCISES.map(ex => ({
    ...ex,
    icon: getIcon(ex.iconName)
  }));

  const filteredExercises = exercises.filter(e => {
    // 1. Category Filter
    if (activeTab !== 'all' && e.type !== activeTab) return false;
    
    // 2. Speed / Duration Filter
    const secs = e.maxSeconds;
    if (activeSpeed === 'sos') return secs <= 15;
    if (activeSpeed === 'brief') return secs > 15 && secs <= 45;
    if (activeSpeed === 'deep') return secs > 45;
    
    // 3. Somatic Filter
    if (!matchesSomaticFilter(e.id, activeSomatic)) return false;

    return true;
  });

  // Calculate Daily Core Exercise dynamically (deterministic based on day of month)
  const dailyIndex = new Date().getDate() % exercises.length;
  const suggestedExercise = exercises[dailyIndex];

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'body': return 'emerald';
      case 'breath': return 'teal';
      case 'focus': return 'amber';
      case 'space': return 'indigo';
      default: return 'stone';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20 max-w-7xl mx-auto px-1">
      
      <PageHeader
        back="/practice"
        size="sub"
        eyebrow={language === 'el' ? 'Πρακτική' : 'Practice'}
        title={language === 'el' ? 'Μικροδόσεις' : 'Small doses'}
        lead={language === 'el'
          ? 'Πολύ σύντομες πρακτικές, για παντού, χωρίς να φαίνονται.'
          : 'Very short practices, for anywhere, that nobody notices.'}
      >
        {/* Once a lock in front of the page; now only a word, and the page is open to everyone. */}
        {!readFirstChapter && (
          <p className="text-[14px] text-ink/70 leading-relaxed">
            {language === 'el' ? 'Βοηθά αν έχεις διαβάσει πρώτα το ' : 'It helps to have read '}
            <Link to="/chapters/1" className="text-ink underline decoration-white/40 underline-offset-4 hover:decoration-white/80">
              {language === 'el' ? 'Κεφάλαιο 1' : 'Chapter 1'}
            </Link>
            {language === 'el' ? ', όχι όμως απαραίτητα.' : ' first, but you do not have to.'}
          </p>
        )}
      </PageHeader>

      {/* 🌟 ADHD Decision Relief: Daily Core Suggestion */}
      <div className="relative overflow-hidden bg-gradient-to-br from-teal-500/[0.04] to-indigo-500/[0.02] border border-teal-500/20 rounded-2xl p-6 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center max-w-4xl shadow-lg shadow-teal-950/20" id="decision-relief-banner">
        {/* Soft elegant pulsing glow in the bg */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgb(95_143_214/0.07),transparent_70%)]" />
        
        <div className="space-y-3 relative z-10 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[12px] font-medium bg-teal-500/10 text-teal-300 border border-teal-500/15 gap-1">
              <Sparkles size={12} aria-hidden="true" /> {language === 'el' ? 'Χωρίς να διαλέξεις' : 'No need to choose'}
            </span>
            <span className="text-[12px] text-ink/70 tracking-wider">
              {language === 'el' ? 'Η πρόταση της ημέρας' : 'Today\'s suggestion'}
            </span>
          </div>
          
          <h2 className="text-2xl md:text-3xl font-light text-ink/90 drop-shadow-sm leading-tight">
            {keepRhythm(language === 'el' ? suggestedExercise.title.el : suggestedExercise.title.en)}
          </h2>
          
          <p className="text-sm text-ink/70 leading-relaxed font-sans max-w-2xl">
            {language === 'el' 
              ? 'Αν το να διαλέξεις είναι πολύ τώρα, ξεκίνα απευθείας με αυτή.' 
              : 'If choosing feels like too much right now, start with this one.'}
          </p>
          
          <div className="flex flex-wrap gap-4 items-center pt-1 text-xs">
            <span className="flex items-center gap-1.5 text-teal-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
              {language === 'el' ? `Διάρκεια: ${suggestedExercise.dur.el}` : `Duration: ${suggestedExercise.dur.en}`}
            </span>
            <span className="text-ink/70">•</span>
            <span className="text-ink/70 font-sans">
              {language === 'el' ? suggestedExercise.desc.el : suggestedExercise.desc.en}
            </span>
          </div>
        </div>
        
        <Link 
          to={suggestedExercise.link}
          className="btn-main relative z-10 w-full shrink-0"
        >
          {language === 'el' ? 'Έναρξη Άσκησης' : 'Start Practice'}
        </Link>
      </div>

      {/* Somatic Quick Filters */}
      <div className="space-y-3" id="somatic-needs-section">
        <span className="text-[13px] font-medium text-ink/65 pl-1 block">
          {language === 'el' ? 'Πού είσαι' : 'Where you are'}
        </span>
        <div className="grid grid-cols-1 desk:grid-cols-4 gap-3">
          {[
            { 
              id: 'all', 
              label: { el: 'Όλες', en: 'All' }, 
              desc: { el: 'Εμφάνιση όλων των πρακτικών', en: 'Show all small doses' },
              color: 'teal'
            },
            { 
              id: 'stealth', 
              label: { el: 'Αόρατα, παντού', en: 'Unnoticed, anywhere' }, 
              desc: { el: 'Ασκήσεις με ανοιχτά μάτια, ιδανικές για δημόσιους χώρους', en: 'Eyes open, for work or public places' },
              color: 'emerald'
            },
            { 
              id: 'seated', 
              label: { el: 'Καθιστά', en: 'Sitting' }, 
              desc: { el: 'Για όταν κάθεσαι ή είσαι στο σπίτι', en: 'For when you sit, or are at home' },
              color: 'indigo'
            },
            { 
              id: 'vibration', 
              label: { el: 'Με τη φωνή', en: 'With your voice' }, 
              desc: { el: 'Απαλό βουητό ή αναστεναγμός στην εκπνοή', en: 'A soft hum or a sigh on the out-breath' },
              color: 'amber'
            }
          ].map((sf) => {
            const isActive = activeSomatic === sf.id;
            const color = sf.color;
            
            return (
              <button
                key={sf.id}
                onClick={() => {
                  setActiveSomatic(sf.id as any);
                }}
                className={cn(
                  "group text-left p-4 rounded-xl border transition-all duration-300 relative overflow-hidden",
                  isActive 
                    ? `bg-${color}-500/[0.04] border-${color}-400/40 shadow-sm shadow-${color}-500/5` 
                    : "bg-white/[0.02] border-white/5 hover:border-white/10 hover:bg-white/[0.03]"
                )}
                id={`somatic-filter-${sf.id}`}
              >
                {/* Visual active cue */}
                {isActive && (
                  <div className={cn("absolute top-0 left-0 bottom-0 w-1", `bg-${color}-50` || `bg-${color}-500`)} style={{ backgroundColor: `var(--tw-color-${color}-500)` }} />
                )}
                
                <h3 className={cn(
                  "text-[13px] font-medium transition-colors",
                  isActive ? `text-${color}-300` : "text-ink/70 group-hover:text-ink"
                )}>
                  {language === 'el' ? sf.label.el : sf.label.en}
                </h3>
                <p className="text-[12px] text-ink/70 leading-relaxed font-sans mt-1 group-hover:text-ink/50 transition-colors">
                  {language === 'el' ? sf.desc.el : sf.desc.en}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dual Filters Row */}
      <div className="grid grid-cols-1 desk:grid-cols-2 gap-6 pt-2 sticky top-0 z-20 bg-black/40 backdrop-blur-xl py-4 -mx-5 px-5 desk:-mx-6 desk:px-6 border-b border-white/5">
        {/* Category Filter */}
        <div className="space-y-2">
          <span className="text-[13px] font-medium text-ink/65 pl-1">
            {language === 'el' ? 'Κατηγορία Άξονα' : 'Axis Category'}
          </span>
          <div className="flex overflow-x-auto gap-2 py-1.5 -mt-1.5 -mb-0.5 scrollbar-none">
            {categories.map(cat => {
              const isActive = activeTab === cat.id;
              const color = getTypeColor(cat.id);

              return (
                <button
                  key={cat.id}
                  onClick={() => setTab(cat.id)}
                  className={cn(
                    "hit-44 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all duration-300 whitespace-nowrap border",
                    isActive 
                      ? `bg-${color}-500/15 border-${color}-400/40 text-${color}-300` 
                      : "bg-white/5 border-white/5 text-ink/70 hover:text-ink"
                  )}
                  id={`cat-filter-${cat.id}`}
                >
                  {language === 'en' ? cat.label.en : cat.label.el}
                </button>
              );
            })}
          </div>
        </div>

        {/* Speed / Duration Filter */}
        <div className="space-y-2">
          <span className="text-[13px] font-medium text-ink/65 pl-1">
            {language === 'el' ? 'Ταχύτητα & Διάρκεια' : 'Speed & Duration'}
          </span>
          <div className="flex overflow-x-auto gap-2 py-1.5 -mt-1.5 -mb-0.5 scrollbar-none">
            {[
              { id: 'all', label: { el: 'Όλες οι Διάρκειες', en: 'All Durations' }, icon: null, color: 'neutral' },
              { id: 'sos', label: { el: 'Αστραπιαία (< 15δ)', en: 'Instant (< 15s)' }, icon: <Zap size={13} className="text-amber-400" />, color: 'amber' },
              { id: 'brief', label: { el: 'Σύντομα (< 45δ)', en: 'Brief (< 45s)' }, icon: <Focus size={13} className="text-teal-400" />, color: 'teal' },
              { id: 'deep', label: { el: 'Πιο μεγάλα (1λ+)', en: 'Longer (1m+)' }, icon: <Anchor size={13} className="text-indigo-400" />, color: 'indigo' }
            ].map(speed => {
              const isActive = activeSpeed === speed.id;
              const color = speed.color;

              return (
                <button
                  key={speed.id}
                  onClick={() => setActiveSpeed(speed.id as any)}
                  className={cn(
                    "hit-44 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all duration-300 whitespace-nowrap border",
                    isActive 
                      ? speed.id === 'all' 
                        ? 'bg-white/10 border-white/25 text-ink' 
                        : `bg-${color}-500/15 border-${color}-400/40 text-${color}-300`
                      : "bg-white/5 border-white/5 text-ink/70 hover:text-ink pointer-events-auto"
                  )}
                  id={`speed-filter-${speed.id}`}
                >
                  {speed.icon}
                  {language === 'en' ? speed.label.en : speed.label.el}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 desk:grid-cols-3 gap-4" id="microdoses-grid">
        {filteredExercises.map(ex => (
          <MicrodoseCard
            key={ex.id}
            id={`microdose-card-${ex.id}`}
            ex={ex}
            icon={ex.icon}
            suggested={ex.id === suggestedExercise.id}
            language={language}
          />
        ))}

        {filteredExercises.length === 0 && (
          <div className="col-span-full text-center py-12 border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
            <p className="text-sm text-ink/70">
              {language === 'el' 
                ? 'Δεν βρέθηκαν μικροδόσεις με αυτά τα φίλτρα.' 
                : 'No small doses found with these criteria.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
