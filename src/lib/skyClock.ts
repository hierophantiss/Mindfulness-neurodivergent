// The hours of the app's sky, and the Moon's phase, in one place: the home
// page's sky and greeting (components/InteractiveBackground.tsx,
// pages/Dashboard.tsx) and the Android home-screen widget
// (native/android/java/SkyClock.java, the same numbers) read the hour the same
// way, so the widget never says "night" while the app shows the morning.
//
// Everything is worked out from the phone's own clock: no network, no
// location (the app never asks for it), so no moonrise or sunset times.

export type Rgb = [number, number, number];
export interface SkyStep { time: number; top: Rgb; mid: Rgb; bot: Rgb }

/** Sky colours through the day: night (a deep violet-blue), dawn gold, noon blue, dusk gold. */
export const SKY_STEPS: SkyStep[] = [
  { time: 0,  top: [3, 4, 14],    mid: [8, 10, 30],   bot: [22, 16, 48] },
  { time: 6,  top: [10, 19, 41],  mid: [58, 32, 51],  bot: [153, 74, 40] },
  { time: 12, top: [10, 27, 51],  mid: [21, 44, 78],  bot: [26, 58, 107] },
  { time: 18, top: [5, 10, 20],   mid: [43, 23, 42],  bot: [112, 38, 33] },
  { time: 24, top: [3, 4, 14],    mid: [8, 10, 30],   bot: [22, 16, 48] },
];

/** The sky's three colours at this hour (0–24, with minutes), blended as the app blends them. */
export function skyColours(hour: number): { top: Rgb; mid: Rgb; bot: Rgb } {
  let i = 0;
  while (i < SKY_STEPS.length - 2 && hour > SKY_STEPS[i + 1].time) i++;
  const a = SKY_STEPS[i], b = SKY_STEPS[i + 1];
  const t = Math.min(1, Math.max(0, (hour - a.time) / (b.time - a.time)));
  const f = t * t * (3 - 2 * t);
  const mix = (c1: Rgb, c2: Rgb): Rgb => c1.map((v, k) => Math.round(v + (c2[k] - v) * f)) as Rgb;
  return { top: mix(a.top, b.top), mid: mix(a.mid, b.mid), bot: mix(a.bot, b.bot) };
}

/** The home page's sky as a CSS gradient. The page's first picture, before the
 *  app (index.html), draws the same: bootSky.test.ts keeps them in step. */
export function skyGradient(hour: number): string {
  const { top, mid, bot } = skyColours(hour);
  const rgb = (c: Rgb) => `rgb(${c.join(', ')})`;
  return `linear-gradient(to bottom, ${rgb(top)} 0%, ${rgb(mid)} 50%, ${rgb(bot)} 100%)`;
}

/** Day is 06:00–18:00, as the greeting and the lit earth (HomeEarth's daylight) have it. */
export const DAY_START = 6;
export const DAY_END = 18;
export const isNight = (hour: number): boolean => hour < DAY_START || hour >= DAY_END;

/** The greeting on the home page: «Καλημέρα» until noon, «Καλό απόγευμα» until six, then «Καλό βράδυ». */
export type GreetingPart = 'morning' | 'afternoon' | 'evening';
export function greetingPart(hour: number): GreetingPart {
  if (hour >= DAY_START && hour < 12) return 'morning';
  if (hour >= 12 && hour < DAY_END) return 'afternoon';
  return 'evening';
}

/**
 * The phases of the day, by the hour each begins (in step with the greeting:
 * morning ends at noon, the afternoon at six, when night begins).
 */
export type DayPhase = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'dusk';
export const DAY_PHASES: { phase: DayPhase; from: number; el: string; en: string }[] = [
  { phase: 'dawn', from: 6, el: 'Αυγή', en: 'Dawn' },
  { phase: 'morning', from: 8, el: 'Πρωί', en: 'Morning' },
  { phase: 'noon', from: 12, el: 'Μεσημέρι', en: 'Noon' },
  { phase: 'afternoon', from: 14, el: 'Απόγευμα', en: 'Afternoon' },
  { phase: 'dusk', from: 17, el: 'Σούρουπο', en: 'Dusk' },
];

/** The phase of the day at this hour, or null at night. */
export function dayPhase(hour: number): DayPhase | null {
  if (isNight(hour)) return null;
  let p = DAY_PHASES[0].phase;
  for (const d of DAY_PHASES) if (hour >= d.from) p = d.phase;
  return p;
}

/** Where the sun is on its arc, 0 at six in the morning to 1 at six in the evening. */
export const sunOnArc = (hour: number): number => Math.min(1, Math.max(0, (hour - DAY_START) / (DAY_END - DAY_START)));

// ---- The Moon ----
//
// Its phase is the angle between the Moon and the Sun as seen from the Earth
// (the elongation in longitude: 0° new, 90° first quarter, 180° full, 270° last
// quarter). The mean elongation alone (one synodic month of 29.53 days from a
// known new moon) is off by up to about 14 hours, so the main periodic terms
// are added: J. Meeus, Astronomical Algorithms (2nd ed., 1998), ch. 47
// (D, M, M′) and eq. 48.4. Within about an hour of the published times
// (US Naval Observatory, "Phases of the Moon 2026": see skyClock.test.ts).

/** Days of one synodic month (new moon to new moon). */
export const SYNODIC_MONTH = 29.530588853;

/** [amplitude in degrees, multiples of D, M, M′] of the terms added to the mean elongation. */
export const MOON_TERMS: [number, number, number, number][] = [
  [6.289, 0, 0, 1],
  [-2.1, 0, 1, 0],
  [1.274, 2, 0, -1],
  [0.658, 2, 0, 0],
  [0.214, 0, 0, 2],
  [0.11, 1, 0, 0],
];

const RAD = Math.PI / 180;
const norm360 = (x: number) => ((x % 360) + 360) % 360;

/** The Moon's elongation from the Sun at this moment (ms since 1970, UTC), 0–360°. */
export function moonElongation(ms: number): number {
  const jd = ms / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  const D = norm360(297.8501921 + 445267.1114034 * T);
  const M = norm360(357.5291092 + 35999.0502909 * T);
  const Mp = norm360(134.9633964 + 477198.8675055 * T);
  let e = D;
  for (const [amp, d, m, mp] of MOON_TERMS) e += amp * Math.sin((d * D + m * M + mp * Mp) * RAD);
  return norm360(e);
}

/** How much of the Moon's face is lit, 0–1. */
export const moonIllumination = (elongation: number): number => (1 - Math.cos(elongation * RAD)) / 2;

export type MoonPhase =
  | 'new' | 'waxing-crescent' | 'first-quarter' | 'waxing-gibbous'
  | 'full' | 'waning-gibbous' | 'last-quarter' | 'waning-crescent';

export const MOON_PHASES: { phase: MoonPhase; el: string; en: string }[] = [
  { phase: 'new', el: 'Νέα Σελήνη', en: 'New Moon' },
  { phase: 'waxing-crescent', el: 'Αύξων Μηνίσκος', en: 'Waxing Crescent' },
  { phase: 'first-quarter', el: 'Πρώτο Τέταρτο', en: 'First Quarter' },
  { phase: 'waxing-gibbous', el: 'Αύξουσα Αμφίκυρτη', en: 'Waxing Gibbous' },
  { phase: 'full', el: 'Πανσέληνος', en: 'Full Moon' },
  { phase: 'waning-gibbous', el: 'Φθίνουσα Αμφίκυρτη', en: 'Waning Gibbous' },
  { phase: 'last-quarter', el: 'Τελευταίο Τέταρτο', en: 'Last Quarter' },
  { phase: 'waning-crescent', el: 'Φθίνων Μηνίσκος', en: 'Waning Crescent' },
];

/**
 * The four main phases are moments; each is named for the day around it
 * (the Moon moves about 12.2° a day from the Sun, so ±12° is about a day
 * either side), the four in between for the rest.
 */
export const MAIN_PHASE_HALF_WIDTH = 12;

/** The phase's index in MOON_PHASES (0 new … 7 waning crescent). */
export function moonPhaseIndex(elongation: number): number {
  const e = norm360(elongation);
  for (let k = 0; k < 4; k++) {
    let d = Math.abs(e - k * 90);
    d = Math.min(d, 360 - d);
    if (d <= MAIN_PHASE_HALF_WIDTH) return k * 2;
  }
  return Math.floor(e / 90) * 2 + 1;
}

export interface MoonNow { elongation: number; illumination: number; phase: MoonPhase; percent: number }

/** The Moon right now (or at `ms`): its elongation, phase and lit percentage. */
export function moonAt(ms: number): MoonNow {
  const elongation = moonElongation(ms);
  const illumination = moonIllumination(elongation);
  return { elongation, illumination, phase: MOON_PHASES[moonPhaseIndex(elongation)].phase, percent: Math.round(illumination * 100) };
}
