import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { daylight } from './nightSky';
import { skyGradient } from './skyClock';

// index.html's one inline script: the sky of this hour while the app starts
// (src/index.css, "The sky while the app starts").
const html = readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

function run(hour: number, minute: number) {
  const props: Record<string, string> = {};
  const classes: string[] = [];
  const documentStub = {
    documentElement: {
      classList: { add: (c: string) => classes.push(c) },
      style: { setProperty: (k: string, v: string) => { props[k] = v; } },
    },
  };
  class FixedDate { getHours() { return hour; } getMinutes() { return minute; } }
  new Function('document', 'Date', scripts[0])(documentStub, FixedDate);
  return { props, classes };
}

describe('the sky while the app starts (index.html)', () => {
  it('is one small script, allowed by its hash in the site\'s security policy', () => {
    expect(scripts).toHaveLength(1);
    const hash = createHash('sha256').update(scripts[0], 'utf8').digest('base64');
    expect(readFileSync('public/_headers', 'utf8')).toContain(`script-src 'self' 'sha256-${hash}'`);
  });

  it('draws the same sky as the app at every hour, with its stars as bright', () => {
    for (let h = 0; h < 24; h++) {
      for (const m of [0, 20, 45]) {
        const { props, classes } = run(h, m);
        const t = h + m / 60;
        expect(classes).toEqual(['js-boot']);
        expect(props['--boot-sky'], `${h}:${m}`).toBe(skyGradient(t));
        expect(Number(props['--boot-stars'])).toBeCloseTo(1 - 0.85 * daylight(t), 6);
      }
    }
  });
});
