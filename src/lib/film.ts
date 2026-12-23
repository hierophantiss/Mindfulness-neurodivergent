import { remote } from './native';

// A chapter animation as a film (Chapter 1, since 23/12/2026): kept in the
// release "app-video", served by the site itself at /audio/ (never YouTube, no
// tracking), upright for phones and wide for computers. The film carries its
// own sound, silent until the person turns the voice on. Nothing is fetched
// but a small still picture before "Begin"; offline, with "less motion", with
// the phone's data saver, or if it does not load, the drawn animation takes
// its place.

export type FilmShape = 'tall' | 'wide';
type Lang = 'el' | 'en';

export interface Film {
  id: string;
  /** Changes when the film is made again (the copies kept on the way are then left behind). */
  version: number;
  /** Where each scene starts, in the film's seconds, and how long it is. */
  scenes: Record<Lang, number[]>;
  length: Record<Lang, number>;
  /** Megabytes, for the person who pays for their data. */
  mb: Record<FilmShape, number>;
}

export const GRAVITY_FILM: Film = {
  id: 'gravity',
  version: 1,
  scenes: { el: [0, 15.1, 26.3, 57.6], en: [0, 14.6, 26.3, 58.1] },
  length: { el: 76.4, en: 77.4 },
  mb: { tall: 12, wide: 12 },
};

const url = (f: Film, lang: Lang, shape: FilmShape, ext: string) => remote(`/audio/film-${f.id}-${lang}-${shape}.${ext}?v=${f.version}`);
export const filmUrl = (f: Film, lang: Lang, shape: FilmShape) => url(f, lang, shape, 'mp4');
export const filmStillUrl = (f: Film, lang: Lang, shape: FilmShape) => url(f, lang, shape, 'webp');

/** The film's shape for a window: upright on phones, wide where there is room at the sides. */
export const shapeFor = (w: number, h: number): FilmShape => (w / Math.max(1, h) > 0.85 ? 'wide' : 'tall');

/** Which scene a second of the film is in. */
export function filmScene(f: Film, lang: Lang, t: number): number {
  const s = f.scenes[lang];
  let i = 0;
  while (i < s.length - 1 && t >= s[i + 1] - 0.02) i++;
  return i;
}

/** How far into its scene (0..1). */
export function sceneProgress(f: Film, lang: Lang, t: number, i: number): number {
  const from = f.scenes[lang][i], to = f.scenes[lang][i + 1] ?? f.length[lang];
  return Math.min(1, Math.max(0, (t - from) / (to - from)));
}

/** May a film be offered at all, right now? */
export function filmAllowed(reduceMotion: boolean): boolean {
  if (reduceMotion || typeof navigator === 'undefined' || navigator.onLine === false) return false;
  return !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
}
