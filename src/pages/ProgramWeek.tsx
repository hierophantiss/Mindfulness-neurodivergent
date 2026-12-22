import { PageHeader } from '../components/PageHeader';
import { useAccessibility } from '../hooks/useAccessibility';
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useCompanion } from '../hooks/useCompanion';
import { COURSE_EL as courseDataEl } from '../data/course-el';
import { COURSE_EN as courseDataEn } from '../data/course-en';
import { Check, PlayCircle, Clock, MapPin, ChevronLeft, ChevronRight, Wind, BookOpen, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CameraAnimation from '../components/CameraAnimation';
import SamathaAnimation from '../components/SamathaAnimation';
import { useReward } from '../contexts/RewardContext';
import { useProgress } from '../contexts/ProgressContext';
import { ConceptText } from '../components/ConceptInfoOverlay';
import { DriftNote } from '../components/DriftNote';
import { ReflectInJournal } from '../components/ReflectInJournal';
import { CHAPTER_TITLES } from '../data/chapterTitles';
import { minutesOfDay, practicesOfDay } from '../data/programPractice';
import { keepRhythm } from '../lib/keepRhythm';
import { DayTimer } from '../components/DayTimer';
import NotFound from './NotFound';
import type { Axis } from '../data/types';
import { noteDayDone, weekWasQuick } from '../lib/programPace';

// Two weeks for each axis, in the order of the book's Part 1: weeks 1–2 are
// Chapter 1 (Body), 3–4 Chapter 2 (Breath), 5–6 Chapter 3 (Attention), 7–8
// Chapter 4 (Space).
const chapterOfWeek = (week: number) => Math.min(4, Math.max(1, Math.ceil(week / 2)));
const AXIS_OF_CHAPTER: Axis[] = ['body', 'breath', 'attention', 'space'];

/** A plain row that leads somewhere: a small label above, the name below. */
function BridgeLink({ to, eyebrow, title, onClick }: { to: string; eyebrow: string; title: React.ReactNode; onClick?: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="glass flex items-center gap-3 min-h-[56px] rounded-[18px] pl-4 pr-3 py-2.5 hover:brightness-110 active:scale-[0.99] transition-[filter,transform]">
      <span className="flex-1 min-w-0 flex flex-col">
        <span className="text-[12.5px] text-ink/70">{eyebrow}</span>
        <span className="text-[15px] leading-snug text-ink">{title}</span>
      </span>
      <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ink/70" />
    </Link>
  );
}

export default function ProgramWeek() {
    const { reduceMotion } = useAccessibility();
  

  const { weekId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { companionData, updateCompanionData } = useCompanion();
  const { triggerReward } = useReward();
  const { isLessonComplete, markLessonComplete } = useProgress();
  
  const courseData = language === 'en' ? courseDataEn : courseDataEl;
  const weekNum = Number(weekId);
  const week = courseData[weekNum];
  
  const [activeDay, setActiveDay] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartX = useRef(0);
  // A whole week done in a rush: a gentle word before the next week (it never locks it).
  const [quickWeek, setQuickWeek] = useState(false);
  useEffect(() => { setQuickWeek(false); }, [weekNum]);

  // Back from a day's practice: the same day and page (kept in this page's own history entry).
  const location = useLocation();
  const cameBack = (location.state as { day?: number; step?: number } | null) ?? null;
  const [returnStep, setReturnStep] = useState<number | null>(typeof cameBack?.step === 'number' ? cameBack.step : null);
  const keepPlace = () => {
    const h = window.history.state;
    try { window.history.replaceState({ ...h, usr: { day: activeDay, step: activeStep } }, ''); } catch { /* then it opens on its first page */ }
  };

  // Default activeDay to what the companion has IF it's on this week
  useEffect(() => {
    if (typeof cameBack?.day === 'number' && week?.days?.[cameBack.day]) {
      setActiveDay(cameBack.day);
      return;
    }
    if (companionData.programProgress?.week === weekNum) {
      setActiveDay(Math.min(companionData.programProgress?.day || 0, week?.days?.length - 1 || 0));
      setActiveStep(0);
    }
  }, [weekNum]);

  useEffect(() => {
    if (returnStep !== null) {
      if (activeDay === (cameBack?.day ?? 0)) { setActiveStep(returnStep); setReturnStep(null); }
      return;
    }
    setActiveStep(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDay]);

  if (!week) {
    // An unknown week is an unknown page: the app's own "not found".
    return <NotFound />;
  }

  const currentDayContent = week.days[activeDay];
  const lastWeek = Math.max(...Object.keys(courseData).map(Number));
  
  const hasCameraAnchor = currentDayContent.lesson?.includes('Animation Camera') || currentDayContent.lesson?.includes('Οπτική Άγκυρα') || currentDayContent.title?.includes('Άγκυρα');
  const hasCameraZoom = currentDayContent.lesson?.includes('Camera Animation') || currentDayContent.title?.includes('Κλειστή και Ανοιχτή');
  const hasSamatha = currentDayContent.lesson?.includes('Samatha Animation') || currentDayContent.title?.includes('Samatha') || currentDayContent.lesson?.includes('Samatha');

  const daySteps: Array<{ id: string; labelEn: string; labelEl: string; icon: any }> = [];
  if (currentDayContent.lesson) daySteps.push({ id: 'lesson', labelEn: 'Lesson', labelEl: 'Μάθημα', icon: BookOpen });
  if (currentDayContent.exercise) daySteps.push({ id: 'exercise', labelEn: 'Exercise', labelEl: 'Άσκηση', icon: PlayCircle });
  if (currentDayContent.breathing) daySteps.push({ id: 'breathing', labelEn: 'Breathing', labelEl: 'Αναπνοή', icon: Wind });
  if (currentDayContent.insight || currentDayContent.reflection) daySteps.push({ id: 'insight', labelEn: 'Reflection', labelEl: 'Αναστοχασμός', icon: Lightbulb });

  const currentStepData = daySteps[activeStep] ?? daySteps[0];
  const dayPractices = practicesOfDay(weekNum, activeDay + 1);
  const dayMinutes = minutesOfDay(currentDayContent.dur ?? '');

  const goNextStep = () => {
    if (activeStep < daySteps.length - 1) {
      setDirection(1);
      setActiveStep(s => s + 1);
    } else {
      handleComplete();
    }
  };

  const goPrevStep = () => {
    if (activeStep > 0) {
      setDirection(-1);
      setActiveStep(s => s - 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (diff > 40) goNextStep();
    else if (diff < -40) goPrevStep();
  };

  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? 50 : -50, opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (dir: number) => ({ zIndex: 0, x: dir < 0 ? 50 : -50, opacity: 0 })
  };

  const isCompleted = isLessonComplete(weekNum, activeDay + 1);

  const handleComplete = () => {
    // A soft bell marks the finished day
    if (!isCompleted) {
      triggerReward('program');
      markLessonComplete(weekNum, activeDay + 1);
      noteDayDone(weekNum, activeDay + 1);
    }
    
    // Advance companion data progress if needed
    const curW = companionData.programProgress?.week || 0;
    const curD = companionData.programProgress?.day || 0;
    const isCompanionBehind = weekNum > curW || (weekNum === curW && activeDay >= curD);

    if (isCompanionBehind) {
      let nextW = weekNum;
      let nextD = activeDay + 1;
      if (nextD >= week.days.length) {
        nextW = weekNum + 1;
        nextD = 0;
      }
      updateCompanionData({
        programProgress: {
          week: nextW,
          day: nextD,
          lastVisit: new Date().toISOString()
        }
      });
      
      // Auto move to next day or back to program if week finished; a week done
      // within a few days first gets a gentle word, and the choice is the reader's.
      if (nextD === 0) {
        if (weekNum < lastWeek && weekWasQuick(weekNum, week.days.length)) setQuickWeek(true);
        else setTimeout(() => navigate('/program'), 800);
      } else {
        setTimeout(() => setActiveDay(nextD), 800);
      }
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-safe mb-4">
      <div className="mb-8 flex flex-col gap-8">
        <PageHeader
          size="sub"
          back="/program"
          eyebrow={`${language === 'en' ? 'Week' : 'Εβδομάδα'} ${weekNum}`}
          title={week.title}
        />

        {/* The chapter this week practises: from the Program back to the book. */}
        <BridgeLink
          to={`/chapters/${chapterOfWeek(weekNum)}`}
          eyebrow={language === 'el' ? 'Στο βιβλίο' : 'In the book'}
          title={`${language === 'el' ? 'Κεφάλαιο' : 'Chapter'} ${chapterOfWeek(weekNum)} · ${CHAPTER_TITLES[language === 'el' ? 'el' : 'en'][chapterOfWeek(weekNum)]}`}
        />
        
        {/* Days Horizontal Scroll */}
        <div role="region" className="flex gap-4 overflow-x-auto pb-6 snap-x hide-scrollbar px-1" tabIndex={0} aria-label={language === 'el' ? 'Οι μέρες της εβδομάδας' : 'The days of the week'}>
          {week.days.map((day, idx) => {
             const dayCompleted = isLessonComplete(weekNum, idx + 1);
             const curW = companionData.programProgress?.week || 1;
             const curD = companionData.programProgress?.day || 0;
             const isLocked = weekNum > curW || (weekNum === curW && idx > curD);

             return (
              <button
                key={idx}
                onClick={() => {
                  if (!isLocked) setActiveDay(idx);
                }}
                disabled={isLocked}
                className={`snap-start shrink-0 max-w-[min(280px,72vw)] flex flex-col items-start p-5 rounded-2xl border transition-all duration-300 active:scale-[0.98] ${
                  isLocked ? 'glass-card [&>*]:opacity-50 grayscale cursor-not-allowed min-w-[180px]' :
                  activeDay === idx 
                    ? 'bg-teal-500/10 border-teal-500/30 text-ink min-w-[220px] shadow-sm ring-1 ring-teal-500/20' 
                    : 'glass-card text-ink/70 min-w-[180px] '
                }`}
              >
                <div className="w-full flex justify-between items-center mb-2">
                  <div className={`text-[13px] font-medium ${activeDay === idx ? 'text-teal-400 drop-shadow-sm' : 'text-ink/70'}`}>
                    {language === 'en' ? 'Day' : 'Ημέρα'} {idx + 1}
                  </div>
                  {isLocked ? (
                    <span className="text-[12px] text-ink/70">{language === 'en' ? 'later' : 'αργότερα'}</span>
                  ) : dayCompleted && (
                    <div className="w-4 h-4 rounded-full bg-teal-500/20 text-teal-300 flex items-center justify-center border border-teal-500/30">
                      <Check size={10} strokeWidth={3} />
                    </div>
                  )}
                </div>
                <span className={`block font-light text-lg leading-tight text-left ${activeDay === idx ? 'text-ink drop-shadow-sm' : 'text-ink/70'}`}>
                  {day.title}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      
      {/* Day Content Progressive View */}
      <div 
 className="glass-card rounded-[2rem] p-6 md:p-10 flex flex-col relative min-h-[500px]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex flex-wrap gap-3 mb-6 text-xs text-ink/70 font-medium">
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md/60 px-4 py-2 rounded-full border border-white/5 shadow-inner backdrop-blur-sm">
            <Clock size={14} className="text-amber-400/80" />
            <span>{currentDayContent.dur}</span>
          </div>
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md/60 px-4 py-2 rounded-full border border-white/5 shadow-inner backdrop-blur-sm">
            <MapPin size={14} className="text-teal-400/80" />
            <span>{currentDayContent.where}</span>
          </div>
        </div>

        {/* Step Progress indicators */}
        <div className="flex gap-2 mb-8">
          {daySteps.map((step, idx) => (
             <div 
               key={step.id} 
               className={`h-1 flex-1 rounded-full transition-all duration-500 bg-[#161922] ${idx <= activeStep ? 'bg-teal-500/80' : 'bg-white/10'}`} 
             />
          ))}
        </div>

        <div className="flex-1 relative flex flex-col items-stretch pt-2">
           <AnimatePresence mode="wait" custom={direction} initial={false}>
             <motion.div
                key={activeStep}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={reduceMotion ? { duration: 0.01 } : {
                  x: { type: "spring", stiffness: 300, damping: 30 },
                  opacity: { duration: 0.2 }
                }}
                className="flex-1 flex flex-col"
             >
                {currentStepData.id === 'lesson' && (
                  <>
                    <h2 className="text-2xl md:text-3xl font-light text-ink mb-6 leading-tight drop-shadow-sm flex items-center gap-3">
                       <currentStepData.icon className="text-teal-400 opacity-80" size={24} />
                       {currentDayContent.title}
                    </h2>
                    
                    {hasCameraAnchor && !hasCameraZoom && <CameraAnimation mode="anchor" />}
                    {hasCameraZoom && <CameraAnimation mode="zoom" />}
                    {hasSamatha && <SamathaAnimation />}

                    <div className="prose prose-invert max-w-none mb-8 text-ink/80 leading-relaxed font-light text-lg" 
                         dangerouslySetInnerHTML={{ __html: currentDayContent.lesson }} />
                  </>
                )}

                {currentStepData.id === 'exercise' && currentDayContent.exercise && (
                  <div className="bg-black/40 backdrop-blur-md/80 border border-white/5 rounded-[2rem] p-6 sm:p-8 mb-6 shadow-2xl backdrop-blur-md">
                    <h3 className="text-xl md:text-2xl font-light text-ink mb-6 flex items-center gap-3 drop-shadow-sm">
                      <div className="bg-amber-500/20 text-amber-400 p-2 rounded-xl border border-amber-500/20 shadow-inner">
                        <PlayCircle size={24} strokeWidth={2} />
                      </div>
                      {currentDayContent.exercise.title}
                    </h3>
                    {/* Weeks 7–8 open into space: the book's way back, read before the exercise. */}
                    {weekNum >= 7 && <DriftNote lang={language === 'el' ? 'el' : 'en'} className="mb-6" />}
                    <ul className="space-y-4">
                      {currentDayContent.exercise.steps.map((step: string, idx: number) => (
                        <li key={idx} className="flex gap-4 text-ink/90 leading-relaxed items-start">
                          <span className="w-7 h-7 rounded-full bg-amber-500/10 flex items-center justify-center text-xs font-bold text-amber-400 shrink-0 border border-amber-500/20 shadow-inner mt-0.5">{idx + 1}</span>
                          <span className="text-base sm:text-lg"><ConceptText text={step} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {/* The day's practice in the app, and a timer when the day names minutes. */}
                {currentStepData.id === 'exercise' && (dayPractices.length > 0 || dayMinutes > 0) && (
                  <div className="flex flex-col gap-2.5 mb-6">
                    {dayMinutes > 0 && <DayTimer key={`${weekNum}-${activeDay}`} minutes={dayMinutes} lang={language === 'el' ? 'el' : 'en'} />}
                    {dayPractices.map(p => (
                      <BridgeLink
                        key={p.to}
                        to={p.to}
                        onClick={keepPlace}
                        eyebrow={language === 'el' ? 'Κάν’ το με οδηγό, στην εφαρμογή' : 'Do it with a guide, in the app'}
                        title={keepRhythm(p.title[language === 'el' ? 'el' : 'en'])}
                      />
                    ))}
                  </div>
                )}

                {currentStepData.id === 'breathing' && currentDayContent.breathing && (
 <div className="glass-card rounded-[2rem] p-6 sm:p-8 mb-6 prose prose-invert max-w-none text-ink/80"
                       dangerouslySetInnerHTML={{ __html: currentDayContent.breathing }} />
                )}

                {currentStepData.id === 'insight' && (
                  <div className="grid grid-cols-1 gap-5 md:gap-6 mb-6">
                    {currentDayContent.insight && (
                      <div className="bg-black/40 backdrop-blur-md/80 border border-white/5 rounded-[1.75rem] p-6 shadow-2xl backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-400/80"></div>
                          <h4 className="text-[13px] font-medium text-amber-400/90 drop-shadow-sm">{language === 'el' ? 'Με μια φράση' : 'In one sentence'}</h4>
                        </div>
                        <p className="text-ink font-medium leading-relaxed text-lg sm:text-xl">{language === 'el' ? `«${currentDayContent.insight}»` : `“${currentDayContent.insight}”`}</p>
                      </div>
                    )}
                    {currentDayContent.reflection && (
                      <div className="bg-black/40 backdrop-blur-md/80 border border-white/5 rounded-[1.75rem] p-6 shadow-2xl backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-teal-400/80"></div>
                          <h4 className="text-[13px] font-medium text-teal-400/90 drop-shadow-sm">
                            {language === 'en' ? 'Reflection' : 'Αναστοχασμός'}
                          </h4>
                        </div>
                        <p className="text-ink/80 leading-relaxed text-base sm:text-lg">{currentDayContent.reflection}</p>
                        <ReflectInJournal
                          question={currentDayContent.reflection}
                          axis={AXIS_OF_CHAPTER[chapterOfWeek(weekNum) - 1]}
                          lang={language === 'el' ? 'el' : 'en'}
                          className="mt-4"
                        />
                      </div>
                    )}
                    {/* The last day: where the practice goes on (daily life, the worksheet, the Cards). */}
                    {weekNum === lastWeek && activeDay === week.days.length - 1 && (
                      <nav aria-label={language === 'el' ? 'Μετά το Πρόγραμμα' : 'After the Program'} className="flex flex-col gap-2.5">
                        <h4 className="text-[13px] font-medium text-ink/70 ml-1">{language === 'el' ? 'Μετά το Πρόγραμμα' : 'After the Program'}</h4>
                        <p className="glass rounded-[18px] px-4 py-3.5 text-[15px] leading-relaxed text-ink/85" data-testid="after-program">
                          {language === 'el'
                            ? 'Ένας απλός ρυθμός για μετά: μια μικροδόση όποτε τη θυμηθείς μέσα στη μέρα, και τα Τέσσερα Στάδια όταν έχεις λίγα ήσυχα λεπτά. Αν περάσουν μέρες χωρίς πρακτική, δεν χάθηκε τίποτα. Η επιστροφή είναι η πρακτική.'
                            : 'A simple rhythm from here: a small dose whenever you remember it during the day, and the Four Stages when you have a few quiet minutes. If days go by without practice, nothing is lost. Coming back is the practice.'}
                        </p>
                        <BridgeLink to="/practice/space/four-stages" eyebrow={language === 'el' ? 'Ολόκληρη η μέθοδος · 8 λεπτά' : 'The whole method · 8 min'} title={language === 'el' ? 'Τα Τέσσερα Στάδια' : 'The Four Stages'} />
                        {[6, 9].map(n => (
                          <BridgeLink
                            key={n}
                            to={`/chapters/${n}`}
                            eyebrow={`${language === 'el' ? 'Κεφάλαιο' : 'Chapter'} ${n}`}
                            title={CHAPTER_TITLES[language === 'el' ? 'el' : 'en'][n]}
                          />
                        ))}
                        <BridgeLink to="/cards" eyebrow={language === 'el' ? 'Πρακτική' : 'Practice'} title={language === 'el' ? 'Κάρτες' : 'Cards'} />
                      </nav>
                    )}
                  </div>
                )}
             </motion.div>
           </AnimatePresence>
        </div>

        {quickWeek && (
          <section role="status" aria-labelledby="quick-week-title" className="mt-6 rounded-2xl border border-[var(--tint-sage-line)] bg-[var(--tint-sage-bg)] p-5" data-testid="quick-week">
            <h3 id="quick-week-title" className="text-[16px] font-medium text-[var(--tint-sage-ink)]">
              {language === 'el' ? `Η Εβδομάδα ${weekNum} έγινε.` : `Week ${weekNum} is done.`}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/85">
              {language === 'el'
                ? 'Την πέρασες γρήγορα, και αυτό είναι εντάξει. Η μέθοδος γίνεται δική σου όταν την εξασκείς λίγο λίγο, μέρα με τη μέρα. Μπορείς να μείνεις λίγο ακόμα με αυτή την εβδομάδα, ή να συνεχίσεις.'
                : 'You went through it quickly, and that is fine. The method becomes yours when you practise it little by little, day by day. You can stay a little longer with this week, or go on.'}
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              <button type="button" onClick={() => setQuickWeek(false)} className="btn-soft w-full !whitespace-normal">
                {language === 'el' ? 'Μένω λίγο ακόμα εδώ' : 'I’ll stay here a little longer'}
              </button>
              <button type="button" onClick={() => navigate(`/program/week/${weekNum + 1}`)} className="btn-main w-full !whitespace-normal">
                {language === 'el' ? `Συνέχισε στην Εβδομάδα ${weekNum + 1}` : `Go on to Week ${weekNum + 1}`}
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center z-10 rounded-2xl pb-0">
          <button
            onClick={goPrevStep}
            aria-label={language === 'el' ? 'Πίσω' : 'Back'}
            disabled={activeStep === 0}
            className="btn-soft !px-4 disabled:!opacity-0"
          >
            <ChevronLeft size={18} />
            <span className="hidden sm:inline">{language === 'el' ? 'Πίσω' : 'Back'}</span>
          </button>
          
          {activeStep === daySteps.length - 1 ? (
            <button 
              onClick={handleComplete}
              disabled={isCompleted}
              className={`group flex items-center gap-2 px-6 h-12 rounded-xl font-bold transition-all duration-300 ${
                isCompleted 
                  ? 'bg-white/10 text-ink/70 cursor-default opacity-80 border border-white/5' 
                  : 'bg-teal-500 hover:bg-teal-400 text-black shadow-[0_4px_15px_rgba(95,143,214,0.3)] active:scale-95'
              }`}
            >
              <span>{isCompleted ? (language === 'en' ? 'Completed' : 'Ολοκληρώθηκε') : (language === 'en' ? 'Complete Day' : 'Ολοκλήρωση')}</span>
              <Check size={18} strokeWidth={3} className={isCompleted ? 'text-ink/70' : 'text-black'} />
            </button>
          ) : (
            <button
              onClick={goNextStep}
              className="btn-main"
            >
              {language === 'el' ? 'Συνέχεια' : 'Next'}
              <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
