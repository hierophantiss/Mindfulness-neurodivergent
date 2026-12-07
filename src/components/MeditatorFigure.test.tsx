import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';

// Each drawing of a figure asks for the setting once: that counts its renders.
const seen = vi.hoisted(() => ({ renders: 0 }));
vi.mock('../hooks/useAccessibility', () => ({ useAccessibility: () => { seen.renders++; return { reduceMotion: false }; } }));

import { MeditatorFigure } from './MeditatorFigure';
import { BreathingHero } from './BreathingHero';
import { createTickStore, LiveTick } from '../lib/breathTick';

const css = readFileSync('src/index.css', 'utf8');
/** The value index.css gives a variable (the first time it is set). */
const cssVar = (name: string) => css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();

afterEach(cleanup);

describe('the meditator', () => {
  it('several on a page: each has its own ids, and each url(#…) finds its own', () => {
    const { container } = render(<>
      <MeditatorFigure focus="body" bare />
      <MeditatorFigure focus="breath" bare small />
      <MeditatorFigure showAxisSymbols="none" ninja bare small />
    </>);
    const ids = Array.from(container.querySelectorAll('[id]')).map(el => el.id);
    expect(ids.length).toBeGreaterThan(30);
    expect(new Set(ids).size).toBe(ids.length);
    for (const svg of Array.from(container.querySelectorAll('svg'))) {
      const refs = Array.from(svg.querySelectorAll('*')).flatMap(el =>
        ['fill', 'stroke', 'filter', 'clip-path'].map(a => el.getAttribute(a)?.match(/^url\(#(.+)\)$/)?.[1]).filter(Boolean) as string[]);
      expect(refs.length).toBeGreaterThan(0);
      for (const id of refs) expect(svg.querySelector(`[id="${id}"]`), id).not.toBeNull();
    }
  });

  it('in a breath, draws again only when the phase changes, not on every frame', () => {
    const store = createTickStore();
    const hero = (phase: 'inhale' | 'exhale') => (
      <LiveTick store={store}>{({ pos, prog }) => (
        <BreathingHero phaseIdx={phase === 'inhale' ? 0 : 1} isInhale={phase === 'inhale'} isExhale={phase === 'exhale'} isHold={false}
          durationMs={5000} armPos={pos} progress={prog} />
      )}</LiveTick>
    );
    seen.renders = 0;
    const { rerender } = render(hero('inhale'));
    expect(seen.renders).toBe(2); // the glass and the figure
    for (let f = 1; f <= 60; f++) act(() => store.set(f / 60, f / 60));
    expect(seen.renders, 'only the glass, 60 times').toBe(2 + 60);
    rerender(hero('exhale'));
    expect(seen.renders, 'the new phase: the glass and the figure').toBe(2 + 60 + 2);
  });

  it('takes its colours (and the glass\'s) from index.css only, with the values they always had', () => {
    for (const f of ['src/components/MeditatorFigure.tsx', 'src/components/BreathingHero.tsx']) {
      const src = readFileSync(f, 'utf8');
      expect(src.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\(\s*\d/gi), f).toBeNull();
      for (const [, name] of src.matchAll(/var\((--[\w-]+)\)/g)) expect(cssVar(name), `${f}: ${name}`).toBeTruthy();
    }
    const was: Record<string, string> = {
      '--breath-phase-inhale': '#7dd3fc', '--breath-phase-pause': '#fcd34d', '--breath-phase-exhale': '#5eead4', '--breath-glass': '#7ca7d6',
      '--med-axis-body': '#d4b37f', '--med-axis-breath': '#7ca7d6', '--med-axis-attention': '#e89e6f', '--med-axis-space': '#a78bfa',
      '--med-gravity-light': '#fef08a', '--med-gravity-warm': '#f97316', '--med-gravity-core': '#ef4444', '--med-gravity-line': '#e0473a',
      '--med-gold': '#f5c451', '--med-gold-deep': '#e8a13a', '--med-beam-top': '#ffe89a', '--med-beam': '#ffe08a',
      '--med-earth': '#123b45', '--med-earth-warm': '#f0c14b', '--med-earth-warm-deep': '#c98a2e', '--med-land': '#c99a3a',
      '--med-hoodie-top': '#36463a', '--med-hoodie-bottom': '#2a372d', '--med-hoodie-low-top': '#2e3c31', '--med-hoodie-low-bottom': '#222d25', '--med-hood-inner': '#1b241d',
      '--med-ninja-top': '#23272e', '--med-ninja-bottom': '#15181d', '--med-ninja-low-top': '#1c2026', '--med-ninja-low-bottom': '#111317', '--med-ninja-hood-inner': '#0e1013',
      '--med-ninja-mask': '#15181d', '--med-ninja-seam': '#2a2f37', '--med-ninja-eye': '#f5e6c8',
      '--med-skin': '#dcaa7b', '--med-skin-foot': '#d9a777', '--med-skin-shade': '#c9966a', '--med-line': '#141a15', '--med-shadow': '#0c121e',
    };
    for (const [name, hex] of Object.entries(was)) expect(cssVar(name), name).toBe(hex);
    expect(cssVar('--breath-air-out')).toBe('var(--breath-phase-exhale)');
  });

  it('the sign on the chest keeps its exact rainbow, left to right', () => {
    expect([1, 2, 3, 4, 5, 6].map(i => cssVar(`--med-sign-${i}`))).toEqual(['#ef4444', '#f97316', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6']);
  });
});
