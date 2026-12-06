import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/utils';
import { shortLeft, spokenLeft } from '../lib/sleepTimer';

/** The hint: in 0.8 s, stays, gone by 4.5 s (the .veil-hint animation in index.css). */
const HINT_MS = 4500;
/** With Reduce motion it simply shows, and goes when it would start to fade. */
const HINT_STILL_MS = 3500;
/** The light coming back (.veil-out). */
const OUT_MS = 400;

/**
 * How long until the shown minutes change (shortLeft rounds: "2′" from 1½
 * minutes left, "1′" down to one minute, then "<1′").
 */
export function msToNextMinute(left: number): number {
  if (left < 60_000) return left;
  if (left < 90_000) return left - 60_000 + 1;
  return ((left - 30_000) % 60_000) + 1;
}

interface DarkVeilProps {
  el: boolean;
  reduceMotion: boolean;
  /** What plays, by name; null when nothing plays. */
  playing: string | null;
  /** When the sleep timer ends (ms since 1970), or null when there is none. */
  endsAt: number | null;
  onWake: () => void;
}

/**
 * The Sanctuary's "Dark": the screen goes almost black for the night, over
 * everything (the bottom bar and the cat too). A faint hint says how to bring
 * the light back, then goes; a very dim line low on the screen says what
 * plays and how many minutes the timer has left. A touch anywhere, or
 * Escape, brings the light back.
 *
 * It fades with CSS (index.css) and no motion library: nothing is drawn
 * frame by frame while the screen is dark. With Reduce motion nothing fades.
 */
export function DarkVeil({ el, reduceMotion, playing, endsAt, onWake }: DarkVeilProps) {
  // While it is dark, what loops on its own under the veil (the cat's float) waits.
  useEffect(() => {
    document.documentElement.classList.add('veil-on');
    return () => document.documentElement.classList.remove('veil-on');
  }, []);

  const [hint, setHint] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setHint(false), reduceMotion ? HINT_STILL_MS : HINT_MS);
    return () => clearTimeout(id);
  }, [reduceMotion]);

  // The light comes back softly, then the veil goes.
  const [leaving, setLeaving] = useState(false);
  const outRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (outRef.current) clearTimeout(outRef.current); }, []);
  const wake = () => {
    if (reduceMotion) { onWake(); return; }
    if (outRef.current) return;
    setLeaving(true);
    outRef.current = setTimeout(onWake, OUT_MS);
  };

  // The minutes left, as the "now playing" control counts them: the line
  // wakes only when that number changes (once a minute, never every second).
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (endsAt === null) return;
    const left = endsAt - Date.now();
    if (left <= 0) return;
    const id = setTimeout(() => setNow(Date.now()), msToNextMinute(left) + 50);
    return () => clearTimeout(id);
  }, [endsAt, now]);
  const left = endsAt !== null ? Math.max(0, endsAt - now) : null;

  const shown = playing
    ? (left !== null ? `${playing} · ${shortLeft(left)}` : playing)
    : (el ? 'Τίποτα δεν παίζει' : 'Nothing playing');
  const spoken = playing && left !== null ? `${playing}, ${spokenLeft(left, el ? 'el' : 'en')}` : shown;

  return createPortal(
    <button
      type="button"
      autoFocus
      data-testid="dark-veil"
      onClick={wake}
      onKeyDown={(e) => { if (e.key === 'Escape') wake(); }}
      aria-label={el ? 'Πάτα για να φωτίσει η οθόνη' : 'Tap to brighten the screen'}
      aria-describedby="dark-veil-status"
      className={cn(
        'fixed inset-0 z-[500] block w-full h-full bg-[color-mix(in_srgb,var(--color-stage)_90%,transparent)] cursor-default focus:outline-none',
        !reduceMotion && (leaving ? 'veil-out' : 'veil-in'),
      )}
    >
      {hint && (
        <span
          aria-hidden="true"
          data-testid="dark-veil-hint"
          className={cn(
            'absolute inset-x-0 top-1/2 -translate-y-1/2 px-8 text-center text-[14px] tracking-wide text-ink/45',
            !reduceMotion && 'veil-hint',
          )}
        >
          {el ? 'Άγγιξε οπουδήποτε για φως' : 'Touch anywhere for light'}
        </span>
      )}
      <span
        aria-hidden="true"
        data-testid="dark-veil-status"
        className="absolute inset-x-0 bottom-[calc(100px+env(safe-area-inset-bottom))] desk:bottom-12 px-8 text-center text-[12px] text-ink/25 truncate"
      >
        {shown}
      </span>
      <span id="dark-veil-status" className="sr-only">{spoken}</span>
    </button>,
    document.body,
  );
}
