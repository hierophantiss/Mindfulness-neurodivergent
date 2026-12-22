import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Anchor, BookOpen, ChevronRight, Map as MapIcon, X } from 'lucide-react';
import { CatInfinityAvatar } from './CatInfinityAvatar';
import { StepLink, StepsOver, StepsRow } from './FirstSteps';
import { FIRST_STEPS } from '../lib/firstSteps';
import type { Axis } from '../data/types';

// "First time here": the home page's welcome, in the page's own flow (never
// over it, never by itself). One method in four steps, then three ways to
// start: something small now, the book, or a short tour. Once something is
// begun, the same card shows the first four steps, one small practice for each
// axis, with the next one to tap; after the fourth, where to go from here. The
// × puts it away for good. Asked for again from Menu › Help, it is the whole
// card, with the three welcome screens too.

export type WelcomeWay = 'small' | 'book' | 'tour';

type Props = {
  el: boolean;
  /** Asked for again (Menu › Help): the foot offers the three welcome screens instead of the line about cost and privacy. */
  again: boolean;
  onWay: (way: WelcomeWay) => void;
  onClose: () => void;
  onIntro: () => void;
};

/** The card once something has begun: the four axes, the ones practised lit, and the next small practice. */
export function HomeFirstSteps({ el, done, onClose }: { el: boolean; done: Set<Axis>; onClose: () => void }) {
  const next = FIRST_STEPS.find(s => !done.has(s.axis));
  return (
    <section aria-labelledby="home-steps-title" data-testid="home-first-steps" className="glass glass-gold mt-3 rounded-[24px] px-4 pt-3.5 pb-4 desk:mt-8 desk:px-6 desk:pt-5 desk:pb-5 desk:max-w-[620px]">
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0 pt-1">
          <h2 id="home-steps-title" className="font-display text-[21px] leading-tight text-ink desk:text-[24px]">
            {next ? (el ? 'Τα πρώτα τέσσερα βήματα' : 'The first four steps') : (el ? 'Γνώρισες και τους τέσσερις άξονες' : 'You have met all four axes')}
          </h2>
          <p className="mt-1 text-[13.5px] leading-snug text-ink/70 [text-wrap:balance]">
            {next
              ? (el ? 'Μία μικρή άσκηση για κάθε άξονα, όποτε θέλεις.' : 'One small practice for each axis, whenever you like.')
              : (el ? 'Από εδώ συνεχίζεις όπως θέλεις.' : 'From here, go on as you like.')}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={el ? 'Κλείσε τα πρώτα βήματα' : 'Close the first steps'}
          className="w-11 h-11 -mt-1 -mr-2 shrink-0 flex items-center justify-center rounded-full text-ink/65 hover:text-ink hover:bg-white/[0.06] transition-colors"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3.5"><StepsRow done={done} el={el} /></div>
      <div className="mt-3.5">{next ? <StepLink step={next} el={el} /> : <StepsOver el={el} />}</div>
    </section>
  );
}

const AXES = [
  { el: 'Σώμα', en: 'Body', ink: 'var(--axis-body-ink)' },
  { el: 'Αναπνοή', en: 'Breath', ink: 'var(--axis-breath-ink)' },
  { el: 'Προσοχή', en: 'Attention', ink: 'var(--axis-attention-ink)' },
  { el: 'Χώρος', en: 'Space', ink: 'var(--axis-space-ink)' },
];

const door = 'w-full flex items-center gap-3.5 min-h-[64px] px-3.5 py-2.5 rounded-[18px] text-left border hover:brightness-110 active:scale-[0.99] transition-[filter,transform] desk:min-h-[76px] desk:px-4';
const quietDoor = 'bg-white/[0.035] border-white/[0.08]';

export default function HomeWelcome({ el, again, onWay, onClose, onIntro }: Props) {
  const askRef = useRef<HTMLHeadingElement>(null);
  // Asked for again: the focus comes here, so a screen reader starts at the card
  // (a moment later: the menu that asked gives the focus back as it closes).
  useEffect(() => {
    if (!again) return;
    const t = setTimeout(() => askRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [again]);

  const text = (title: string, sub: string) => (
    <span className="flex-1 min-w-0 flex flex-col gap-0.5">
      <span className="text-[15.5px] leading-snug text-ink">{title}</span>
      <span className="text-[13px] leading-snug text-ink/70">{sub}</span>
    </span>
  );
  const chevron = <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ink/60" />;

  return (
    <section aria-labelledby="home-welcome-ask" data-testid="home-welcome" className="glass glass-gold mt-3 rounded-[24px] px-4 pt-4 pb-3 desk:mt-8 desk:px-6 desk:pt-5 desk:pb-4">
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="shrink-0 w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-[var(--color-bg)] border border-[color-mix(in_srgb,var(--tint-blue-mark)_30%,transparent)]">
          <CatInfinityAvatar className="w-[34px] h-[34px]" />
        </span>
        <span className="flex-1 min-w-0 text-[13px] text-ink/70">{el ? 'Πρώτη φορά εδώ' : 'First time here'}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label={el ? 'Όχι τώρα' : 'Not now'}
          className="w-11 h-11 -my-1.5 -mr-2 shrink-0 flex items-center justify-center rounded-full text-ink/65 hover:text-ink hover:bg-white/[0.06] transition-colors"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2.5 text-[15.5px] leading-normal text-ink/90 desk:text-[17px]">
        <span className="font-medium">{el ? 'Καλώς ήρθες.' : 'Welcome.'}</span>{' '}
        {el ? 'Εδώ μαθαίνεις μια μέθοδο σε τέσσερα βήματα: ' : 'Here you learn one method in four steps: '}
        {AXES.map((a, i) => (
          <span key={a.en}>
            <span className="whitespace-nowrap" style={{ color: a.ink }}>{el ? a.el : a.en}</span>
            {i < AXES.length - 1 ? ', ' : '.'}
          </span>
        ))}
      </p>

      <h2 id="home-welcome-ask" ref={askRef} tabIndex={-1} className="mt-3 font-display text-[21px] leading-tight text-ink outline-none desk:text-[24px]">
        {el ? 'Από πού θες να ξεκινήσεις;' : 'Where would you like to start?'}
      </h2>

      <ul className="mt-2.5 flex flex-col gap-2 desk:grid desk:grid-cols-3 desk:gap-3">
        <li>
          <Link
            to="/practice/body/gravity-sink"
            onClick={() => onWay('small')}
            className={`${door} bg-[color-mix(in_srgb,var(--axis-body-ink)_11%,transparent)] border-[color-mix(in_srgb,var(--axis-body-ink)_40%,transparent)]`}
          >
            <Anchor size={20} strokeWidth={1.6} aria-hidden="true" className="shrink-0 text-[var(--axis-body-ink)]" />
            {text(el ? 'Κάτι μικρό, τώρα' : 'Something small, now', el ? 'Βήμα 1 από 4 · Βύθιση στη Βαρύτητα · 20 δευτ.' : 'Step 1 of 4 · Sinking into Gravity · 20 sec')}
            {chevron}
          </Link>
        </li>
        <li>
          <Link to="/chapters/1" onClick={() => onWay('book')} className={`${door} ${quietDoor}`}>
            <BookOpen size={20} strokeWidth={1.6} aria-hidden="true" className="shrink-0 text-[var(--tint-blue-ink)]" />
            {text(el ? 'Να μάθω τη μέθοδο' : 'Learn the method', el ? 'Κεφάλαιο 1 · Σώμα · το διαβάζεις ή το ακούς' : 'Chapter 1 · Body · read it or listen')}
            {chevron}
          </Link>
        </li>
        <li>
          <button type="button" onClick={() => onWay('tour')} className={`${door} ${quietDoor}`}>
            <MapIcon size={20} strokeWidth={1.6} aria-hidden="true" className="shrink-0 text-[var(--axis-attention-ink)]" />
            {text(el ? 'Να δω πού είναι τι' : 'See where things are', el ? 'Σύντομη ξενάγηση · 4 στάσεις' : 'A short tour · 4 stops')}
            {chevron}
          </button>
        </li>
      </ul>

      {again ? (
        <button type="button" onClick={onIntro} className="mt-1 min-h-[44px] px-0.5 text-[13px] text-ink/70 hover:text-ink underline decoration-white/20 underline-offset-4 transition-colors">
          {el ? 'Η εφαρμογή σε 3 κάρτες' : 'The app in 3 cards'}
        </button>
      ) : (
        <p className="mt-2.5 px-0.5 text-[13px] leading-snug text-ink/75" data-testid="home-welcome-trust">
          {el ? 'Δωρεάν, χωρίς λογαριασμό. Ό,τι γράφεις μένει στη συσκευή σου.' : 'Free, with no account. What you write stays on your device.'}
        </p>
      )}
    </section>
  );
}
