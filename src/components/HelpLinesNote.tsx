import { cn } from '../lib/utils';

/** Under Chapter 8's Pocket Card, as an element of the page (the chapter's text stays the book's):
 *  where to call when a person is needed, not another exercise. The same numbers as the menu and SOS. */
export function HelpLinesNote({ lang, className }: { lang: 'el' | 'en'; className?: string }) {
  return (
    <div
      role="note"
      aria-label={lang === 'el' ? 'Τηλέφωνα βοήθειας' : 'Helplines'}
      data-testid="helplines-note"
      className={cn(
        'rounded-2xl border border-[var(--tint-rose-line)] bg-[var(--tint-rose-bg)] px-4 py-3.5 text-left text-[15px] leading-relaxed text-ink/85',
        '[&_a]:text-ink/95 [&_a]:underline [&_a]:decoration-white/30 [&_a]:underline-offset-2',
        className,
      )}
    >
      {lang === 'el' ? (
        <>Αν κινδυνεύεις τώρα: <a href="tel:112">112</a>. Για να μιλήσεις με κάποιον: <a href="tel:1018">1018</a> (Κλίμακα, 24ωρη γραμμή). Εκτός Ελλάδας: <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">findahelpline.com</a>.</>
      ) : (
        <>If you are in danger now: your local emergency number (<a href="tel:112">112</a> in Europe). To talk with someone: <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">findahelpline.com</a> lists free helplines in your country (in Greece: <a href="tel:1018">1018</a>).</>
      )}
    </div>
  );
}
