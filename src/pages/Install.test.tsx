import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../hooks/useLanguage';
import Install from './Install';
import { T, APK_FOR_ALL } from '../data/pages/install';
import { GOOGLE_PLAY_URL, MICROSOFT_STORE_URL } from '../lib/links';
import { PLAY_URL } from '../lib/rate';

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';

const show = (lang: 'el' | 'en') => {
  localStorage.setItem('mindfulness_lang', lang);
  return render(
    <MemoryRouter initialEntries={[`/${lang}/install`]}>
      <LanguageProvider>
        <Install />
      </LanguageProvider>
    </MemoryRouter>,
  );
};

describe('Install: Android gets the app from Google Play', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ANDROID);
    // jsdom has no matchMedia: not installed, a browser tab.
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }));
  });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('one Play address for the whole app', () => {
    expect(GOOGLE_PLAY_URL).toBe('https://play.google.com/store/apps/details?id=org.neurodivergent_mindfulness.app');
    expect(PLAY_URL).toBe(GOOGLE_PLAY_URL);
  });

  it('the words, in both languages', () => {
    expect(T.el.play).toBe('Λήψη από το Google Play');
    expect(T.en.play).toBe('Get it on Google Play');
    for (const l of ['el', 'en'] as const) {
      expect(T[l].sections.android.steps.length).toBeGreaterThan(0);
      expect(T[l].sections.android.intro).toMatch(/Google Play/);
      // Play Protect belongs beside the file, not in the main note.
      expect(T[l].sections.android.note).not.toMatch(/Play Protect/);
      expect(T[l].apkProtect).toMatch(/Play Protect/);
    }
  });

  for (const lang of ['el', 'en'] as const) {
    it(`${lang}: on an Android phone, the first section is Android, with the Play button as the main action and the APK as a quiet second link`, () => {
      show(lang);
      const t = T[lang];
      const section = screen.getByRole('heading', { level: 2, name: t.sections.android.name }).closest('section')!;
      expect(within(section).getByText(t.yours)).toBeTruthy();
      expect(screen.getAllByRole('heading', { level: 2 })[0].textContent).toBe(t.sections.android.name);

      const play = within(section).getByRole('link', { name: t.play });
      expect(play.getAttribute('href')).toBe(GOOGLE_PLAY_URL);
      expect(play.getAttribute('target')).toBe('_blank');
      expect(play.getAttribute('rel')).toBe('noopener noreferrer');
      expect(play.className).toContain('btn-main');

      // Built the same way as the Microsoft Store button.
      const store = screen.getByRole('link', { name: t.store });
      expect(store.getAttribute('href')).toBe(MICROSOFT_STORE_URL);
      expect(store.className).toBe(play.className);

      const apk = within(section).queryByRole('link', { name: t.apk });
      if (APK_FOR_ALL) {
        expect(apk!.getAttribute('href')).toBe(`/download/android?lang=${lang}`);
        expect(apk!.className).not.toContain('btn-main');
        // After the Play button in the page.
        expect(play.compareDocumentPosition(apk!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(within(section).getByText(t.apkNo)).toBeTruthy();
      } else {
        expect(apk).toBeNull();
      }
      // Play is the way: no browser "Install now" button in the Android section.
      expect(within(section).queryByRole('button', { name: t.now })).toBeNull();
    });
  }
});
