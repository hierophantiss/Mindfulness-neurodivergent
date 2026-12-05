import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import type { Axis } from '../data/types';
import type { MicrodoseExercise } from '../data/microdoses';
import { cn } from '../lib/utils';
import { keepRhythm } from '../lib/keepRhythm';

/** The filled colour of each axis, for the "Start" of its cards. */
const AXIS_FILL: Record<Axis, string> = {
  body: 'var(--color-axis-body)',
  breath: 'var(--color-axis-breath)',
  attention: 'var(--color-axis-focus)',
  space: 'var(--color-axis-space)',
};

/** The light colour of each axis, for words and small marks on a card. */
export const axisInk = (axis: Axis) => `var(--axis-${axis}-ink)`;

/** «Ξεκίνα ▶» at the foot of a practice card. Only a picture of the action:
 *  the card around it is the one link (so it is hidden from screen readers). */
export function StartCue({ axis, language, className }: { axis: Axis; language: 'en' | 'el'; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('card-start shrink-0', className)} style={{ '--start': AXIS_FILL[axis] } as React.CSSProperties}>
      <Play size={15} strokeWidth={2} fill="currentColor" className="-ml-0.5" />
      {language === 'el' ? 'Ξεκίνα' : 'Start'}
    </span>
  );
}

/** «Διάβασε →» / «Συνέχισε →» at the foot of a chapter card on the Book page,
 *  filled in the colour of its axis like «Ξεκίνα». Only a picture of the action:
 *  the card around it is the one link. */
export function ReadCue({ axis, language, resume = false, className }: { axis: Axis; language: 'en' | 'el'; resume?: boolean; className?: string }) {
  const el = language === 'el';
  return (
    <span aria-hidden="true" className={cn('card-start shrink-0', className)} style={{ '--start': AXIS_FILL[axis] } as React.CSSProperties}>
      {resume ? (el ? 'Συνέχισε' : 'Continue') : (el ? 'Διάβασε' : 'Read')}
      <ArrowRight size={16} strokeWidth={2} className="-mr-0.5" />
    </span>
  );
}

/** What a practice is like (standing, its cycle, binaural), as one quiet line
 *  of text: information, never something to tap. */
export function InfoLine({ id, items, className }: { id?: string; items: React.ReactNode[]; className?: string }) {
  const shown = items.filter(Boolean);
  if (!shown.length) return <span id={id} className={className} />;
  return (
    <p id={id} className={cn('min-w-0 text-[13px] leading-snug text-ink/65', className)}>
      {shown.map((it, i) => (
        <React.Fragment key={i}>
          {/* A long line wraps only after a dot, so no line starts with one. */}
          {i > 0 && <>{'\u00a0'}<span aria-hidden="true" className="text-ink/35">·</span>{' '}</>}
          <span>{it}</span>
        </React.Fragment>
      ))}
    </p>
  );
}

/** The foot of a practice card: the information on the left, «Ξεκίνα ▶» on the right, on one row.
 *  Only where the card is too narrow for both (three columns on a small computer) does
 *  «Ξεκίνα» go under the line, still on the right. */
export function CardFoot({ infoId, items, axis, language, className, infoWidth = 'flex-[1_1_10.5rem]', cue }: {
  infoId?: string; items: React.ReactNode[]; axis: Axis; language: 'en' | 'el'; className?: string;
  /** The least room the line keeps beside «Ξεκίνα» before it goes under (a flex utility). */
  infoWidth?: string;
  /** Another cue in place of «Ξεκίνα» (a chapter's «Διάβασε →»). */
  cue?: React.ReactNode;
}) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-x-3 gap-y-2', className)}>
      <InfoLine id={infoId} items={items} className={infoWidth} />
      {cue ?? <StartCue axis={axis} language={language} className="ml-auto" />}
    </div>
  );
}

const typeLabel = (type: MicrodoseExercise['type'], language: 'en' | 'el') =>
  language === 'en'
    ? type.charAt(0).toUpperCase() + type.slice(1)
    : type === 'body' ? 'Σώμα' : type === 'breath' ? 'Αναπνοή' : type === 'focus' ? 'Προσοχή' : 'Χώρος';

/** A small dose in a list (the Small doses page and the axis pages): its kind,
 *  name and a line about it; at the foot how long it takes, and «Ξεκίνα ▶». */
export function MicrodoseCard({ ex, language, icon, suggested = false, id, className }: {
  ex: MicrodoseExercise; language: 'en' | 'el'; icon?: React.ReactNode; suggested?: boolean; id?: string; className?: string;
}) {
  const ink = axisInk(ex.axis);
  return (
    <Link
      to={ex.link}
      id={id}
      className={cn(
        'practice-card group glass-card border flex gap-4 p-4 items-start overflow-hidden',
        suggested ? 'ring-1 ring-teal-500/30 border-teal-500/40' : 'border-white/5',
        className,
      )}
    >
      {icon && (
        <div aria-hidden="true" className="relative z-10 w-11 h-11 rounded-lg shrink-0 flex items-center justify-center border"
          style={{ color: ink, background: `color-mix(in srgb, ${ink} 10%, transparent)`, borderColor: `color-mix(in srgb, ${ink} 18%, transparent)` }}>
          {React.cloneElement(icon as React.ReactElement<{ size?: number; strokeWidth?: number }>, { size: 20, strokeWidth: 1.5 })}
        </div>
      )}
      <div className="relative z-10 flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium" style={{ color: ink }}>
            {typeLabel(ex.type, language)}
          </span>
          {suggested && (
            <span className="inline-flex items-center gap-1 text-[13px] text-teal-300">
              <Sparkles size={12} aria-hidden="true" /> {language === 'el' ? 'Πρόταση' : 'Suggested'}
            </span>
          )}
        </div>
        <h2 className="text-base font-light text-ink/95 leading-tight">
          {keepRhythm(language === 'en' ? ex.title.en : ex.title.el)}
        </h2>
        <p className="text-[12px] text-ink/70 leading-normal font-sans line-clamp-2">
          {language === 'en' ? ex.desc.en : ex.desc.el}
        </p>
        <CardFoot className="pt-2" infoWidth="flex-[1_1_4.5rem]" axis={ex.axis} language={language}
          items={[language === 'en' ? ex.dur.en : ex.dur.el]} />
      </div>
    </Link>
  );
}
