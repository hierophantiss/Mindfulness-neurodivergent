import { describe, expect, it } from 'vitest';
import { chestGlow, circleLook, type MeditatorBreath } from './meditatorLook';

const PHASES: MeditatorBreath[] = ['inhale', 'hold', 'exhale', 'rest', 'idle'];

// The figure's earlier inline logic, kept here to show the helper gives the same.
function before(breathPhase: MeditatorBreath, reduceMotion: boolean) {
  const isInhale = breathPhase === 'inhale';
  const isExhale = breathPhase === 'exhale';
  const targetCircleScale = isInhale ? 1.08 : isExhale ? 0.92 : (breathPhase === 'hold' ? 1.08 : (breathPhase === 'rest' ? 0.92 : 1.0));
  const targetCircleOpacity = reduceMotion ? (isInhale ? 0.9 : isExhale ? 0.5 : (breathPhase === 'hold' ? 0.9 : 0.5)) : 1;
  const targetChestGlow = isInhale ? 1 : isExhale ? 0.2 : (breathPhase === 'hold' ? 1 : 0.2);
  const circle = !reduceMotion ? { scale: targetCircleScale, opacity: 1 } : { scale: 1, opacity: targetCircleOpacity };
  return { circle, glow: targetChestGlow };
}

describe('the meditator with the breath', () => {
  it('its circle: as before, in every phase, with and without less motion', () => {
    for (const phase of PHASES) {
      for (const reduce of [false, true]) {
        expect(circleLook(phase, reduce), `${phase}, less motion ${reduce}`).toEqual(before(phase, reduce).circle);
      }
    }
  });

  it('its circle: wider when full, narrower when empty; with less motion only brighter or dimmer', () => {
    expect(circleLook('inhale', false)).toEqual({ scale: 1.08, opacity: 1 });
    expect(circleLook('rest', false)).toEqual({ scale: 0.92, opacity: 1 });
    expect(circleLook('idle', false)).toEqual({ scale: 1, opacity: 1 });
    expect(circleLook('hold', true)).toEqual({ scale: 1, opacity: 0.9 });
    expect(circleLook('exhale', true)).toEqual({ scale: 1, opacity: 0.5 });
    expect(circleLook('idle', true)).toEqual({ scale: 1, opacity: 0.5 });
  });

  it('the sign on the chest glows with a full breath, as before', () => {
    for (const phase of PHASES) expect(chestGlow(phase), phase).toBe(before(phase, false).glow);
    expect(chestGlow('inhale')).toBe(1);
    expect(chestGlow('exhale')).toBe(0.2);
  });
});
