import { PageHeader } from '../components/PageHeader';
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useLanguage } from '../hooks/useLanguage';
import { useActivityTracker } from '../contexts/ActivityTrackerContext';
import { rabbitholeContent, type RabbitHoleArticle } from '../data/rabbitholeContent';

const formatMarkdown = (text: string) => {
  if (!text) return null;
  const boldParts = text.split(/(\*\*[\s\S]*?\*\*)/g);
  return (
    <>
      {boldParts.map((boldPart, i) => {
        if (boldPart.startsWith('**') && boldPart.endsWith('**')) {
          return <span key={i} className="font-bold text-ink tracking-wide mix-blend-plus-lighter" style={{ fontWeight: 800 }}>{boldPart.slice(2, -2)}</span>;
        }
        
        const italicParts = boldPart.split(/(\*[\s\S]*?\*)/g);
        return (
          <React.Fragment key={i}>
            {italicParts.map((itPart, j) => {
              if (itPart.startsWith('*') && itPart.endsWith('*')) {
                return <span key={j} className="font-bold text-ink tracking-wide mix-blend-plus-lighter" style={{ fontWeight: 800 }}>{itPart.slice(1, -1)}</span>;
              }
              return <span key={j}>{itPart}</span>;
            })}
          </React.Fragment>
        );
      })}
    </>
  );
};

/** The first lines of an article for its card: without its opening heading and without the marks of emphasis. */
function excerptOf(page: string): string {
  const text = page
    .replace(/^\s*\*\*[^*\n]+\*\*\s*\n+/, '')
    .replace(/\*+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > 240 ? `${text.slice(0, 240).replace(/\s+\S*$/, '')}…` : text;
}

export default function RabbitHole() {
  const { articleId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { language } = useLanguage();
  
  const [activeArticle, setActiveArticleState] = useState<string | null>(null);
  
  const { logActivity } = useActivityTracker();
  
  // Track reading time
  const readingStartTimeRef = useRef<number | null>(null);

  const setActiveArticle = (id: string | null) => {
    // Log previous article if it was open for more than 20 seconds
    if (activeArticle && readingStartTimeRef.current) {
      const duration = Math.round((Date.now() - readingStartTimeRef.current) / 1000);
      if (duration >= 20) {
        logActivity({
          category: 'rabbithole',
          itemId: activeArticle,
          durationSeconds: duration,
          completed: true,
          axis: 'space'
        });
      }
    }

    setActiveArticleState(id);
    setCurrentPage(0);
    
    if (id) {
      readingStartTimeRef.current = Date.now();
      if (articleId !== id) {
        navigate(`/rabbithole/${id}`, { replace: true });
      }
    } else {
      readingStartTimeRef.current = null;
      navigate(`/rabbithole`, { replace: true });
    }
  };

  // Log on leaving the page if an article was being read (switching articles
  // is logged in setActiveArticle; this runs only when the page closes).
  const activeArticleRef = useRef(activeArticle);
  activeArticleRef.current = activeArticle;
  useEffect(() => {
    return () => {
      const activeArticle = activeArticleRef.current;
      if (activeArticle && readingStartTimeRef.current) {
        const duration = Math.round((Date.now() - readingStartTimeRef.current) / 1000);
        if (duration >= 20) {
          logActivity({
            category: 'rabbithole',
            itemId: activeArticle,
            durationSeconds: duration,
            completed: true,
            axis: 'space'
          });
        }
      }
    };
  }, [logActivity]);
  
  const [currentPage, setCurrentPage] = useState(0);
  // A new page starts at its top, as a chapter's does (the text scrolls inside the viewer).
  const textScrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    textScrollRef.current?.scrollTo({ top: 0 });
  }, [currentPage, activeArticle]);

  useEffect(() => {
    // If it's a sub-route (e.g. /rabbithole/the-goose-is-out)
    if (articleId) {
      if (activeArticle !== articleId) {
        setActiveArticleState(articleId);
        setCurrentPage(0);
      }
    } else {
      // Backwards compatibility for ?article= queries
      const articleFromUrl = searchParams.get('article');
      if (articleFromUrl) {
        setActiveArticleState(articleFromUrl);
        setCurrentPage(0);
        navigate(`/rabbithole/${articleFromUrl}`, { replace: true });
      } else if (location.state && (location.state as any).activeArticle) {
        const stateArticle = (location.state as any).activeArticle;
        setActiveArticleState(stateArticle);
        setCurrentPage(0);
        navigate(`/rabbithole/${stateArticle}`, { replace: true, state: {} });
      } else {
        setActiveArticleState(null);
      }
    }
  }, [articleId, location.state, navigate, searchParams]);
  
  const touchStartX = useRef(0);

  const t = {
    title: language === 'en' ? 'The Rabbit Hole' : 'Κουνελότρυπα',
    subtitle: language === 'en' ? 'Allegories of the World' : 'Αλληγορίες του Κόσμου',
    back: language === 'en' ? 'Back' : 'Πίσω',
    startReading: language === 'en' ? 'Start Reading' : 'Έναρξη Ανάγνωσης',
    close: language === 'en' ? 'Close' : 'Κλείσιμο',
  };

  
  const formatDate = (dateStr: string | undefined, lang: string) => {
    if (!dateStr) return null;
    const [year, month] = dateStr.split('-');
    const i = Number(month) - 1;
    const months = lang === 'el'
      ? ['Ιανουάριος', 'Φεβρουάριος', 'Μάρτιος', 'Απρίλιος', 'Μάιος', 'Ιούνιος', 'Ιούλιος', 'Αύγουστος', 'Σεπτέμβριος', 'Οκτώβριος', 'Νοέμβριος', 'Δεκέμβριος']
      : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months[i] ? `${months[i]} ${year}` : year;
  };

  // Η λίστα παράγεται από το rabbitholeContent — μοναδική πηγή.
  // Νέο κείμενο: προσθήκη εγγραφής εκεί, τίποτα εδώ.
  const articles = (Object.entries(rabbitholeContent) as [string, RabbitHoleArticle][])
    .sort(([, a], [, b]) => a.date.localeCompare(b.date))
    .map(([id, a]) => ({
      id,
      date: a.date,
      title: language === 'en' ? a.title.en : a.title.el,
      author: language === 'en' ? a.author.en : a.author.el,
      pages: language === 'en' ? a.en : a.el
    }));

  // Story Viewer Handlers
  // (The bound is checked inside the update: the arrow keys' listener keeps
  // the page number of its first render.)
  const handleNext = () => {
    const pages = articles.find(a => a.id === activeArticle)?.pages.length ?? 0;
    if (pages) setCurrentPage(p => Math.min(p + 1, pages - 1));
  };

  const handlePrev = () => {
    setCurrentPage(p => Math.max(0, p - 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (diff > 40) {
      handleNext(); // swipe left -> next page
    } else if (diff < -40) {
      handlePrev(); // swipe right -> prev page
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeArticle) {
        if (e.key === 'ArrowRight') handleNext();
        if (e.key === 'ArrowLeft') handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeArticle]);

  // The open article holds the keyboard's focus (Tab stays in it; Escape closes it).
  const viewerRef = useFocusTrap(!!activeArticle, () => setActiveArticle(null));

  // Story Viewer Render
  if (activeArticle) {
    const article = articles.find(a => a.id === activeArticle);
    if (!article) return (
      <div className="text-ink p-20 mt-20 text-center space-y-4">
        <p>{language === 'el' ? 'Αυτό το κείμενο δεν βρέθηκε.' : 'This text was not found.'}</p>
        <button type="button" onClick={() => setActiveArticle(null)} className="btn-soft">
          {language === 'el' ? 'Πίσω στην Κουνελότρυπα' : 'Back to the Rabbit Hole'}
        </button>
      </div>
    );

    const storyViewer = (
      <div ref={viewerRef} role="dialog" aria-modal="true" aria-labelledby="rabbithole-article-title" className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-md text-ink flex flex-col animate-in fade-in duration-300">
        
        {/* Top Progress Bar & Header */}
        <div className="pt-safe px-4 pb-3 flex items-center justify-between border-b border-white/5 bg-black/40 backdrop-blur-md/80 backdrop-blur-md relative z-20">
          <button 
            onClick={() => setActiveArticle(null)} 
            className="p-2 -ml-2 text-ink/70 hover:text-ink transition-colors active:scale-95"
            aria-label={t.close}
          >
            <X size={24} />
          </button>
          <div className="flex-1 min-w-0 px-4 text-center">
            <h1 id="rabbithole-article-title" className="text-[14px] font-medium text-ink/90 truncate">{article.title}</h1>
            {article.date && (
              <p className="text-[13px] text-ink/65 mt-0.5">
                {formatDate(article.date, language)}
              </p>
            )}
          </div>
          <div className="w-10 shrink-0 text-xs text-teal-300 font-mono text-right font-medium tracking-wide">
            {currentPage + 1}<span className="text-ink/60">/{article.pages.length}</span>
          </div>
        </div>

        {/* Progress Indicator Lines */}
        <div className="flex gap-1.5 px-4 py-3 opacity-80 z-20">
          {article.pages.map((_, i) => (
            <div 
              key={i} 
              className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                i === currentPage 
                  ? 'bg-teal-400/80 scale-y-125' 
                  : i < currentPage 
                    ? 'bg-teal-500/30' 
                    : 'bg-white/10'
              }`} 
            />
          ))}
        </div>

        {/* Reading Area Wrapper */}
        <div className="flex-1 relative flex overflow-hidden">
          

          {/* Invisible Hitboxes (Fixed in the viewer, outside scrolling) */}
          <button 
            className="absolute top-0 left-0 w-[30%] h-full z-10 flex flex-col justify-center items-start pl-2 md:pl-6 group focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-teal-400"
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            aria-label={language === 'el' ? 'Προηγούμενη σελίδα' : 'Previous page'}
            disabled={currentPage === 0}
          >
            {currentPage > 0 && (
              <div className="p-3 rounded-full opacity-10 md:opacity-20 group-hover:opacity-100 transition-opacity duration-300">
                <ChevronLeft size={40} className="text-ink" />
              </div>
            )}
          </button>
          
          <button 
            className="absolute top-0 right-0 w-[30%] h-full z-10 flex flex-col justify-center items-end pr-2 md:pr-6 group focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-teal-400"
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            aria-label={language === 'el' ? 'Επόμενη σελίδα' : 'Next page'}
            disabled={currentPage === article.pages.length - 1}
          >
            {currentPage < article.pages.length - 1 && (
              <div className="p-3 rounded-full opacity-10 md:opacity-20 group-hover:opacity-100 transition-opacity duration-300">
                <ChevronRight size={40} className="text-ink" />
              </div>
            )}
          </button>

          {/* Scrolling Content */}
          <div 
            role="region"
            ref={textScrollRef}
            aria-label={language === 'el' ? 'Το κείμενο' : 'The text'}
            className="flex-1 overflow-y-auto px-6 md:px-16"
            tabIndex={0}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Main Text Content */}
            <div 
              key={currentPage} 
              className="min-h-full flex flex-col justify-center max-w-xl mx-auto w-full py-12 pb-32 animate-in fade-in zoom-in-[0.98] duration-300 ease-out relative z-0 pointer-events-none"
            >
              <BookOpen size={24} className="text-teal-500/20 mx-auto justify-center mb-8" />
              <p className="text-[20px] md:text-[24px] leading-[1.7] font-light text-ink/90 text-center tracking-wide whitespace-pre-line pointer-events-auto" style={{ textShadow: "0 4px 20px rgba(0,0,0,0.6)"}}>
                {formatMarkdown(article.pages[currentPage])}
              </p>
            </div>
            {/* The other pages are here too, hidden until you turn to them (like
                tabs): search engines read the whole text, you read it page by page. */}
            {article.pages.map((pg, i) => i === currentPage ? null : (
              <p key={`page-text-${i}`} hidden className="whitespace-pre-line">{formatMarkdown(pg)}</p>
            ))}
          </div>
        </div>
      </div>
    );

    return createPortal(storyViewer, document.body);
  }

  // List View Render (when activeArticle is null)
  return (
    <div className="flex flex-col min-h-screen animate-in fade-in pb-24">
      <div className="pt-2 max-w-4xl mx-auto w-full">
        <PageHeader back="/" title={t.title} lead={t.subtitle} />
      </div>

      {/* Content */}
      <div className="flex-1 pt-6 max-w-4xl mx-auto w-full">
        {/* One line on what this is, then the texts. */}
        <p className="mb-7 px-1 text-ink/75 text-[14.5px] leading-relaxed max-w-2xl">
          {language === 'en'
            ? 'Reflections and allegories, for deeper reading. They are not scientific texts.'
            : 'Στοχασμοί και αλληγορίες, για βαθύτερο διάβασμα. Δεν είναι επιστημονικά κείμενα.'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {/* Link to Method & Symbols */}
          <Link 
            to="/method"
 className="w-full md:col-span-2 glass-card rounded-[2rem] p-6 md:p-8 block text-left transition-all duration-300 active:scale-[0.98] hover:border-teal-500/20 relative group"
          >
            <div className="absolute top-0 right-0 p-4 opacity-[0.02] transform translate-x-4 -translate-y-4 group-hover:scale-110 group-hover:opacity-[0.04] transition-all duration-700">
              <span className="text-[120px] md:text-[160px] grayscale">🐘</span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

            <div className="flex items-center gap-4 mb-5 relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-white/[0.03] flex items-center justify-center border border-white/5 shadow-inner flex-shrink-0 group-hover:scale-110 transition-transform duration-500">
                <span className="text-[24px] drop-shadow-md grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all">🐘</span>
              </div>
              <div>
                <h2 className="text-[20px] md:text-[24px] font-medium text-[#d4d4d8] leading-snug tracking-tight group-hover:text-teal-100 transition-colors">{language === 'en' ? 'The Method & Symbols' : 'Η Μέθοδος & τα Σύμβολα'}</h2>
                <p className="text-[13px] md:text-[13px] text-ink/70 font-medium mt-1.5">{language === 'en' ? 'The elephant & the monkey' : 'Ο ελέφαντας και η μαϊμού'}</p>
              </div>
            </div>
            <p className="text-[#d4d4d8]/70 text-sm md:text-[15px] leading-relaxed line-clamp-3 relative z-10 font-medium">
              {language === 'en' 
                ? "Dive into the allegorical framework that structures the practice. Understanding how the mind wanders and returns."
                : "Εξερεύνησε το αλληγορικό πλαίσιο που δομεί την πρακτική. Πώς ο νους περιπλανάται και πώς επιστρέφει."}
            </p>
            <div className="mt-6 pt-5 border-t border-white/5 flex justify-between items-center text-teal-300 font-medium text-[13px] md:text-sm relative z-10 group-hover:text-teal-300 transition-colors">
              <span className="flex items-center gap-2">
                {language === 'en' ? 'Explore Symbols' : 'Εξερεύνηση Συμβόλων'} <ChevronRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>

          {articles.map((article) => {
            const isNew = article.date >= '2025-07';
            return (
              // A real link (its own address), opened in place as before.
              <Link
                key={article.id}
                to={`/rabbithole/${article.id}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  setActiveArticle(article.id);
                  setCurrentPage(0);
                }}
                className={`w-full border rounded-[2rem] p-6 md:p-8 flex flex-col text-left transition-all duration-300 active:scale-[0.98] relative overflow-hidden group ${
                  isNew 
 ? 'glass-card border-teal-500/20 hover:border-teal-500/40 ' 
 : 'glass-card hover:border-white/10 '
                }`}
              >
                {isNew && (
                  <div className="absolute top-5 right-5 bg-teal-500/10 border border-teal-500/20 text-teal-300 text-[12px] font-medium px-2.5 py-1 rounded-full z-20">
                    {language === 'en' ? 'New' : 'Νέο'}
                  </div>
                )}
                
                {/* Subtle background glow for new items */}
                {isNew && <div className="absolute inset-0 bg-gradient-to-br from-teal-500/[0.03] to-transparent pointer-events-none" />}

                <div className="flex items-center gap-4 mb-5 relative z-10">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border border-white/5 flex-shrink-0 group-hover:scale-110 transition-transform duration-500 ${isNew ? 'bg-teal-500/[0.05]' : 'bg-white/[0.02]'}`}>
                    <BookOpen size={22} className={`${isNew ? 'text-teal-300' : 'text-ink/70'}`} />
                  </div>
                  <div className="flex-1 pr-12">
                    <h2 className="text-[18px] md:text-[20px] font-medium text-ink/90 leading-snug tracking-tight group-hover:text-ink transition-colors">{article.title}</h2>
                    <p className={`text-[13px] md:text-[13px] font-medium mt-1.5 ${isNew ? 'text-teal-300' : 'text-ink/70'}`}>
                      {article.author}
                      {article.date && (
                        <span className="ml-2 before:content-['•'] before:mr-2">
                          {formatDate(article.date, language)}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <p className="text-ink/70 text-[13px] md:text-[14px] leading-relaxed line-clamp-3 relative z-10 font-sans">
                  {excerptOf(article.pages[0])}
                </p>
                <div className="mt-auto pt-6">
                  <div className="pt-5 border-t border-white/5 flex justify-between items-center text-ink/70 font-medium text-[13px] md:text-[14px] relative z-10 group-hover:text-ink/70 transition-colors">
                    <span className="flex items-center gap-2">
                       {t.startReading} <ChevronRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className="text-[13px] text-ink/65 font-medium">
                      {article.pages.length} {language === 'en' ? 'pages' : 'σελίδες'}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
