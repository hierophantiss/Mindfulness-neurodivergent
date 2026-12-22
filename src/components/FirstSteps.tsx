import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Sprout } from 'lucide-react';
import type { Axis } from '../data/types';
import { FIRST_STEPS, type FirstStep } from '../lib/firstSteps';
import { markWelcomeSeen } from '../lib/welcome';

// The pieces of "The first four steps" (lib/firstSteps.ts), shared by the home
// page's card and the end of a practice.

/** Each axis by its line of the sign: the vertical, the circle, the triangle, the infinity. */
const SIGN: Record<Axis, ReactNode> = {
  body: <path d="M12 3.5v17" />,
  breath: <circle cx="12" cy="12" r="7.5" />,
  attention: <path d="M12 4.5l8 14.5H4z" />,
  space: <path d="M12 12c-2-2.9-3.6-4.2-5.4-4.2a4.2 4.2 0 0 0 0 8.4c1.8 0 3.4-1.3 5.4-4.2s3.6-4.2 5.4-4.2a4.2 4.2 0 0 1 0 8.4c-1.8 0-3.4-1.3-5.4-4.2z" />,
};

const box = 'w-full flex items-center gap-3.5 min-h-[64px] px-3.5 py-2.5 rounded-[18px] text-left border hover:brightness-110 active:scale-[0.99] transition-[filter,transform]';

/** The four axes in a row; the ones practised are lit, with a tick. */
export function StepsRow({ done, el }: { done: Set<Axis>; el: boolean }) {
  return (
    <ol className="grid grid-cols-4 gap-1" data-testid="first-steps-row">
      {FIRST_STEPS.map(s => {
        const lit = done.has(s.axis);
        return (
          <li key={s.axis} className="flex flex-col items-center gap-1.5 min-w-0" data-done={lit}>
            <span
              className="relative w-11 h-11 rounded-full border flex items-center justify-center"
              style={{
                color: s.ink,
                borderColor: `color-mix(in srgb, ${s.ink} ${lit ? 70 : 28}%, transparent)`,
                backgroundColor: lit ? `color-mix(in srgb, ${s.ink} 22%, transparent)` : 'transparent',
                boxShadow: lit ? `0 0 14px color-mix(in srgb, ${s.ink} 30%, transparent)` : 'none',
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{SIGN[s.axis]}</svg>
              {lit && (
                <span aria-hidden="true" className="absolute -right-1 -bottom-1 w-[18px] h-[18px] rounded-full bg-[var(--color-bg)] border border-current flex items-center justify-center">
                  <Check size={11} strokeWidth={2.6} />
                </span>
              )}
            </span>
            <span className="text-[12.5px] leading-tight text-ink/85">
              {el ? s.name.el : s.name.en}
              {lit && <span className="sr-only">{el ? ' (έγινε)' : ' (done)'}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The next small practice, in its axis's colour. */
export function StepLink({ step, el }: { step: FirstStep; el: boolean }) {
  const lang = el ? 'el' : 'en';
  const n = FIRST_STEPS.indexOf(step) + 1;
  return (
    <Link
      to={step.path}
      data-testid="first-steps-next"
      className={box}
      style={{ backgroundColor: `color-mix(in srgb, ${step.ink} 11%, transparent)`, borderColor: `color-mix(in srgb, ${step.ink} 40%, transparent)` }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0" style={{ color: step.ink }}>{SIGN[step.axis]}</svg>
      <span className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="text-[13px] leading-snug text-ink/70">{el ? `Βήμα ${n} από 4` : `Step ${n} of 4`} · {step.name[lang]} · {step.dur[lang]}</span>
        <span className="text-[15.5px] leading-snug text-ink">{step.title[lang]}</span>
      </span>
      <ArrowRight size={17} aria-hidden="true" className="shrink-0 text-ink/60" />
    </Link>
  );
}

/** After the four: where to go from here. Either way, the first steps are over. */
export function StepsOver({ el }: { el: boolean }) {
  const way = (to: string, icon: ReactNode, title: string, sub: string) => (
    <Link to={to} onClick={markWelcomeSeen} className={`${box} bg-white/[0.035] border-white/[0.08]`}>
      {icon}
      <span className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="text-[15.5px] leading-snug text-ink">{title}</span>
        <span className="text-[13px] leading-snug text-ink/70">{sub}</span>
      </span>
      <ArrowRight size={17} aria-hidden="true" className="shrink-0 text-ink/60" />
    </Link>
  );
  return (
    <div className="flex flex-col gap-2">
      {way('/chapters/1', <BookOpen size={20} strokeWidth={1.6} aria-hidden="true" className="shrink-0 text-[var(--tint-blue-ink)]" />,
        el ? 'Το βιβλίο' : 'The book', el ? 'Κεφάλαιο 1 · το διαβάζεις ή το ακούς' : 'Chapter 1 · read it or listen')}
      {way('/program', <Sprout size={20} strokeWidth={1.6} aria-hidden="true" className="shrink-0 text-[var(--axis-body-ink)]" />,
        el ? 'Το Πρόγραμμα' : 'The Program', el ? '8 εβδομάδες, ένα μικρό βήμα τη μέρα' : '8 weeks, one small step a day')}
    </div>
  );
}

/** At the end of a practice: the next step, or the way on after the fourth. */
export function AfterStep({ after, el }: { after: FirstStep | 'all'; el: boolean }) {
  return (
    <div data-testid="after-step" className="flex flex-col gap-2">
      {after === 'all' ? (
        <>
          <p className="text-center text-[15px] leading-relaxed text-ink/85">
            {el ? 'Γνώρισες και τους τέσσερις άξονες. Από εδώ συνεχίζεις όπως θέλεις.' : 'You have met all four axes. From here, go on as you like.'}
          </p>
          <StepsOver el={el} />
        </>
      ) : <StepLink step={after} el={el} />}
    </div>
  );
}
