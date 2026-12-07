import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DAY_PHASES, MAIN_PHASE_HALF_WIDTH, MOON_PHASES, MOON_TERMS, SKY_STEPS, SYNODIC_MONTH,
  dayPhase, greetingPart, isNight, moonAt, moonElongation, moonIllumination, moonPhaseIndex, skyGradient, sunOnArc,
} from './skyClock';
import { daylight } from '../components/HomeEarth';

/**
 * The phases of the Moon in 2026, Universal Time: US Naval Observatory,
 * Astronomical Applications Department, "Phases of the Moon 2026"
 * (aa.usno.navy.mil/calculated/moon/phases?year=2026).
 * New moon · first quarter · full moon · last quarter.
 */
const USNO_2026 = `
-                 | -                 | 2026 Jan 3 10:03  | 2026 Jan 10 15:48
2026 Jan 18 19:52 | 2026 Jan 26 04:47 | 2026 Feb 1 22:09  | 2026 Feb 9 12:43
2026 Feb 17 12:01 | 2026 Feb 24 12:27 | 2026 Mar 3 11:38  | 2026 Mar 11 09:38
2026 Mar 19 01:23 | 2026 Mar 25 19:18 | 2026 Apr 2 02:12  | 2026 Apr 10 04:51
2026 Apr 17 11:52 | 2026 Apr 24 02:32 | 2026 May 1 17:23  | 2026 May 9 21:10
2026 May 16 20:01 | 2026 May 23 11:11 | 2026 May 31 08:45 | 2026 Jun 8 10:00
2026 Jun 15 02:54 | 2026 Jun 21 21:55 | 2026 Jun 29 23:56 | 2026 Jul 7 19:29
2026 Jul 14 09:43 | 2026 Jul 21 11:05 | 2026 Jul 29 14:36 | 2026 Aug 6 02:21
2026 Aug 12 17:37 | 2026 Aug 20 02:46 | 2026 Aug 28 04:18 | 2026 Sep 4 07:51
2026 Sep 11 03:27 | 2026 Sep 18 20:44 | 2026 Sep 26 16:49 | 2026 Oct 3 13:25
2026 Oct 10 15:50 | 2026 Oct 18 16:12 | 2026 Oct 26 04:12 | 2026 Nov 1 20:28
2026 Nov 9 07:02  | 2026 Nov 17 11:48 | 2026 Nov 24 14:53 | 2026 Dec 1 06:08
2026 Dec 9 00:52  | 2026 Dec 17 05:42 | 2026 Dec 24 01:28 | 2026 Dec 30 18:59`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function utc(s: string): number {
  const [y, mon, d, hm] = s.trim().split(/\s+/);
  const [h, m] = hm.split(':').map(Number);
  return Date.UTC(Number(y), MONTHS.indexOf(mon), Number(d), h, m);
}
const table = USNO_2026.trim().split('\n').flatMap((row) =>
  row.split('|').map((cell, k) => ({ cell: cell.trim(), angle: k * 90 })).filter((x) => x.cell !== '-'));

/** Hours between the computed phase and the table's (the Moon gains about 12.2° a day on the Sun). */
const hoursOff = (ms: number, angle: number) => {
  const d = ((moonElongation(ms) - angle + 540) % 360) - 180;
  return (d / (360 / SYNODIC_MONTH)) * 24;
};

describe('the Moon: against the US Naval Observatory’s table for 2026', () => {
  it('every new moon, quarter and full moon of 2026 within an hour and a half', () => {
    expect(table).toHaveLength(50);
    for (const { cell, angle } of table) {
      expect(Math.abs(hoursOff(utc(cell), angle)), `${cell} (${angle}°)`).toBeLessThan(1.5);
    }
  });

  it('names and lights each phase: dark at new moon, whole at full, half at the quarters', () => {
    for (const { cell, angle } of table) {
      const m = moonAt(utc(cell));
      expect(m.phase, cell).toBe(MOON_PHASES[angle / 45].phase);
      expect(m.percent, cell).toBe([0, 50, 100, 50][angle / 90]);
    }
  });

  it('7 December 2026, evening in Athens: a waning crescent, about 1% lit (new moon on the 9th)', () => {
    const m = moonAt(Date.parse('2026-12-07T21:00:00+02:00'));
    expect(m.phase).toBe('waning-crescent');
    expect(m.percent).toBeGreaterThanOrEqual(1);
    expect(m.percent).toBeLessThanOrEqual(3);
  });

  it('most of a day either side of a main phase still bears its name; between them, the phases in between', () => {
    const full = utc('2026 Dec 24 01:28');
    const day = 86400000;
    expect(moonAt(full - 0.75 * day).phase).toBe('full');
    expect(moonAt(full + 0.75 * day).phase).toBe('full');
    expect(moonAt(full - 3 * day).phase).toBe('waxing-gibbous');
    expect(moonAt(full + 3 * day).phase).toBe('waning-gibbous');
    expect(moonPhaseIndex(MAIN_PHASE_HALF_WIDTH + 0.5)).toBe(1);
    expect(moonPhaseIndex(360 - MAIN_PHASE_HALF_WIDTH - 0.5)).toBe(7);
    expect(moonIllumination(0)).toBeCloseTo(0);
    expect(moonIllumination(180)).toBeCloseTo(1);
  });
});

describe('the hours: the widget agrees with the app', () => {
  const hours = Array.from({ length: 24 * 12 }, (_, i) => i / 12);

  it('night is exactly when the greeting says «Καλό βράδυ» and the earth is unlit', () => {
    for (const h of hours) {
      expect(isNight(h), `${h}`).toBe(greetingPart(h) === 'evening');
      if (isNight(h)) expect(daylight(h)).toBe(0);
      else if (h > 6) expect(daylight(h)).toBeGreaterThan(0);
    }
    expect(isNight(5.99)).toBe(true);
    expect(isNight(6)).toBe(false);
    expect(isNight(17.99)).toBe(false);
    expect(isNight(18)).toBe(true);
  });

  it('the phases of the day fit inside the greeting’s parts', () => {
    expect(hours.filter((h) => !isNight(h)).every((h) => dayPhase(h) !== null)).toBe(true);
    expect(hours.filter(isNight).every((h) => dayPhase(h) === null)).toBe(true);
    for (const h of hours) {
      const p = dayPhase(h);
      if (p === 'dawn' || p === 'morning') expect(greetingPart(h)).toBe('morning');
      if (p === 'noon' || p === 'afternoon' || p === 'dusk') expect(greetingPart(h)).toBe('afternoon');
    }
    expect([6, 8, 12, 14, 17].map((h) => dayPhase(h))).toEqual(['dawn', 'morning', 'noon', 'afternoon', 'dusk']);
    expect([7.99, 11.99, 13.99, 16.99].map((h) => dayPhase(h))).toEqual(['dawn', 'morning', 'noon', 'afternoon']);
    expect([sunOnArc(6), sunOnArc(12), sunOnArc(18)]).toEqual([0, 0.5, 1]);
  });

  it('the home page’s sky is the one it always was', () => {
    expect(skyGradient(0)).toBe('linear-gradient(to bottom, rgb(3, 4, 14) 0%, rgb(8, 10, 30) 50%, rgb(22, 16, 48) 100%)');
    expect(skyGradient(12)).toBe('linear-gradient(to bottom, rgb(10, 27, 51) 0%, rgb(21, 44, 78) 50%, rgb(26, 58, 107) 100%)');
    expect(skyGradient(9)).toBe('linear-gradient(to bottom, rgb(10, 23, 46) 0%, rgb(40, 38, 65) 50%, rgb(90, 66, 74) 100%)');
  });
});

describe('the Android widget keeps the same numbers (native/android/)', () => {
  const java = readFileSync('native/android/java/SkyClock.java', 'utf8');
  const art = readFileSync('native/android/java/WidgetArt.java', 'utf8');
  const colors = readFileSync('native/android/res/values/colors.xml', 'utf8');

  it('SkyClock.java: the day, its phases, the Moon’s terms', () => {
    expect(java).toMatch(/DAY_START = 6;/);
    expect(java).toMatch(/DAY_END = 18;/);
    expect(java).toContain(`DAY_PHASE_FROM = { ${DAY_PHASES.map((d) => d.from).join(', ')} }`);
    expect(java).toContain(`SYNODIC_MONTH = ${SYNODIC_MONTH}`);
    expect(java).toContain(`MAIN_PHASE_HALF_WIDTH = ${MAIN_PHASE_HALF_WIDTH}`);
    for (const t of MOON_TERMS) expect(java).toContain(`{ ${t.map((n) => (Number.isInteger(n) ? String(n) : String(n))).join(', ')} }`);
    for (const k of ['297.8501921', '445267.1114034', '357.5291092', '35999.0502909', '134.9633964', '477198.8675055', '2440587.5', '2451545.0']) {
      expect(java).toContain(k);
    }
    expect(moonElongation(0)).toBeGreaterThanOrEqual(0);
  });

  it('colors.xml: the sky at 0, 6, 12 and 18 o’clock', () => {
    const hex = (c: number[]) => `#${c.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
    for (const step of SKY_STEPS.slice(0, 4)) {
      for (const part of ['top', 'mid', 'bot'] as const) {
        expect(colors, `sky ${step.time} ${part}`).toContain(`<color name="quick_sky_${step.time}_${part}">${hex(step[part])}</color>`);
      }
    }
    expect(art).toContain('int[] times = { 0, 6, 12, 18, 24 };');
  });

  it('the names of the phases, in English and in Greek', () => {
    const en = readFileSync('native/android/res/values/quick_strings.xml', 'utf8');
    const el = readFileSync('native/android/res/values-el/quick_strings.xml', 'utf8');
    const str = (xml: string, name: string) => xml.match(new RegExp(`<string name="${name}">([^<]*)</string>`))?.[1];
    for (const d of DAY_PHASES) {
      expect(str(en, `quick_day_${d.phase}`)).toBe(d.en);
      expect(str(el, `quick_day_${d.phase}`)).toBe(d.el);
    }
    for (const m of MOON_PHASES) {
      const name = `quick_moon_${m.phase.replace(/-/g, '_')}`;
      expect(str(en, name), name).toBe(m.en);
      expect(str(el, name), name).toBe(m.el);
    }
    // In the order SkyClock numbers them.
    const widget = readFileSync('native/android/java/QuickAccessWidget.java', 'utf8');
    const order = [...widget.slice(widget.indexOf('MOON_NAMES')).matchAll(/R\.string\.quick_moon_(\w+)/g)].slice(0, 8).map((x) => x[1]);
    expect(order).toEqual(MOON_PHASES.map((m) => m.phase.replace(/-/g, '_')));
    const days = [...widget.slice(widget.indexOf('DAY_NAMES')).matchAll(/R\.string\.quick_day_(\w+)/g)].slice(0, 5).map((x) => x[1]);
    expect(days).toEqual(DAY_PHASES.map((d) => d.phase));
  });
});
