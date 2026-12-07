import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../hooks/useLanguage';
import PlaceNote from './PlaceNote';
import { setWelcomeCardUp } from '../lib/welcome';
import { setQuiet } from '../lib/companionTips';

const show = (path: string) => render(
  <MemoryRouter initialEntries={[path]}>
    <LanguageProvider>
      <PlaceNote />
    </LanguageProvider>
  </MemoryRouter>,
);

describe('the cat\'s one line under a page\'s title', () => {
  beforeEach(() => { localStorage.clear(); localStorage.setItem('mindfulness_lang', 'el'); localStorage.setItem('n_mindfulness_new_here', '1'); });
  afterEach(() => { cleanup(); setWelcomeCardUp(false); });

  it('shows once per place, with the place\'s words; "OK, got it" puts it away', () => {
    show('/chapters');
    expect(screen.getByRole('note').textContent).toContain('Ξεκίνα από το Κεφάλαιο 1, το Σώμα.');
    fireEvent.click(screen.getByRole('button', { name: 'Εντάξει, κατάλαβα' }));
    expect(screen.queryByRole('note')).toBeNull();
    cleanup();
    show('/chapters');
    expect(screen.queryByRole('note')).toBeNull();
    expect(JSON.parse(localStorage.getItem('companion_tips_seen')!)).toEqual(['chapters']);
  });

  it('counts as said once shown, even without the ×', () => {
    show('/rabbithole');
    expect(screen.getByRole('note').textContent).toContain('Όπως στην Αλίκη');
    cleanup();
    show('/rabbithole');
    expect(screen.queryByRole('note')).toBeNull();
  });

  it('not on the home page, not inside a practice category, not on pages without a place', () => {
    for (const p of ['/', '/practice?category=breath', '/settings', '/chapters/1']) {
      show(p);
      expect(screen.queryByRole('note'), p).toBeNull();
      cleanup();
    }
  });

  it('not for a device used before this version, nor with "quiet cat" (also when it is turned on while showing)', () => {
    localStorage.setItem('n_mindfulness_new_here', '0');
    show('/journal');
    expect(screen.queryByRole('note')).toBeNull();
    cleanup();
    localStorage.setItem('n_mindfulness_new_here', '1');
    show('/journal');
    expect(screen.getByRole('note')).toBeTruthy();
    act(() => setQuiet(true));
    expect(screen.queryByRole('note')).toBeNull();
    cleanup();
    show('/program');
    expect(screen.queryByRole('note')).toBeNull();
  });

  it('never while the home page\'s welcome card is the voice', () => {
    act(() => setWelcomeCardUp(true));
    show('/sanctuary');
    expect(screen.queryByRole('note')).toBeNull();
    act(() => setWelcomeCardUp(false));
    expect(screen.getByRole('note').textContent).toContain('Πάτα ▶');
  });
});
