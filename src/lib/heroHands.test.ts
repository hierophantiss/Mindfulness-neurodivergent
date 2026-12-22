import { describe, expect, it } from 'vitest';
import { footShape, handShape, type Shape } from './heroHands';
import { foldAt, foldPixels } from './heroCloth';

const volume = ({ pos, index }: Shape) => {
  let v = 0;
  const p = (i: number) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [p(index[i]), p(index[i + 1]), p(index[i + 2])];
    v += (a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
  }
  return v;
};
const span = ({ pos }: Shape, axis: number) => {
  const v = Array.from(pos).filter((_, i) => i % 3 === axis);
  return [Math.min(...v), Math.max(...v)];
};

describe('the bare hands and feet of the 3D figure', () => {
  it('open and at rest have the same points, so one can turn into the other', () => {
    for (const side of [-1, 1]) {
      const open = handShape(side, 0), rest = handShape(side, 1);
      expect(rest.pos.length).toBe(open.pos.length);
      expect(rest.index).toEqual(open.index);
      expect([...open.pos, ...rest.pos].every(Number.isFinite)).toBe(true);
    }
  });

  it('left and right mirror each other, both seen from outside', () => {
    const l = handShape(1, 0.5), r = handShape(-1, 0.5);
    expect(volume(l)).toBeGreaterThan(0);
    expect(volume(r)).toBeCloseTo(volume(l), 8);
    expect(span(l, 0)[1]).toBeCloseTo(-span(r, 0)[0], 5);
    expect(volume(footShape(1))).toBeGreaterThan(0);
  });

  it('at rest the fingers bend towards the palm and the hand is shorter', () => {
    const open = handShape(1, 0), rest = handShape(1, 1);
    expect(span(rest, 1)[1]).toBeLessThan(span(open, 1)[1]);
    expect(span(rest, 2)[1]).toBeGreaterThan(span(open, 2)[1] + 0.01);
  });

  it('the foot stands on the ground', () => {
    const [low, high] = span(footShape(1), 1);
    expect(low).toBeGreaterThan(-0.003);
    expect(high).toBeLessThan(0.09);
  });
});

describe('the folds of the cloth', () => {
  it('meet themselves round the trunk', () => {
    for (const v of [0, 0.2, 0.5, 0.8, 1]) expect(foldAt('torso', 1, v)).toBeCloseTo(foldAt('torso', 0, v), 6);
  });
  it('are plain greys, never clipped flat', () => {
    for (const kind of ['torso', 'sleeve', 'leg'] as const) {
      const px = foldPixels(kind, 32, 32);
      expect(px.length).toBe(32 * 32 * 4);
      expect(new Set(px).size).toBeGreaterThan(20);
    }
  });
});
