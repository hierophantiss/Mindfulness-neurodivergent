import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HERO_3D_COLORS, hexRgb, readHeroColors, rgba } from './heroColors';
import { makeStars, twinkle } from '../components/TwinkleStars';

const css = readFileSync('src/index.css', 'utf8');
/** The value index.css gives a variable (the first time it is set). */
const cssVar = (name: string) => css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();

// The Tai Chi pictures and their night: their colours come from index.css only.
const HERO_FILES = ['src/components/TaiChiHero.tsx', 'src/components/SwayingHero.tsx', 'src/components/TwinkleStars.tsx', 'src/lib/taiChi3D.ts'];

describe('the Tai Chi figure\'s colours', () => {
  it('3D: each fallback is the value index.css has', () => {
    for (const [name, fallback] of Object.values(HERO_3D_COLORS)) {
      expect(cssVar(name), name).toBe(fallback);
    }
  });

  it('3D: reads index.css, and falls back where a value is missing or not a plain colour', () => {
    const root = document.documentElement;
    root.style.setProperty('--tc3d-hoodie', '#ABCDEF');
    root.style.setProperty('--tc3d-skin', 'var(--nothing)');
    const c = readHeroColors(root);
    expect(c.hoodie).toBe('#abcdef');
    expect(c.skin).toBe('#e0a96f');
    expect(c.gold).toBe('#f0d397');
    root.style.removeProperty('--tc3d-hoodie');
    root.style.removeProperty('--tc3d-skin');
    expect(readHeroColors(null).hoodie).toBe('#3b4d3f');
  });

  it('the sign on the chest keeps its exact rainbow', () => {
    expect([1, 2, 3, 4, 5].map(i => cssVar(`--sign-rainbow-${i}`))).toEqual(['#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b']);
    expect(cssVar('--sign-glow')).toBe('#fbbf24');
  });

  it('no colour is written into the hero files, and every variable they use is in index.css', () => {
    for (const f of HERO_FILES) {
      const src = readFileSync(f, 'utf8');
      expect(src.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|\b0x[0-9a-f]{6}\b|rgba?\(\s*\d/gi), f).toBeNull();
      for (const [, name] of src.matchAll(/var\((--[\w-]+)\)/g)) expect(cssVar(name), `${f}: ${name}`).toBeTruthy();
      for (const [, name] of src.matchAll(/\['(--[\w-]+)'/g)) expect(cssVar(name), `${f}: ${name}`).toBeTruthy();
    }
  });

  it('turns a colour into channels and rgba()', () => {
    expect(hexRgb('#f0d397')).toEqual([240, 211, 151]);
    expect(rgba('#8270cd', 'A')).toBe('rgba(130,112,205,A)');
    expect(rgba('#f0d397', 0.45)).toBe('rgba(240,211,151,0.45)');
  });
});

describe('the twinkling stars', () => {
  it('are the same stars for a seed, in the sky above the earth', () => {
    const a = makeStars('taichi_stars_v2'), b = makeStars('taichi_stars_v2');
    expect(a).toEqual(b);
    expect(a).toHaveLength(45);
    for (const s of a) expect(s.cy >= 0 && s.cy <= 240 && s.cx >= 0 && s.cx <= 400).toBe(true);
    expect(makeStars('taichi_stars_v3')).not.toEqual(a);
  });

  it('twinkle as the old |sin| did: its period, where it starts, and how bright it rests', () => {
    const dot = { id: 0, cx: 0, cy: 0, r: 1, delay: 1, pulseSpeed: 2, isSparkle: false };
    const t = twinkle(dot);
    expect(t.period).toBeCloseTo(Math.PI / 2);
    expect(t.offset).toBeCloseTo(0.5);
    expect(t.still).toBeCloseTo(0.2 + 0.8 * Math.abs(Math.sin(1)));
    const cross = twinkle({ ...dot, isSparkle: true });
    expect(cross.period).toBeCloseTo((1.5 * Math.PI) / 2);
    expect(cross.still).toBeCloseTo(0.3 + 0.7 * Math.abs(Math.sin(1)));
  });

  it('the keyframes in index.css rise and fall as |sin| between the old limits', () => {
    for (const [name, low] of [['tc-twinkle-dot', 0.2], ['tc-twinkle-cross', 0.3]] as const) {
      const block = css.slice(css.indexOf(`@keyframes ${name}`)).split('}\n}')[0];
      for (const [, at, v] of block.matchAll(/([\d.]+)%[^{]*\{\s*opacity:\s*([\d.]+)/g)) {
        expect(Number(v)).toBeCloseTo(low + (1 - low) * Math.sin((Math.PI * Number(at)) / 100), 2);
      }
    }
  });
});
