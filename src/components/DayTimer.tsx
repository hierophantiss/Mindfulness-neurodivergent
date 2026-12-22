import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { prepareSound, ringBell } from '../lib/sound';
import { useKeepAwake } from '../lib/keepAwake';

/** A quiet timer for a Program day that names minutes: start, pause, a soft bell at the end.
 *  The minutes are a suggestion, so it can be left at any moment (nothing is recorded). */
export function DayTimer({ minutes, lang, className = '' }: { minutes: number; lang: 'el' | 'en'; className?: string }) {
  const el = lang === 'el';
  const total = minutes * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  // The moment it ends, by the clock: a phone that slows the page's timers down still ends on time.
  const endsAt = useRef(0);
  useKeepAwake(running);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      const now = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000));
      setLeft(now);
      if (now === 0) { setRunning(false); ringBell(); }
    }, 250);
    return () => clearInterval(t);
  }, [running]);

  const toggle = () => {
    if (running) { setRunning(false); return; }
    prepareSound(); // inside the tap, so the bell can ring at the end (iPhone)
    const from = left === 0 ? total : left;
    setLeft(from);
    endsAt.current = Date.now() + from * 1000;
    setRunning(true);
  };

  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  const word = running ? (el ? 'Παύση' : 'Pause')
    : left === 0 ? (el ? 'Ξανά' : 'Again')
    : left < total ? (el ? 'Συνέχισε' : 'Continue')
    : (el ? 'Ξεκίνα' : 'Start');

  return (
    <div role="group" aria-label={el ? 'Χρονόμετρο' : 'Timer'} className={`glass rounded-[18px] flex items-center gap-3 px-4 py-3 ${className}`} data-testid="day-timer">
      <span className="flex-1 min-w-0 flex flex-col">
        <span className="text-[26px] leading-tight font-light tabular-nums text-ink">{time}</span>
        <span role="status" className="text-[12.5px] text-ink/70">
          {left === 0 ? (el ? 'Τέλος. Πάρε μια στιγμή.' : 'Done. Take a moment.') : (el ? 'Σταματάς όποτε θέλεις.' : 'Stop whenever you like.')}
        </span>
      </span>
      {left < total && !running && left > 0 && (
        <button type="button" onClick={() => setLeft(total)} aria-label={el ? 'Από την αρχή' : 'From the start'} className="w-11 h-11 shrink-0 rounded-full border border-white/10 flex items-center justify-center text-ink/70 hover:text-ink">
          <RotateCcw size={17} aria-hidden="true" />
        </button>
      )}
      <button type="button" onClick={toggle} className="btn-soft shrink-0">
        {running ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        {word}
      </button>
    </div>
  );
}
