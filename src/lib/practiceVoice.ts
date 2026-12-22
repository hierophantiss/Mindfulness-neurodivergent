import { useEffect, useRef, useState } from 'react';
import { type AnimTiming, animAudioUrl, loadAnimTiming, type VoiceLang } from './animVoice';
import { getAudio } from './chapterAudio';

/** The practices with a voice of their own (src/data/narration.json, one scene per step). */
export const VOICED_PRACTICES = new Set(['four-stages', 'winds', 'like-a-friend']);

/** The step the voice is in at `t` seconds. */
export { sceneAt as voiceStepAt } from './animVoice';

/**
 * The voice of a practice. `timing` stays null until its recording exists, and
 * the practice is then the silent one it always was. The recording is the
 * clock: onTime tells how far it is, onEnd that it is over, onTrouble that it
 * does not play (the practice goes on in silence).
 */
export function usePracticeVoice(id: string | undefined, lang: VoiceLang, on: { onTime: (t: number) => void; onEnd: () => void; onStop: () => void; onTrouble: () => void }) {
  const [timing, setTiming] = useState<AnimTiming | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const cb = useRef(on);
  cb.current = on;

  useEffect(() => {
    setTiming(null);
    if (!id || !VOICED_PRACTICES.has(id)) return;
    let here = true;
    loadAnimTiming(id, lang).then(t => { if (here) setTiming(t); });
    return () => {
      here = false;
      audio.current?.pause();
      audio.current?.removeAttribute('src');
      audio.current = null;
    };
  }, [id, lang]);

  // One voice at a time: a chapter that starts reading stops this one.
  useEffect(() => {
    const reader = getAudio();
    const onPlay = () => { if (audio.current && !audio.current.paused) { audio.current.pause(); cb.current.onStop(); } };
    reader.addEventListener('play', onPlay);
    return () => reader.removeEventListener('play', onPlay);
  }, []);

  const play = (from: number) => {
    if (!timing || !id) return;
    let a = audio.current;
    if (!a) {
      a = new Audio(animAudioUrl(id, lang, timing.duration));
      const own = a;
      a.addEventListener('timeupdate', () => { if (audio.current === own && !own.paused) cb.current.onTime(own.currentTime); });
      a.addEventListener('ended', () => { if (audio.current === own) cb.current.onEnd(); });
      a.addEventListener('error', () => { if (audio.current === own) { audio.current = null; cb.current.onTrouble(); } });
      audio.current = a;
    }
    if (Math.abs(a.currentTime - from) > 1) { try { a.currentTime = from; } catch { /* from the start once it has loaded */ } }
    window.dispatchEvent(new Event('voice-elsewhere')); // the chapter's reader stops, if it was reading
    a.play().catch((e: unknown) => {
      // A pause pressed before the sound had loaded is not trouble.
      if ((e as { name?: string })?.name !== 'AbortError') cb.current.onTrouble();
    });
  };
  const pause = () => audio.current?.pause();
  return { timing, play, pause };
}
