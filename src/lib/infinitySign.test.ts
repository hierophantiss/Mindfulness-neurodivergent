import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { SIGN_RAINBOW, infinityPath, signRainbowColors } from './infinitySign';

describe('the neurodiversity sign on the chest', () => {
  afterEach(() => { for (const c of SIGN_RAINBOW) document.documentElement.style.removeProperty(c.cssVar); });

  it('its rainbow is the app\'s own colours: the fallbacks are the values in index.css', () => {
    const css = readFileSync('src/index.css', 'utf8');
    for (const { cssVar, fallback } of SIGN_RAINBOW) {
      const m = css.match(new RegExp(`${cssVar}:\\s*(#[0-9a-fA-F]{3,8})`));
      expect(m?.[1].toLowerCase(), cssVar).toBe(fallback);
    }
  });

  it('the 3D figure reads the colours from the page, and falls back where it cannot', () => {
    expect(signRainbowColors()).toEqual(SIGN_RAINBOW.map(c => c.fallback));
    document.documentElement.style.setProperty('--tint-rose-dot', '#123456');
    expect(signRainbowColors()[0]).toBe('#123456');
    expect(signRainbowColors(null)).toEqual(SIGN_RAINBOW.map(c => c.fallback));
  });

  it('the infinity is two loops crossing in the middle, the same on both sides', () => {
    const d = infinityPath(100, 50, 20, 10);
    const nums = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
    expect(Math.min(...xs)).toBe(80);
    expect(Math.max(...xs)).toBe(120);
    expect(Math.min(...ys)).toBe(40);
    expect(Math.max(...ys)).toBe(60);
    expect(d.match(/C/g)?.length).toBe(4);
    expect(d).toContain('100 50');
  });
});
