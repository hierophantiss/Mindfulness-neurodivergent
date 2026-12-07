import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { CatInfinityAvatar } from './CatInfinityAvatar';
import { useLanguage } from '../hooks/useLanguage';
import { useQuietCat } from '../hooks/useQuietCat';
import { useWelcomeCardUp } from '../hooks/useWelcomeCardUp';
import { TIPS, placeOf, noteDue, markTipSeen, type TipPlace } from '../lib/companionTips';
import { newHere } from '../lib/welcome';
import { cn } from '../lib/utils';

// The cat's first word on a place: one line under the page's title, in the
// page's own flow (it cannot cover anything, nor be dropped for want of room).
// Once per place: it counts as said when it shows; "OK, got it" puts it away.
// Not with "quiet cat", and not while the home page's welcome card is the voice.
export default function PlaceNote({ className }: { className?: string }) {
  const { pathname, search } = useLocation();
  const { language } = useLanguage();
  const el = language !== 'en';
  // A practice category (Practice › Breath…) is a page inside Practice: the line is for the Practice page itself.
  const inside = new URLSearchParams(search).has('category');
  const [place] = useState<TipPlace | null>(() => {
    const p = placeOf(pathname);
    return !inside && noteDue(p, newHere()) ? p : null;
  });
  const [open, setOpen] = useState(true);
  const [quiet] = useQuietCat();
  const cardUp = useWelcomeCardUp();

  useEffect(() => { if (place) markTipSeen(place); }, [place]);

  if (!place || !open || quiet || cardUp) return null;

  const close = () => {
    setOpen(false);
    // The line goes; the focus goes to the page's title, not to the top of the document.
    const title = document.querySelector<HTMLElement>('main h1');
    if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
  };

  return (
    <div role="note" data-testid="place-note" className={cn('glass flex items-start gap-2.5 rounded-2xl pl-2.5 pr-1 py-2', className)}>
      <span aria-hidden="true" className="shrink-0 mt-0.5 w-7 h-7 rounded-full overflow-hidden flex items-center justify-center bg-[var(--color-bg)] border border-[color-mix(in_srgb,var(--tint-blue-mark)_30%,transparent)]">
        <CatInfinityAvatar className="w-6 h-6" />
      </span>
      <p className="flex-1 min-w-0 pt-[3px] text-[14px] leading-[1.5] text-ink/90 desk:text-[15px]">{TIPS[place][el ? 'el' : 'en']}</p>
      <button
        type="button"
        onClick={close}
        aria-label={el ? 'Εντάξει, κατάλαβα' : 'OK, got it'}
        className="w-11 h-11 -my-1.5 shrink-0 flex items-center justify-center rounded-full text-ink/60 hover:text-ink hover:bg-white/[0.06] transition-colors"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
