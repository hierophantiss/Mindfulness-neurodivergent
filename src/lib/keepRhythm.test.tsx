import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { keepRhythm } from './keepRhythm';

const html = (s: string) => renderToStaticMarkup(<>{keepRhythm(s)}</>);

describe('a rhythm in a name never breaks over two lines', () => {
  it('the rhythm, with its brackets, sits in a span that does not wrap', () => {
    expect(html('Εστίαση (4-4-4-4)')).toBe('Εστίαση <span class="whitespace-nowrap">(4-4-4-4)</span>');
    expect(html('Focus (4-4-4-4) · Box Breathing')).toBe('Focus <span class="whitespace-nowrap">(4-4-4-4)</span> · Box Breathing');
    expect(html('Χαιρετισμός στο Άπειρο (5-5)')).toBe('Χαιρετισμός στο Άπειρο <span class="whitespace-nowrap">(5-5)</span>');
    expect(html('Στην Κορύφωση · 4-6')).toBe('Στην Κορύφωση · <span class="whitespace-nowrap">4-6</span>');
  });

  it('the characters stay as they are (what is read aloud and searched is the same)', () => {
    const shown = html('Κυκλικός Αναστεναγμός 3-1-6 / 4-2-8').replace(/<[^>]+>/g, '');
    expect(shown).toBe('Κυκλικός Αναστεναγμός 3-1-6 / 4-2-8');
    expect(shown).not.toContain('‑');
  });

  it('a name with no rhythm is left alone', () => {
    expect(keepRhythm('A-U-M')).toBe('A-U-M');
    expect(keepRhythm('Ba Duan Jin · Lifting the Sky')).toBe('Ba Duan Jin · Lifting the Sky');
  });
});
