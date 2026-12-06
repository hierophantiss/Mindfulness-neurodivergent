import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { onSkyCover, skyCovered, useCoversSky } from './skyCover';

describe('skyCover', () => {
  it('is covered while a page that covers it is shown, and told when it changes', () => {
    let told = 0;
    const off = onSkyCover(() => { told++; });
    expect(skyCovered()).toBe(false);
    const a = renderHook(() => useCoversSky());
    const b = renderHook(() => useCoversSky());
    expect(skyCovered()).toBe(true);
    a.unmount();
    expect(skyCovered()).toBe(true);
    b.unmount();
    expect(skyCovered()).toBe(false);
    expect(told).toBe(4);
    off();
  });

  it('does nothing when not active', () => {
    const h = renderHook(() => useCoversSky(false));
    expect(skyCovered()).toBe(false);
    h.unmount();
  });
});
