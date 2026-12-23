import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useLanguage } from '../../hooks/useLanguage';
import { useKeepAwake } from '../../lib/keepAwake';
import { getAudio } from '../../lib/chapterAudio';
import { setVoicePreferred, voicePreferred } from '../../lib/animVoice';
import { filmAllowed, filmScene, filmStillUrl, filmUrl, sceneProgress, shapeFor, type Film, type FilmShape } from '../../lib/film';

// A chapter animation as a film, in the same window and with the same words
// and controls as the drawn one, which stands in whenever the film cannot or
// should not play (lib/film.ts).

type Lang = 'el' | 'en';
type Props = {
  film: Film;
  label: Record<Lang, string>;
  scenes: Record<Lang, { title: string; caption: string }[]>;
  /** The drawn animation. */
  children: ReactNode;
};

export default function ChapterFilm(props: Props) {
  const { reduceMotion } = useAccessibility();
  const { language } = useLanguage();
  const lang: Lang = language === 'en' ? 'en' : 'el';
  const [allowed, setAllowed] = useState(() => filmAllowed(reduceMotion));
  const [failed, setFailed] = useState(false);
  const begun = useRef(false);
  useEffect(() => {
    // Once it has begun, a dropped connection does not take the picture away.
    const read = () => { if (!begun.current || reduceMotion) setAllowed(filmAllowed(reduceMotion)); };
    read();
    window.addEventListener('online', read);
    window.addEventListener('offline', read);
    return () => { window.removeEventListener('online', read); window.removeEventListener('offline', read); };
  }, [reduceMotion]);
  if (!allowed || failed) return <>{props.children}</>;
  return <Player key={lang} {...props} lang={lang} onBegin={() => { begun.current = true; }} onFail={() => setFailed(true)} />;
}

function Player({ film, label, scenes, lang, onBegin, onFail }: Props & { lang: Lang; onBegin: () => void; onFail: () => void }) {
  const el = lang === 'el';
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [box, setBox] = useState<{ h: number; shape: FilmShape } | null>(null);
  const [near, setNear] = useState(false);
  const [still, setStill] = useState(false);
  const [started, setStarted] = useState(false);
  const [rolling, setRolling] = useState(false); // the film's own first picture is there: the still one goes
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [scene, setScene] = useState(0);
  const [voiceOn, setVoiceOn] = useState(voicePreferred);
  useKeepAwake(playing);

  // The window decides the shape; once begun, the film keeps it.
  const startedRef = useRef(false);
  useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const read = () => setBox(b => ({ h: node.clientHeight, shape: startedRef.current && b ? b.shape : shapeFor(node.clientWidth, node.clientHeight) }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  // The still picture is asked for when the window comes near; out of sight, a silent film rests.
  const resume = useRef(false);
  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setNear(true);
      const v = videoRef.current;
      if (!v || !startedRef.current) return;
      if (!e.isIntersecting && v.muted && !v.paused) { resume.current = true; v.pause(); }
      else if (e.isIntersecting && resume.current) { resume.current = false; void v.play().catch(() => {}); }
    });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  // No picture in eight seconds: the drawn animation.
  useEffect(() => {
    if (!near || still) return;
    const t = window.setTimeout(onFail, 8000);
    return () => window.clearTimeout(t);
  }, [near, still, onFail]);

  // The chapter's reader starting to read stops a film that speaks.
  useEffect(() => {
    const reader = getAudio();
    const onPlay = () => { const v = videoRef.current; if (v && !v.muted) v.pause(); };
    reader.addEventListener('play', onPlay);
    return () => reader.removeEventListener('play', onPlay);
  }, []);

  // The scene and its line follow the film.
  const show = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const i = filmScene(film, lang, v.currentTime);
    setScene(i);
    barRefs.current.forEach((b, k) => { if (b) b.style.transform = `scaleX(${k < i ? 1 : k > i ? 0 : sceneProgress(film, lang, v.currentTime, i)})`; });
  }, [film, lang]);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const step = () => { show(); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, show]);

  const play = (at?: number) => {
    const v = videoRef.current;
    if (!v || !box) return;
    if (!startedRef.current) {
      startedRef.current = true;
      setStarted(true);
      onBegin();
      v.src = filmUrl(film, lang, box.shape);
    }
    v.muted = !voiceOn;
    if (at != null) v.currentTime = at;
    else if (v.ended) v.currentTime = 0;
    if (voiceOn) window.dispatchEvent(new Event('voice-elsewhere')); // the chapter's reader stops, if it was reading
    setWaiting(true);
    // A refusal to play is not a failure of the film: the button is there again.
    void v.play().catch(() => { setWaiting(false); setPlaying(false); });
  };
  const toggle = () => { const v = videoRef.current; if (v && !v.paused) v.pause(); else play(); };
  const goTo = (i: number) => {
    const next = Math.max(0, Math.min(scenes[lang].length - 1, i));
    const v = videoRef.current;
    if (!startedRef.current || (v && !v.paused)) { play(film.scenes[lang][next] + 0.01); setScene(next); return; }
    if (v) { v.currentTime = film.scenes[lang][next] + 0.01; setScene(next); }
  };
  const toggleVoice = () => {
    const on = !voiceOn;
    setVoiceOn(on);
    setVoicePreferred(on);
    const v = videoRef.current;
    if (v) v.muted = !on;
    if (on && playing) window.dispatchEvent(new Event('voice-elsewhere'));
  };

  const h = box?.h ?? 0;
  const panel = Math.min(230, Math.max(200, h * 0.31));
  const wide = box?.shape === 'wide';
  // Upright, the film fills the window. Wide, it ends a little above the bottom, so the feet stay over the words.
  const picture = wide ? { height: h - panel * 0.5, maskImage: 'linear-gradient(to bottom, black 78%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 78%, transparent)' } : { height: '100%' };
  const text = scenes[lang][scene];
  const last = scenes[lang].length - 1;
  const mb = box ? film.mb[box.shape] : 0;
  const round = 'shrink-0 w-11 h-11 rounded-full flex items-center justify-center';

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden bg-[var(--color-stage)] select-none" role="group" aria-label={label[lang]} data-film={film.id}>
      {near && box && (
        <img
          src={filmStillUrl(film, lang, box.shape)} alt="" aria-hidden="true" draggable={false}
          onLoad={() => setStill(true)} onError={onFail}
          className={`absolute inset-x-0 top-0 w-full object-cover transition-opacity duration-700 ${still && !rolling ? 'opacity-100' : 'opacity-0'}`} style={picture}
        />
      )}
      <video
        ref={videoRef} playsInline muted preload="none" disablePictureInPicture disableRemotePlayback aria-hidden="true" tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPlaying={() => { setWaiting(false); setRolling(true); }}
        onWaiting={() => setWaiting(true)}
        onPause={() => { setPlaying(false); setWaiting(false); show(); }}
        onSeeked={show}
        onError={() => { if (startedRef.current) onFail(); }}
        className={`absolute inset-x-0 top-0 w-full object-cover ${started ? '' : 'invisible'}`} style={picture}
      />

      {/* A tap on the picture plays or pauses it. */}
      <button type="button" onClick={toggle} className="absolute inset-x-0 top-0 cursor-pointer" style={{ height: Math.max(0, h - panel) }} tabIndex={-1}
        aria-label={playing ? (el ? 'Παύση' : 'Pause') : (el ? 'Αναπαραγωγή' : 'Play')} />

      <button
        type="button" onClick={toggleVoice} aria-pressed={voiceOn}
        className={`absolute top-3 right-3 flex items-center gap-2 min-h-[44px] px-3.5 rounded-full backdrop-blur-md text-[13px] transition-colors bg-[color-mix(in_srgb,var(--color-stage)_55%,transparent)] border ${voiceOn ? 'border-[color-mix(in_srgb,var(--color-sign-gold)_50%,transparent)] text-sign-gold' : 'border-[color-mix(in_srgb,var(--color-ink)_16%,transparent)] text-ink/80 hover:text-ink'}`}
      >
        {voiceOn ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
        <span>{el ? 'Με φωνή' : 'With voice'}</span>
      </button>

      {!started && still && (
        <button
          type="button" onClick={() => play()}
          className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap flex items-center gap-2.5 min-h-[48px] pl-4 pr-5 rounded-full bg-[color-mix(in_srgb,var(--color-stage)_62%,transparent)] backdrop-blur-md border border-[color-mix(in_srgb,var(--color-sign-gold)_45%,transparent)] text-ink text-[15px] shadow-[0_12px_30px_-12px_rgb(0_0_0/0.8)] hover:brightness-110 transition-[filter]"
          style={{ top: Math.max(68, h * 0.13) }}
        >
          <Play size={17} className="text-sign-gold fill-current" aria-hidden="true" />
          <span>{el ? 'Ξεκίνα' : 'Begin'}</span>
          <span className="text-ink/70 text-[13px]">{el ? `· 1 λεπτό · ${mb} MB` : `· 1 minute · ${mb} MB`}</span>
        </button>
      )}
      {waiting && playing && (
        <p role="status" className="absolute left-1/2 -translate-x-1/2 text-[13px] text-ink/85 bg-[color-mix(in_srgb,var(--color-stage)_60%,transparent)] rounded-full px-3.5 py-1.5" style={{ top: Math.max(68, h * 0.13) }}>
          {el ? 'Φορτώνει…' : 'Loading…'}
        </p>
      )}

      {/* Below, on the earth: the scene's name and words, and the controls */}
      <div className="absolute inset-x-0 bottom-0 px-5 desk:px-8 pb-3 pt-8 flex flex-col items-center" style={{ height: panel, background: 'linear-gradient(to top, color-mix(in srgb, var(--color-stage) 90%, transparent) 55%, transparent)' }}>
        <div className="w-full max-w-[560px] flex-1 min-h-0 flex flex-col" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={scene} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-[21px] desk:text-[24px] leading-tight text-ink">{text.title}</h3>
                <span className="text-[12px] text-ink/70 tabular-nums">{scene + 1} / {last + 1}</span>
              </div>
              <p className="mt-1.5 text-[14px] desk:text-[15px] leading-relaxed text-ink/85">{text.caption}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="w-full max-w-[560px] flex items-center gap-2">
          <button type="button" onClick={() => goTo(scene - 1)} disabled={scene === 0} className={`${round} text-ink/80 hover:text-ink disabled:opacity-30 transition-colors`} aria-label={el ? 'Προηγούμενη σκηνή' : 'Previous scene'}>
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <div className="flex-1 flex items-center gap-1.5">
            {scenes[lang].map((s, i) => (
              <button key={i} type="button" onClick={() => goTo(i)} className="flex-1 h-11 flex items-center" aria-label={`${el ? 'Σκηνή' : 'Scene'} ${i + 1}: ${s.title}`} aria-current={i === scene ? 'step' : undefined}>
                <span className="relative block w-full h-[3px] rounded-full overflow-hidden bg-[color-mix(in_srgb,var(--color-ink)_24%,transparent)]">
                  <span ref={n => { barRefs.current[i] = n; }} className="absolute inset-0 origin-left rounded-full bg-[var(--color-sign-gold)]" style={{ transform: 'scaleX(0)' }} />
                </span>
              </button>
            ))}
          </div>
          <button type="button" onClick={toggle} aria-label={playing ? (el ? 'Παύση' : 'Pause') : (el ? 'Αναπαραγωγή' : 'Play')}
            className={`${round} border border-[color-mix(in_srgb,var(--color-sign-gold)_45%,transparent)] bg-[color-mix(in_srgb,var(--color-sign-gold)_12%,transparent)] text-sign-gold hover:brightness-110 transition-[filter] ${started ? '' : 'invisible'}`}>
            {playing ? <Pause size={18} className="fill-current" aria-hidden="true" /> : <Play size={18} className="ml-0.5 fill-current" aria-hidden="true" />}
          </button>
          <button type="button" onClick={() => goTo(scene + 1)} disabled={scene === last} className={`${round} text-ink/80 hover:text-ink disabled:opacity-30 transition-colors`} aria-label={el ? 'Επόμενη σκηνή' : 'Next scene'}>
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
