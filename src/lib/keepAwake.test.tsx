import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { KEEP_AWAKE_KEY, keepAwakeOn, keepAwakeSettled, resetKeepAwakeForTests, setKeepAwake, useKeepAwake } from './keepAwake';
import { ERROR_LOG_KEY, readErrors } from './errorLog';

// The app's plugin as Capacitor gives it: a Proxy that answers every
// property, `then` too (see launchLink.test.ts).
const native = vi.hoisted(() => ({
  available: true,
  keepAwake: vi.fn(async () => {}),
  allowSleep: vi.fn(async () => {}),
}));
vi.mock('@capacitor/core', () => ({
  Capacitor: { isPluginAvailable: (name: string) => name === 'KeepAwake' && native.available },
  registerPlugin: () => new Proxy({}, {
    get: (_t, prop) => (prop === 'keepAwake' ? native.keepAwake : prop === 'allowSleep' ? native.allowSleep : () => Promise.resolve()),
  }),
}));

type Sentinel = { released: boolean; release: () => Promise<void>; addEventListener: (t: string, cb: () => void) => void; fire: () => void };

/** A stand-in for navigator.wakeLock: each request gives a sentinel the "browser" can let go of. */
function fakeWakeLock() {
  const sentinels: Sentinel[] = [];
  const request = vi.fn(async (type: string) => {
    expect(type).toBe('screen');
    const listeners: Array<() => void> = [];
    const s: Sentinel = {
      released: false,
      release: vi.fn(async () => { if (!s.released) { s.released = true; listeners.forEach((f) => f()); } }),
      addEventListener: (_t, cb) => { listeners.push(cb); },
      fire: () => { s.released = true; listeners.forEach((f) => f()); },
    };
    sentinels.push(s);
    return s;
  });
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });
  const held = () => sentinels.filter((s) => !s.released).length;
  return { request, sentinels, held };
}

let visibility: DocumentVisibilityState = 'visible';
function setVisibility(v: DocumentVisibilityState) {
  visibility = v;
  document.dispatchEvent(new Event('visibilitychange'));
}

const w = window as { Capacitor?: unknown };
const settle = async () => { await act(async () => { await keepAwakeSettled(); await keepAwakeSettled(); }); };

beforeEach(() => {
  resetKeepAwakeForTests();
  localStorage.clear();
  visibility = 'visible';
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
  native.available = true;
  native.keepAwake.mockClear();
  native.allowSleep.mockClear();
});
afterEach(() => {
  cleanup();
  delete (navigator as { wakeLock?: unknown }).wakeLock;
  delete w.Capacitor;
});

describe('the setting', () => {
  it('is on until turned off, and kept', () => {
    expect(keepAwakeOn()).toBe(true);
    setKeepAwake(false);
    expect(localStorage.getItem(KEEP_AWAKE_KEY)).toBe('false');
    expect(keepAwakeOn()).toBe(false);
    setKeepAwake(true);
    expect(keepAwakeOn()).toBe(true);
  });
});

describe('useKeepAwake in a browser (Screen Wake Lock)', () => {
  it('holds the screen while active, lets go when not', async () => {
    const wl = fakeWakeLock();
    const { rerender } = renderHook(({ on }) => useKeepAwake(on), { initialProps: { on: false } });
    await settle();
    expect(wl.request).not.toHaveBeenCalled();

    rerender({ on: true });
    await settle();
    expect(wl.request).toHaveBeenCalledTimes(1);
    expect(wl.held()).toBe(1);

    rerender({ on: false }); // pause
    await settle();
    expect(wl.held()).toBe(0);
  });

  it('lets go when the page is left (unmount)', async () => {
    const wl = fakeWakeLock();
    const { unmount } = renderHook(() => useKeepAwake(true));
    await settle();
    expect(wl.held()).toBe(1);
    unmount();
    await settle();
    expect(wl.held()).toBe(0);
  });

  it('asks again when the page shows again while still active', async () => {
    const wl = fakeWakeLock();
    renderHook(() => useKeepAwake(true));
    await settle();
    expect(wl.request).toHaveBeenCalledTimes(1);

    // Hidden: the browser lets go by itself; nothing is asked while hidden.
    wl.sentinels[0].fire();
    setVisibility('hidden');
    await settle();
    expect(wl.request).toHaveBeenCalledTimes(1);

    setVisibility('visible');
    await settle();
    expect(wl.request).toHaveBeenCalledTimes(2);
    expect(wl.held()).toBe(1);
  });

  it('does nothing with the setting off, and follows it when turned', async () => {
    const wl = fakeWakeLock();
    setKeepAwake(false);
    renderHook(() => useKeepAwake(true));
    await settle();
    expect(wl.request).not.toHaveBeenCalled();

    act(() => setKeepAwake(true));
    await settle();
    expect(wl.held()).toBe(1);

    act(() => setKeepAwake(false));
    await settle();
    expect(wl.held()).toBe(0);
  });

  it('stays on while any one of two still runs', async () => {
    const wl = fakeWakeLock();
    const a = renderHook(({ on }) => useKeepAwake(on), { initialProps: { on: true } });
    const b = renderHook(({ on }) => useKeepAwake(on), { initialProps: { on: true } });
    await settle();
    expect(wl.held()).toBe(1);
    a.rerender({ on: false });
    await settle();
    expect(wl.held()).toBe(1);
    b.unmount();
    await settle();
    expect(wl.held()).toBe(0);
  });

  it('quick start-pause-start never leaves two held, nor one held after the end', async () => {
    const wl = fakeWakeLock();
    const { rerender } = renderHook(({ on }) => useKeepAwake(on), { initialProps: { on: true } });
    rerender({ on: false });
    rerender({ on: true });
    rerender({ on: false });
    await settle();
    expect(wl.held()).toBe(0);
    rerender({ on: true });
    await settle();
    expect(wl.held()).toBe(1);
  });

  it('a refusal (battery saver) throws nothing and is noted once in Diagnostics', async () => {
    const refused = Object.assign(new Error('Wake Lock permission request denied'), { name: 'NotAllowedError' });
    const request = vi.fn(async () => { throw refused; });
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });
    const { rerender } = renderHook(({ on }) => useKeepAwake(on), { initialProps: { on: true } });
    await settle();
    rerender({ on: false });
    await settle();
    rerender({ on: true }); // started again: asked again
    await settle();
    expect(request).toHaveBeenCalledTimes(2);
    const errors = readErrors();
    expect(errors).toHaveLength(1);
    expect(errors[0].kind).toBe('keep-awake');
    expect(errors[0].msg).toContain('NotAllowedError');
    expect(errors[0].count).toBe(1);
  });

  it('where there is no way to hold the screen, nothing happens and nothing is noted', async () => {
    const { rerender, unmount } = renderHook(({ on }) => useKeepAwake(on), { initialProps: { on: true } });
    await settle();
    rerender({ on: false });
    await settle();
    unmount();
    await settle();
    expect(localStorage.getItem(ERROR_LOG_KEY)).toBeNull();
  });
});

describe('useKeepAwake in the Android app', () => {
  it('uses the app’s plugin, not the browser’s API', async () => {
    w.Capacitor = { isNativePlatform: () => true };
    const wl = fakeWakeLock();
    const { rerender, unmount } = renderHook(({ on }) => useKeepAwake(on), { initialProps: { on: true } });
    await settle();
    expect(native.keepAwake).toHaveBeenCalledTimes(1);
    expect(wl.request).not.toHaveBeenCalled();

    rerender({ on: false });
    await settle();
    expect(native.allowSleep).toHaveBeenCalledTimes(1);

    rerender({ on: true });
    await settle();
    expect(native.keepAwake).toHaveBeenCalledTimes(2);
    unmount();
    await settle();
    expect(native.allowSleep).toHaveBeenCalledTimes(2);
  });

  it('lets go in the background and holds again on return', async () => {
    w.Capacitor = { isNativePlatform: () => true };
    renderHook(() => useKeepAwake(true));
    await settle();
    setVisibility('hidden');
    await settle();
    expect(native.allowSleep).toHaveBeenCalledTimes(1);
    setVisibility('visible');
    await settle();
    expect(native.keepAwake).toHaveBeenCalledTimes(2);
  });

  it('a copy of the app without the plugin falls back to the browser’s API', async () => {
    w.Capacitor = { isNativePlatform: () => true };
    native.available = false;
    const wl = fakeWakeLock();
    renderHook(() => useKeepAwake(true));
    await settle();
    expect(native.keepAwake).not.toHaveBeenCalled();
    expect(wl.held()).toBe(1);
  });
});
