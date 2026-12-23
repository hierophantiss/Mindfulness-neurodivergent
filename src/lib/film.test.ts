import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { filmAllowed, filmScene, filmStillUrl, filmUrl, GRAVITY_FILM as F, sceneProgress, shapeFor } from './film';
import { SCENES } from '../components/animations/GravityThoughts';

describe('chapter films', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('every scene has its words, and starts after the one before it, in both languages', () => {
    for (const lang of ['el', 'en'] as const) {
      const s = F.scenes[lang];
      expect(s.length).toBe(SCENES[lang].length);
      expect(s[0]).toBe(0);
      s.forEach((t, i) => { if (i) expect(t).toBeGreaterThan(s[i - 1]); });
      expect(F.length[lang]).toBeGreaterThan(s[s.length - 1]);
      s.forEach((t, i) => expect(filmScene(F, lang, t)).toBe(i));
      expect(filmScene(F, lang, 999)).toBe(s.length - 1);
      expect(sceneProgress(F, lang, F.length[lang], s.length - 1)).toBe(1);
      expect(sceneProgress(F, lang, 0, 1)).toBe(0);
    }
  });

  it('comes from the site itself, by names the audio bridge serves', () => {
    const bridge = readFileSync('functions/audio/[name].js', 'utf8');
    const re = new RegExp(/\{ re: \/(\^film-.*?\$)\/, tag: 'app-video' \}/.exec(bridge)![1]);
    for (const lang of ['el', 'en'] as const) for (const shape of ['tall', 'wide'] as const) for (const u of [filmUrl(F, lang, shape), filmStillUrl(F, lang, shape)]) {
      const [path, v] = u.split('?');
      expect(path.startsWith('/audio/')).toBe(true);
      expect(path.slice('/audio/'.length)).toMatch(re);
      expect(v).toMatch(/^v=\d+$/);
    }
    expect('film-gravity-el-tall.exe').not.toMatch(re);
  });

  it('is upright on a phone and wide on a computer', () => {
    expect(shapeFor(382, 600)).toBe('tall');
    expect(shapeFor(760, 680)).toBe('wide');
  });

  it('is not offered with less motion, offline, or when the phone saves data', () => {
    const nav = (n: object) => vi.stubGlobal('navigator', n);
    nav({ onLine: true });
    expect(filmAllowed(false)).toBe(true);
    expect(filmAllowed(true)).toBe(false);
    nav({ onLine: false });
    expect(filmAllowed(false)).toBe(false);
    nav({ onLine: true, connection: { saveData: true } });
    expect(filmAllowed(false)).toBe(false);
  });
});
