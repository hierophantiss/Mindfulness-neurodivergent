import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { cn } from '../lib/utils';
import { keepRhythm } from '../lib/keepRhythm';
import { useLanguage } from '../hooks/useLanguage';
import { useActivityTracker } from '../contexts/ActivityTrackerContext';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useAccessibility } from '../hooks/useAccessibility';
import { prepareSound, ringBell } from '../lib/sound';
import { useKeepAwake } from '../lib/keepAwake';
import { setVoicePreferred, voicePreferred } from '../lib/animVoice';
import { usePracticeVoice, voiceStepAt } from '../lib/practiceVoice';
import { EvidenceLine } from '../components/EvidenceLine';
import { ConceptText } from '../components/ConceptInfoOverlay';
import AfterPractice from '../components/AfterPractice';
import { stepAfter } from '../lib/firstSteps';
import { DriftNote } from '../components/DriftNote';
import { STOP_LINE } from '../data/safetyNotes';
import { MICRODOSES_EXERCISES, type MicrodoseExercise } from '../data/microdoses';
import { GUIDED_EXERCISES as EXERCISES, type GuidedExercise } from '../data/guidedExercises';
import { SHORT_BREATHS } from '../data/shortBreath';
import type { Bilingual } from '../data/types-breath';
import NotFound from './NotFound';

// What this page shows: a guided exercise, or a microdose shown as one (no
// description of its own; how long it takes, in words).
type ShownExercise = Omit<GuidedExercise, 'desc'> & { desc?: Bilingual; dur?: Bilingual };

// A quiet practice: the steps, a timer and a soft bell at the end. The app
// plays no sound during it, and the page says so, so nobody waits for audio.
// The whole practices (lib/practiceVoice.ts) can also be guided by a voice, off
// until the person turns it on; then the recording is the clock, not the timer.

const AXIS_THEME: Record<string, { ring: string; text: string; soft: string; button: string }> = {
  body: { ring: '#7a9e7e', text: 'text-[var(--axis-body-ink)]', soft: 'bg-[var(--color-axis-body)]/15', button: 'bg-[var(--color-axis-body)]' },
  breath: { ring: '#7fa9e4', text: 'text-[var(--axis-breath-ink)]', soft: 'bg-[var(--color-axis-breath)]/15', button: 'bg-[var(--color-axis-breath)]' },
  attention: { ring: '#c8922a', text: 'text-[var(--axis-attention-ink)]', soft: 'bg-[var(--color-axis-focus)]/15', button: 'bg-[var(--color-axis-focus)]' },
  space: { ring: '#b5a7d0', text: 'text-[var(--axis-space-ink)]', soft: 'bg-[var(--color-axis-space)]/15', button: 'bg-[var(--color-axis-space)]' },
};

/** Practices whose object is a sound around you: say plainly where the sound comes from. */
const LISTENING = new Set(['one-sound', 'sound-focus', 'silence-background']);

const toSteps = (text: string) => text.split(/(?<=[.!;·])\s+/).map(t => t.trim()).filter(Boolean);

function microdoseAsExercise(m: MicrodoseExercise): ShownExercise {
  return {
    axis: m.axis,
    evidence: m.evidence,
    title: m.title,
    desc: undefined,
    dur: m.dur,
    duration: Math.max(m.maxSeconds, 10),
    instructions: { el: toSteps(m.desc.el), en: toSteps(m.desc.en) },
  };
}

/** The step at `t` seconds, when each step has its own length. */
export const stepAtTime = (times: number[], t: number) => {
  let end = 0;
  for (let i = 0; i < times.length; i++) { end += times[i]; if (t < end) return i; }
  return times.length - 1;
};

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const durationLabel = (s: number, el: boolean) =>
  s < 60 ? (el ? `${s} δευτ.` : `${s} sec`) : (el ? `${Math.round(s / 60)} λεπτ${Math.round(s / 60) === 1 ? 'ό' : 'ά'}` : `${Math.round(s / 60)} min`);

const RENAMED: Record<string, string> = { 'metta-expansion': 'chest-space' };

/** The places a practice's address names (see practiceCatalog's AXIS_SEGMENT). */
const CATEGORIES = new Set(['body', 'breath', 'focus', 'space']);

/** A microdose card links here by its own path (or its id, if there is no guided version of it).
 *  The rhythmic doses open their breathing guide instead (data/shortBreath.ts). */
const microdoseFor = (id: string) =>
  MICRODOSES_EXERCISES.find(m => m.link.split('/').pop() === id) ??
  (!EXERCISES[id] && !SHORT_BREATHS[id] ? MICRODOSES_EXERCISES.find(m => m.id === id) : undefined);

/** An address that names no exercise (/practice/breath/xxx, /practice/foo/bar) is an unknown page. */
export default function GenericExercise() {
  const { category, id: rawId } = useParams();
  const id = rawId ? RENAMED[rawId] ?? rawId : rawId;
  const known = !!id && (category === undefined || CATEGORIES.has(category)) && (!!EXERCISES[id] || !!microdoseFor(id));
  return known ? <Exercise /> : <NotFound />;
}

function Exercise() {
  // A page that was renamed still opens from an old link inside the app
  // (on the site, public/_redirects sends the old address on).
  const { id: rawId } = useParams();
  const id = rawId ? RENAMED[rawId] ?? rawId : rawId;
  const navigate = useNavigate();
  const { language } = useLanguage();
  const el = language !== 'en';
  const lang = el ? 'el' : 'en';
  const { logs, logActivity } = useActivityTracker();
  const { bell } = useAccessibility();

  // A microdose card links here by its own path; if there is no guided
  // version of it, the microdose itself becomes the exercise.
  // (It is logged under the microdose's own id, as the check-in counts it.)
  const microdose = id ? microdoseFor(id) : undefined;

  // (The wrapper above shows this only for an id that names one of the two.)
  const exercise: ShownExercise = id && EXERCISES[id] ? EXERCISES[id] : microdoseAsExercise(microdose as MicrodoseExercise);

  const theme = AXIS_THEME[exercise.axis] || AXIS_THEME.breath;
  const steps: string[] = exercise.instructions?.[lang] || [];

  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const sessionIdRef = useRef<number>(0);
  const [voiceOn, setVoiceOn] = useState(voicePreferred);
  const [voiceTrouble, setVoiceTrouble] = useState(false);
  const voice = usePracticeVoice(id, lang, {
    onTime: (t) => setElapsed(Math.floor(t)),
    onEnd: () => { setRunning(false); setElapsed(total); },
    onStop: () => setRunning(false),
    // The voice does not load: the practice waits for "Continue", in silence.
    onTrouble: () => { setRunning(false); setVoiceOn(false); setVoiceTrouble(true); },
  });
  const guided = voiceOn && !!voice.timing;
  const total: number = guided ? Math.ceil(voice.timing!.duration) : exercise.duration;
  const done = elapsed >= total;
  // Someone on their first four steps: what comes next.
  const after = done ? stepAfter(logs, exercise.axis) : null;
  // The screen stays on while the timer runs, not when paused or done (lib/keepAwake).
  useKeepAwake(running);

  useEffect(() => {
    setRunning(false);
    setElapsed(0);
    sessionIdRef.current = 0;
    setVoiceTrouble(false);
  }, [id, lang]);

  useEffect(() => {
    if (!running || guided) return;
    const t = window.setInterval(() => {
      setElapsed(prev => {
        if (prev >= total - 1) {
          setRunning(false);
          return total;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, total, guided]);

  // At the end: the soft bell, and the practice goes into the record once.
  useEffect(() => {
    if (!done || total <= 0 || sessionIdRef.current === 0) return;
    sessionIdRef.current = 0;
    logActivity({ category: 'microdose', itemId: microdose?.id || id || 'generic', durationSeconds: total, completed: true, axis: exercise.axis });
    ringBell();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const start = () => {
    // Wake the sound inside the tap, so the bell can ring at the end (iPhone).
    prepareSound();
    if (done) setElapsed(0);
    if (sessionIdRef.current === 0) sessionIdRef.current = Date.now();
    if (guided) voice.play(done ? 0 : elapsed);
    setRunning(true);
  };
  const toggle = () => {
    if (!running) { start(); return; }
    if (guided) voice.pause();
    setRunning(false);
  };
  // The two ways have different lengths, so the choice is made before starting.
  const chooseVoice = () => {
    setVoicePreferred(!voiceOn);
    setVoiceOn(!voiceOn);
    setVoiceTrouble(false);
    setElapsed(0);
    sessionIdRef.current = 0;
  };
  const restart = () => {
    setRunning(false);
    setElapsed(0);
    sessionIdRef.current = 0;
  };

  useKeyboardShortcuts({ ' ': toggle });

  // Which step the time is on: the voice's, or by each step's own time, or shared evenly.
  const stepIndex = !steps.length ? 0 : guided
    ? Math.min(steps.length - 1, voiceStepAt(voice.timing!, elapsed).scene)
    : exercise.times ? stepAtTime(exercise.times, elapsed)
    : Math.min(steps.length - 1, Math.floor((elapsed / Math.max(1, total)) * steps.length));
  const current = done ? (el ? 'Τέλος. Πάρε μια στιγμή πριν συνεχίσεις.' : 'Done. Take a moment before you go on.') : steps[stepIndex];

  const R = 84;
  const C = 2 * Math.PI * R;
  const progress = Math.min(1, elapsed / Math.max(1, total));

  // What the end sounds like, as it will be: the bell can be off (Settings → Senses).
  const endNote = bell
    ? (el ? 'Στο τέλος χτυπά ένα απαλό καμπανάκι.' : 'A soft bell rings at the end.')
    : (el ? 'Στο τέλος δεν χτυπά καμπανάκι (το έκλεισες στις Ρυθμίσεις).' : 'No bell rings at the end (you turned it off in Settings).');
  const note = LISTENING.has(microdose?.id || id || '')
    ? `${el ? 'Η εφαρμογή δεν παίζει ήχο: ο ήχος είναι γύρω σου.' : 'The app plays no sound: the sound is around you.'} ${endNote}`
    : guided
      ? `${el ? 'Μια φωνή σε οδηγεί, με ησυχία ανάμεσα.' : 'A voice guides you, with quiet in between.'} ${endNote}`
      : `${el ? 'Σιωπηλή άσκηση.' : 'A silent practice.'} ${endNote}`;

  return (
    <div className="flex flex-col flex-1 w-full">
      {/* Top */}
      <div className="flex items-center mb-4 shrink-0">
        <button
          onClick={() => (window.history.length > 2 ? navigate(-1) : navigate('/practice'))}
          aria-label={el ? 'Πίσω' : 'Back'}
          className="w-11 h-11 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-ink/70 hover:text-ink hover:bg-white/[0.08] transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
      </div>

      <div className="flex flex-col items-center w-full max-w-md mx-auto text-center">
        <h1 className="font-display text-[26px] short:text-[22px] text-ink/95 leading-tight px-2">{keepRhythm(exercise.title[lang])}</h1>
        <p className="mt-1.5 text-[14px] text-ink/70">
          {exercise.dur ? exercise.dur[lang] : durationLabel(total, el)}
          {exercise.desc && <> · {exercise.desc[lang]}</>}
        </p>
        <p className="mt-3 text-[12.5px] leading-snug text-ink/70 max-w-xs">{note}</p>

        {/* Space practices: the book's way back if opening feels like drifting away
            (Chapter 4), read before starting, above the timer. */}
        {exercise.axis === 'space' && <DriftNote lang={lang} className="w-full mt-4 short:mt-3 short:py-2.5 short:[&_p]:text-[13px] short:[&_p]:leading-snug" />}

        {/* Timer */}
        <button
          onClick={toggle}
          className={cn(
            "relative mt-5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/25",
            // With the Space note above it, the timer gives up some room so «Ξεκίνα» stays in view.
            exercise.axis === 'space'
              ? "w-[clamp(120px,calc(100dvh-600px),200px)] h-[clamp(120px,calc(100dvh-600px),200px)] short:w-[92px] short:h-[92px] short:mt-3 short:[&_.tabular-nums]:text-[24px]"
              : "w-[clamp(140px,calc(100dvh-520px),200px)] h-[clamp(140px,calc(100dvh-520px),200px)]"
          )}
        >
          <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
            <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
            <circle
              cx="100" cy="100" r={R} fill="none" stroke={theme.ring} strokeWidth="6" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - progress)}
              style={{ transition: 'stroke-dashoffset 1s linear', opacity: 0.85 }}
            />
          </svg>
          {/* What the button does, for screen readers (the time and state below are read after it) */}
          <span className="sr-only">{running ? (el ? 'Παύση' : 'Pause') : (el ? 'Ξεκίνα' : 'Start')}</span>
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[34px] font-light tabular-nums text-ink/90">{formatTime(Math.max(0, total - elapsed))}</span>
            <span className="mt-1 text-[13px] text-ink/65">
              {done ? (el ? 'Τέλος' : 'Done') : running ? (el ? 'σε εξέλιξη' : 'in progress') : elapsed > 0 ? (el ? 'σε παύση' : 'paused') : (el ? 'έτοιμο' : 'ready')}
            </span>
          </span>
        </button>

        <div className="mt-5 short:mt-3 flex items-center gap-3">
          <button
            onClick={toggle}
            className={cn(
              'min-h-[48px] px-7 rounded-full flex items-center gap-2 text-[15px] font-medium transition-colors active:scale-[0.97]',
              running || after ? 'bg-white/[0.06] border border-white/10 text-ink/85' : cn(theme.button, 'text-[#0f1117]')
            )}
          >
            {running ? <Pause size={18} className="fill-current" /> : <Play size={18} className="fill-current" />}
            {running
              ? (el ? 'Παύση' : 'Pause')
              : done ? (el ? 'Ξανά' : 'Again')
              : elapsed > 0 ? (el ? 'Συνέχισε' : 'Continue')
              : (el ? `Ξεκίνα · ${durationLabel(total, el)}` : `Start · ${durationLabel(total, el)}`)}
          </button>
          {elapsed > 0 && !running && !done && (
            <button
              onClick={restart}
              aria-label={el ? 'Από την αρχή' : 'From the start'}
              className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-ink/70 hover:text-ink"
            >
              <RotateCcw size={18} />
            </button>
          )}
        </div>

        {/* The voice, for the practices that have one; chosen before starting. */}
        {voice.timing && (elapsed === 0 || done) && !running && (
          <button
            type="button"
            onClick={chooseVoice}
            aria-pressed={voiceOn}
            className={cn('mt-3 min-h-[44px] px-4 rounded-full border flex items-center gap-2 text-[14px] transition-colors', voiceOn ? 'border-white/25 bg-white/[0.08] text-ink' : 'border-white/10 text-ink/75 hover:text-ink')}
          >
            {voiceOn ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
            {el ? 'Με φωνή' : 'With voice'}
          </button>
        )}
        {voiceTrouble && (
          <p role="status" className="mt-3 text-[13px] text-ink/70">
            {el ? 'Η φωνή δεν φορτώνει τώρα. Μπορείς να συνεχίσεις με τα βήματα, σιωπηλά.' : 'The voice is not loading right now. You can go on with the steps, in silence.'}
          </p>
        )}

        {/* When to stop, right under the button (Space has the drift note above instead). */}
        {exercise.axis !== 'space' && !done && (
          <p className="mt-4 text-[13px] leading-snug text-ink/70 max-w-xs" data-testid="stop-line">{STOP_LINE[lang]}</p>
        )}

        {/* The step to do now */}
        {current && (
          <p aria-live="polite" className="mt-6 px-3 text-[18px] leading-relaxed text-ink/85 min-h-[3.5em]"><ConceptText text={current} /></p>
        )}

        {!running && !done && <EvidenceLine evidence={exercise.evidence} language={language} />}

        {done && <AfterPractice axis={exercise.axis} language={language} after={after} className="w-full mt-4" />}

        {/* All the steps */}
        {steps.length > 1 && (
          <ol className="card-relief w-full mt-6 mb-6 text-left flex flex-col gap-3 rounded-[1.5rem] p-5">
            {steps.map((step, i) => {
              const now = (running || elapsed > 0) && !done && i === stepIndex;
              return (
                <li key={i} className={cn('flex gap-3 transition-opacity', (running || elapsed > 0) && !done && !now ? 'opacity-45' : 'opacity-100')}>
                  <span className={cn('shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-medium mt-0.5', theme.soft, theme.text)}>
                    {i + 1}
                  </span>
                  <span className="text-[15px] leading-relaxed text-ink/80"><ConceptText text={step} /></span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
