import React, { useState, useEffect, useRef } from "react";
import { tick } from '../lib/sound';
import { useKeepAwake } from '../lib/keepAwake';
import { ArrowLeft, Play, Pause, Settings2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../hooks/useLanguage";
import { useActivityTracker } from "../contexts/ActivityTrackerContext";
import SwayingHero from "../components/SwayingHero";
import { useBinauralAudio } from "../hooks/useBinauralAudio";
import { PlayPauseOverlay } from "../components/PlayPauseOverlay";
import { ConceptInfoIcon } from '../components/ConceptInfoOverlay';
import AfterPractice from '../components/AfterPractice';
import { stepAfter } from '../lib/firstSteps';

export default function PracticeSwaying() {
  const navigate = useNavigate();
  const { language: lang } = useLanguage();
  const { logs, logActivity } = useActivityTracker();

  const [isPlaying, setIsPlaying] = useState(false);
  const [tempo, setTempo] = useState(1000); // 600 to 2000 ms
  const [tickCount, setTickCount] = useState(0); // 0 to 19
  const [showSettings, setShowSettings] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  // The screen stays on while the swaying runs (lib/keepAwake).
  useKeepAwake(isPlaying);
  
  // 'silent': no sound at all, not even the beat's tick; 'none': only the tick.
  const [ambientLayer, setAmbientLayer] = useState<'silent'|'none'|'ocean'|'wind'|'binaural'>('none');
  const silentRef = useRef(false);
  silentRef.current = ambientLayer === 'silent';
  const { startAudio, stopAudio } = useBinauralAudio();


  // The metronome's tick comes from the app's one audio engine (lib/sound.ts).
  const playTick = tick;

  const expectedNextTickRef = useRef<number>(0);
  const tickTimerRef = useRef<number | NodeJS.Timeout | null>(null);

  // Background Ambient Audio Sync
  useEffect(() => {
    if (isPlaying && ambientLayer !== 'none' && ambientLayer !== 'silent') {
      const isBinaural = ambientLayer === 'binaural';
      startAudio({
        base: isBinaural ? 180 : 0,
        beat: isBinaural ? 6 : 0, // theta 6 Hz, as "Unwind" in the Sanctuary
        pulse: 0,
        ambientLayers: isBinaural ? ['ocean', 'wind'] : [ambientLayer as any],
        disableSynth: !isBinaural,
      });
    } else {
      stopAudio();
    }
  }, [isPlaying, ambientLayer, startAudio, stopAudio]);

  // Metronome loop logic
  useEffect(() => {
    if (!isPlaying) {
      if (tickTimerRef.current) {
        clearTimeout(tickTimerRef.current as NodeJS.Timeout);
      }
      return;
    }

    // Schedule next tick based on tempo to avoid drift
    const scheduleNextTick = () => {
      if (!silentRef.current) playTick();
      setTickCount((prev) => (prev + 1) % 20);

      const now = performance.now();
      
      // Calculate when the next tick *should* happen
      if (expectedNextTickRef.current === 0 || expectedNextTickRef.current < now) {
         expectedNextTickRef.current = now + tempo;
      } else {
         expectedNextTickRef.current += tempo;
      }
      
      const delay = Math.max(0, expectedNextTickRef.current - performance.now());
      tickTimerRef.current = setTimeout(scheduleNextTick, delay);
    };

    // start the loop
    expectedNextTickRef.current = performance.now() + tempo;
    scheduleNextTick();

    return () => {
      if (tickTimerRef.current) {
        clearTimeout(tickTimerRef.current as NodeJS.Timeout);
      }
    };
  }, [isPlaying, tempo]);

  // Elapsed seconds counter (only while playing)
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setElapsedSeconds((s) => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleTogglePlayback = () => {
    if (isPlaying) {
      // Pause - log activity if duration > 10 seconds
      if (elapsedSeconds > 10) {
        logActivity({
          category: 'swaying',
          itemId: 'practice-swaying',
          durationSeconds: elapsedSeconds,
          completed: true,
          axis: 'body'
        });
      }
    } else {
      setElapsedSeconds(0);
      setTickCount(0);
      expectedNextTickRef.current = 0;
    }
    setIsPlaying(!isPlaying);
  };

  // Log on leaving the page if it was still playing (once: the values are read
  // from refs, so the clean-up does not run again every second).
  const liveRef = useRef({ isPlaying, elapsedSeconds });
  liveRef.current = { isPlaying, elapsedSeconds };
  useEffect(() => {
    return () => {
      const { isPlaying: playing, elapsedSeconds: secs } = liveRef.current;
      if (playing && secs > 10) {
        logActivity({
          category: 'swaying',
          itemId: 'practice-swaying',
          durationSeconds: secs,
          completed: true,
          axis: 'body'
        });
      }
    };
  }, [logActivity]);

  // UI Instructions based on elapsed time (only shown when playing)
  let instruction = "";
  if (isPlaying) {
    if (elapsedSeconds < 8) {
      instruction = lang === "el" ? "Άσε το σώμα να βρει τον ρυθμό" : "Let the body find the rhythm";
    } else if (elapsedSeconds >= 30 && elapsedSeconds < 40) {
      instruction = lang === "el" ? "Νιώσε τον άξονα στο κέντρο" : "Feel the axis at your center";
    } else if (elapsedSeconds >= 60 && elapsedSeconds < 75) {
      instruction = lang === "el" ? "Ό,τι εμφανιστεί, εμφανίζεται — συνέχισε να κινείσαι" : "Whatever arises, let it be — keep moving";
    }
  }

  // Breathing label (changes every 5 ticks)
  // Tick 0-4 Center to Left (Inhale)
  // Tick 5-9 Left to Center (Exhale)
  // Tick 10-14 Center to Right (Inhale)
  // Tick 15-19 Right to Center (Exhale)
  const isExhaling = (tickCount >= 5 && tickCount < 10) || (tickCount >= 15 && tickCount < 20);
  const breathLabel = isExhaling 
    ? (lang === "el" ? "εκπνοή" : "exhale") 
    : (lang === "el" ? "εισπνοή" : "inhale");

  // A tap anywhere starts or pauses (a shortcut for the pointer; the keyboard
  // has the Start/Pause button). Taps in the controls do not count.
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div 
      className="w-full flex-1 flex flex-col pt-4 desk:pt-0 font-sans animate-fade-in relative cursor-pointer"
      style={{ color: "var(--color-text, #d4d4d8)" }}
      onClick={(e) => { if (!(e.target as Element).closest('[data-controls]')) handleTogglePlayback(); }}
    >
      <PlayPauseOverlay isPlaying={isPlaying} />

      {/* Top Bar */}
      <div className="w-full max-w-5xl mx-auto flex justify-between items-center mb-6 short:mb-2 z-10 relative">
        <button 
          onClick={(e) => { 
            e.stopPropagation(); 
            if (window.history.length > 2) {
              navigate(-1);
            } else {
              navigate('/practice'); 
            }
          }} 
          aria-label={lang === 'el' ? 'Πίσω' : 'Back'}
          className="w-10 h-10 rounded-full bg-white/5 border border-white/5 flex items-center justify-center hover:bg-white/10 transition-all cursor-pointer"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 flex justify-center items-center pointer-events-auto">
          <div className="text-[13px] font-medium text-ink/65 flex items-center justify-center">
            {/* The page's title (for screen readers and search engines), kept small as it was. */}
            <h1 className="text-[13px] font-medium">{lang === 'el' ? 'Λίκνισμα' : 'Swaying'}</h1>
            <ConceptInfoIcon conceptId="polyvagal" className="w-5 h-5 ml-2" />
          </div>
        </div>
        <div className="w-10"></div> {/* spacer for centering */}
      </div>

      {/* Main Area */}
      <div 
        className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center relative"
      >
        {/* The scene steps 12px into the page's margin on each side, like the other animation windows,
            and never grows taller than the screen leaves: the picture, the words and the button fit together. */}
        <div className="w-[calc(100%+24px)] max-w-[min(600px,calc(100dvh-400px))] relative pointer-events-none">
          <SwayingHero tickCount={isPlaying ? tickCount : 0} tempo={tempo} active={isPlaying} />
          
          {/* Subtle Breathing Label overlaying the hero. The live region is
              always there (one that appears with its words is often not read);
              the words come and go inside it. */}
          <div
            className="absolute top-6 w-full flex justify-center pointer-events-none"
            aria-live="polite"
            aria-atomic="true"
          >
            {isPlaying && (
               <span
                 className={`text-[13px] transition-opacity duration-1000 ${isExhaling ? 'text-teal-300' : 'text-amber-400/80'}`}
               >
                 {breathLabel}
               </span>
            )}
          </div>
        </div>

        {/* Dynamic Instruction */}
        <div className="min-h-16 mt-6 short:mt-3 flex items-center justify-center px-4">
          {!isPlaying && !showSettings && (
            <p className="text-ink/70 text-[14px] text-center leading-relaxed max-w-sm">
              {lang === 'el'
                ? 'Λικνίσου απαλά δεξιά–αριστερά, όρθια ή καθιστή, με κάθε χτύπο. Εισπνοή προς τη μία πλευρά, εκπνοή πίσω στο κέντρο.'
                : 'Sway gently left and right, standing or seated, with each beat. Inhale towards one side, exhale back to the centre.'}
            </p>
          )}
          {instruction && (
            <p className="text-ink/70 font-light text-lg text-center animate-in fade-in zoom-in duration-1000">
              {instruction}
            </p>
          )}
        </div>
      </div>

      {/* Controls Container (Absolute Positioned Settings) */}
      <div data-controls className="w-full max-w-md mx-auto flex flex-col items-center gap-4 short:gap-2 pt-4 short:pt-2 relative z-30">
        
        {/* Settings Panel */}
        <div 
          className={`flex flex-col items-center w-full bg-black/20 backdrop-blur-md rounded-2xl border border-white/5 p-5 transition-all duration-300 overflow-hidden ${showSettings ? "h-[268px] opacity-100 translate-y-0" : "h-0 opacity-0 translate-y-4 pointer-events-none p-0 border-transparent shadow-none"}`}
        >
          {/* Sounds Grid */}
          <label className="text-[13px] text-ink/65 mb-3 w-full text-center">
             {lang === "el" ? "Ήχος" : "Sound"}
          </label>
          <div className="grid grid-cols-3 gap-2 mb-6 w-full max-w-sm">
             {(['silent', 'none', 'ocean', 'wind', 'binaural'] as const).map(layer => (
                <button
                  key={layer}
                  onClick={() => setAmbientLayer(layer)}
                  aria-pressed={ambientLayer === layer}
                  className={`min-h-[44px] px-1 rounded-xl text-xs font-medium border transition-colors ${ambientLayer === layer ? 'bg-teal-600 border-teal-500 text-ink' : 'bg-white/5 border-transparent text-ink/70 hover:bg-white/10'}`}
                >
                  {layer === 'silent' && (lang === 'el' ? 'Χωρίς ήχο' : 'No sound')}
                  {layer === 'none' && (lang === 'el' ? 'Μόνο ο χτύπος' : 'Only the beat')}
                  {layer === 'ocean' && (lang === 'el' ? 'Ωκεανός' : 'Ocean')}
                  {layer === 'wind' && (lang === 'el' ? 'Αέρας' : 'Wind')}
                  {layer === 'binaural' && 'Binaural 🎧'}
                </button>
             ))}
          </div>

          <label htmlFor="sway-tempo" className="text-[13px] text-ink/65 mb-3 w-full text-center mt-2">
             {lang === "el" ? "Ρυθμός του χτύπου" : "Beat tempo"}
          </label>
          <input
            id="sway-tempo"
            type="range"
            min="600"
            max="2000"
            step="100"
            value={tempo}
            onChange={(e) => setTempo(Number(e.target.value))}
            aria-valuetext={lang === 'el' ? `${(tempo / 1000).toLocaleString('el-GR')} δευτερόλεπτα ανά χτύπο` : `${tempo / 1000} seconds per beat`}
            className="w-full max-w-xs accent-teal-500"
          />
          <div className="flex justify-between w-full max-w-xs mt-1 px-1">
             <span className="text-[12px] text-ink/70">{lang === 'el' ? 'Γρήγορα (0,6 δ.)' : 'Fast (0.6 s)'}</span>
             <span className="text-[12px] text-ink/70">{lang === 'el' ? 'Αργά (2 δ.)' : 'Slow (2 s)'}</span>
          </div>
        </div>

        {/* Main Controls Row: the same gold "Start" as every other practice */}
        <div className="flex items-center gap-3 w-full max-w-xs">
          <button
             onClick={() => setShowSettings(!showSettings)}
             aria-label={lang === 'el' ? 'Ήχος και ρυθμός' : 'Sound and tempo'}
             aria-expanded={showSettings}
             className="w-12 h-12 shrink-0 flex items-center justify-center rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
             <Settings2 size={18} className="text-ink/70" />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); handleTogglePlayback(); }}
            className={isPlaying ? "btn-soft flex-1" : "btn-main flex-1"}
          >
            {isPlaying ? (
              <><Pause size={14} className="fill-current opacity-70" />{lang === 'el' ? 'Παύση' : 'Pause'}</>
            ) : (
              <><Play size={14} className="fill-current ml-0.5" />{lang === 'el' ? 'Ξεκίνα' : 'Start'}</>
            )}
          </button>
        </div>

        {/* Paused after a while (as when it is recorded): «Πώς είσαι τώρα;» */}
        {!isPlaying && elapsedSeconds > 10 && (
          <AfterPractice axis="body" language={lang} after={stepAfter(logs, 'body')} className="w-full mt-4 mb-6" />
        )}
      </div>
    </div>
  );
}
