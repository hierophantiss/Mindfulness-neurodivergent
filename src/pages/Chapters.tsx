import { PageHeader } from '../components/PageHeader';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Layers } from 'lucide-react';
import { MeditatorFigure } from '../components/MeditatorFigure';
import { axisOfChapter } from '../lib/axisOfChapter';
import { ChapterIcon } from '../components/ChapterIcon';
// The list needs only the chapters' names, colours and pages, not their text
// (the book's text is the largest piece of the app; it loads with a chapter).
import { CHAPTER_OUTLINE } from '../data/chapterOutline';
import { chapterFromOutline } from '../data/chapterOutlineOf';
import { BOOK_NAME } from '../seo/head';
import { useLanguage } from '../hooks/useLanguage';
import { useProgress } from '../contexts/ProgressContext';
import { Skeleton } from '../components/ui/Skeleton';
import { Check } from 'lucide-react';
import { OfflineAudioCard } from '../components/OfflineAudioCard';
import { CardFoot, ReadCue, axisInk } from '../components/PracticeCard';
import { useCompanion } from '../hooks/useCompanion';
import { chapterPages } from '../lib/chapterPages';
import { savedPage } from '../lib/readingSpot';
import type { Chapter } from '../data/types';

const CHAPTERS: Record<'el' | 'en', Chapter[]> = {
  el: CHAPTER_OUTLINE.el.map(chapterFromOutline),
  en: CHAPTER_OUTLINE.en.map(chapterFromOutline),
};

/** A chapter of Parts 2 and 3: one row, the whole row a link, a quiet › at its
 *  end in the chapter's colour. Pressed it lights and sinks like a practice card. */
function ChapterRow({ chapter, done, where }: { chapter: Chapter; done: boolean; where: string | null }) {
  return (
    <Link
      to={`/chapters/${chapter.num}`}
      className="practice-card group flex items-center gap-5 p-4 glass-card"
    >
      <div
        className="relative z-10 w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 backdrop-blur-sm"
        style={{ backgroundColor: `${chapter.hex}25`, color: chapter.hex }}
      >
        <ChapterIcon num={chapter.num} color={chapter.hex} />
        {done && (
          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-teal-500 flex items-center justify-center text-ink border border-[#12141c]">
            <Check size={10} strokeWidth={3} />
          </div>
        )}
      </div>
      <div className="relative z-10 flex-1 min-w-0">
        <h2 className="text-lg font-light text-ink/90 leading-tight group-hover:text-ink transition-colors">{chapter.title}</h2>
        <p className="text-[13px] text-ink/65 mt-1">{chapter.sub}</p>
        {where && <p className="text-[12.5px] text-sign-gold mt-1">{where}</p>}
      </div>
      {/* Where the row leads: a picture only, the row is the one link. Lighter
          than the chapter's own colour, so the darker ones still show. */}
      <ChevronRight aria-hidden="true" size={18} strokeWidth={1.75} className="relative z-10 shrink-0 -ml-4 -mr-2"
        style={{ color: `color-mix(in srgb, ${chapter.hex} 70%, var(--color-ink))` }} />
    </Link>
  );
}

export default function Chapters() {
  const { language } = useLanguage();
  const { isChapterComplete } = useProgress();
  const { companionData } = useCompanion();
  // A chapter you are in the middle of says where (it opens there).
  const pageYouAreOn = (c: Chapter) => {
    if (isChapterComplete(c.num)) return null;
    const n = chapterPages(c).length;
    const pg = savedPage(companionData.chapterProgress?.[c.num], n);
    return pg > 0 ? (language === 'el' ? `σελ. ${pg + 1} από ${n}` : `p. ${pg + 1} of ${n}`) : null;
  };
  const whereYouAre = (c: Chapter) => {
    const at = pageYouAreOn(c);
    return at && `${language === 'el' ? 'Συνέχισε' : 'Continue'} · ${at}`;
  };
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const currentLang = language === 'en' ? 'en' : 'el';
  const chapters = CHAPTERS[currentLang];

  const basisChapters = chapters.filter(c => c.num >= 1 && c.num <= 4);
  // The book's own shape: Part 1 (the four axes), Part 2 (in life), and the background.
  const applicationChapters = chapters.filter(c => c.num >= 5 && c.num <= 10);
  const depthChapters = chapters.filter(c => c.num >= 11);

  return (
    <div className="flex flex-col relative w-full min-h-full pt-2">
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32 max-w-5xl mx-auto w-full">
        
        <PageHeader
          back="/"
          // The book's own name, as on its cover (and the page's heading with "The book").
          eyebrow={BOOK_NAME[language === 'en' ? 'en' : 'el']}
          eyebrowInTitle
          title={language === 'en' ? 'The book' : 'Το βιβλίο'}
          lead={language === 'el' ? 'Ο οδηγός της μεθόδου σε 11 κεφάλαια· τα διαβάζεις ή τα ακούς.' : 'The method’s guide in 11 chapters; you read them or listen to them.'}
        >
          {/* The book's image (the wind), as a link that says where it leads. */}
          <Link to="/rabbithole" state={{ activeArticle: 'riding-the-wind' }} className="sky-text flex items-center w-fit min-h-[44px] text-[15px] text-sign-gold hover:brightness-110 transition-[filter]">
            {language === 'el' ? 'Στην Κουνελότρυπα: Μαθαίνοντας να ιππεύεις τον άνεμο →' : 'In the Rabbit Hole: Learning to Ride the Wind →'}
          </Link>
        </PageHeader>

        {/* The book's four summaries, one tap away. */}
        <Link to="/cards" className="glass flex items-center gap-3.5 min-h-[68px] rounded-[22px] px-4 py-3 hover:brightness-110 active:scale-[0.99] transition-[filter,transform]">
          <span aria-hidden="true" className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.08] text-sign-gold">
            <Layers size={19} />
          </span>
          <span className="flex-1 min-w-0 flex flex-col gap-0.5">
            <span className="text-[15px] leading-snug text-ink">{language === 'el' ? 'Κάρτες' : 'Cards'}</span>
            <span className="text-[13px] leading-snug text-ink/70">{language === 'el' ? 'Οι τέσσερις περιλήψεις του βιβλίου, για τη στιγμή που τις χρειάζεσαι' : 'The book\'s four summaries, for the moment you need them'}</span>
          </span>
          <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-ink/55" />
        </Link>

        {/* Section 1: The Quadruple Axis - Atmospheric Cards */}
        <div id="basis" className="space-y-8">
          <div className="flex items-center gap-4">
            <span className="w-12 h-[1px] bg-white/10"></span>
            <h2 className="text-[13px] font-medium text-ink/70">
              {language === 'el' ? 'Μέρος 1 · Ο Πυρήνας της Μεθόδου' : 'Part 1 · The Core of the Method'}
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="min-h-[300px] shape-cloud-1 bg-white/[0.01] border border-white/5 p-8 flex flex-col justify-end space-y-4">
                  <Skeleton className="w-12 h-12 rounded-2xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-8 w-3/4 rounded-lg" />
                    <Skeleton className="h-4 w-1/2 rounded" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-20 rounded" />
                    <Skeleton className="h-11 w-28 rounded-full" />
                  </div>
                </div>
              ))
            ) : (
              basisChapters.map(chapter => {
                const axis = axisOfChapter(chapter.num)!;
                const at = pageYouAreOn(chapter);
                return (
              <Link
                to={`/chapters/${chapter.num}`}
                key={chapter.num}
                className="practice-card group flex flex-col justify-end min-h-[300px] glass-card p-8"
              >
                <div
                  className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity duration-700"
                  style={{ background: `radial-gradient(circle at 70% 30%, ${chapter.hex}, transparent 80%)` }}
                />

                <div className="relative z-10 space-y-4">
                   <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center font-display text-[26px] leading-none backdrop-blur-md border border-white/10 relative"
                    style={{ backgroundColor: `${chapter.hex}25`, color: chapter.hex }}
                  >
                    <ChapterIcon num={chapter.num} color={chapter.hex} size={23} />
                    {isChapterComplete(chapter.num) && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-teal-500 flex items-center justify-center text-ink border-2 border-[#12141c] animate-in zoom-in-50 duration-300">
                        <Check size={12} strokeWidth={3} />
                      </div>
                    )}
                  </div>
                  <div>
                    <h2 className="font-display text-3xl text-ink/90 group-hover:text-ink transition-colors">{chapter.title}</h2>
                    <p className="text-sm text-ink/65 font-sans mt-2 line-clamp-2">{chapter.sub}</p>
                  </div>
                  {/* Its word («Εδώ», «Ενέργεια») as text in the axis' colour, not a
                      pill; where you are, if you are in it; and «Διάβασε →» or
                      «Συνέχισε →», a picture of the link. */}
                  <CardFoot
                    axis={axis}
                    language={currentLang}
                    infoWidth="flex-[1_1_7.5rem]"
                    items={[
                      chapter.tag && <span className="font-medium" style={{ color: axisInk(axis) }}>{chapter.tag}</span>,
                      at && <><span className="sr-only">{language === 'el' ? 'Συνέχισε · ' : 'Continue · '}</span>{at}</>,
                    ]}
                    cue={<ReadCue axis={axis} language={currentLang} resume={!!at} className="ml-auto" />}
                  />
                </div>

                {/* The meditator with this chapter's axis lit, as on the home page. */}
                <span aria-hidden="true" className="absolute top-4 right-4 w-[118px] desk:w-[136px] opacity-90 group-hover:opacity-100 transition-opacity duration-700" style={{ background: `radial-gradient(closest-side, ${chapter.hex}4d, transparent)` }}>
                  <MeditatorFigure focus={axis} bare small />
                </span>
              </Link>
                );
              }))}
          </div>
        </div>

        {/* Section 2 & 3 Combined Refine */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Application */}
          <div id="application" className="space-y-8">
            <div className="flex items-center gap-4">
              <span className="w-12 h-[1px] bg-white/10"></span>
              <h2 className="text-[13px] font-medium text-ink/70">
                {language === 'el' ? 'Μέρος 2 · Εφαρμογές και Μετασχηματισμός' : 'Part 2 · Applications and Transformation'}
              </h2>
            </div>
            <div className="space-y-4">
              {loading ? (
                [...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center gap-6 p-4 rounded-[1.5rem] bg-white/[0.01] border border-white/5">
                    <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-1/2 rounded" />
                      <Skeleton className="h-3 w-1/4 rounded" />
                    </div>
                  </div>
                ))
              ) : (
                applicationChapters.map((chapter) => (
                  <ChapterRow key={chapter.num} chapter={chapter} done={isChapterComplete(chapter.num)} where={whereYouAre(chapter)} />
                )))}
            </div>
          </div>

          {/* Depth */}
          <div id="depth" className="space-y-8">
            <div className="flex items-center gap-4">
              <span className="w-12 h-[1px] bg-white/10"></span>
              <h2 className="text-[13px] font-medium text-ink/70">
                {/* Its one chapter is called «Το Υπόβαθρο»: the heading does not say it twice. */}
                {language === 'el' ? 'Μέρος 3' : 'Part 3'}
              </h2>
            </div>
            <div className="space-y-4">
              {loading ? (
                [...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center gap-6 p-4 rounded-[1.5rem] bg-white/[0.01] border border-white/5">
                    <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-1/2 rounded" />
                      <Skeleton className="h-3 w-1/4 rounded" />
                    </div>
                  </div>
                ))
              ) : (
                depthChapters.map((chapter) => (
                  <ChapterRow key={chapter.num} chapter={chapter} done={isChapterComplete(chapter.num)} where={whereYouAre(chapter)} />
                )))}
            </div>
          </div>
        </div>

        {/* For listening without a connection: after the chapters, not before them. */}
        <div className="max-w-xl mx-auto w-full">
          <OfflineAudioCard lang={currentLang} />
        </div>

      </div>
    </div>
  );
}

