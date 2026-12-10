// The screen stays on while a practice runs (a breath, a movement, a timed
// exercise, a guided animation), so the phone's own screen timeout (often 15
// or 30 seconds) does not turn it off in the middle. Only while it runs: on
// pause, at the end, when the page is left or the app goes to the background,
// the phone may sleep again as usual. Settings → "Keep the screen on during
// practices" turns it off everywhere (on until chosen).
//
// - In a browser and the installed site: the Screen Wake Lock API. The
//   browser lets go of it by itself when the page is hidden, so it is asked
//   for again when the page shows while the practice still runs.
// - In the Android app: the app's own small plugin (native/android/java/
//   KeepAwakePlugin.java, FLAG_KEEP_SCREEN_ON on the app's window; no
//   permission needed), since Android's web view may not have the API. A copy
//   of the app from before the plugin (an update of the site's files only)
//   falls back to the API, if its web view has it.
// - Where neither exists, nothing happens. A refusal (battery saver, a
//   browser policy) is never shown on screen; it goes to Settings →
//   Diagnostics, once per page load.
//
// Several parts of a page may ask at once (a practice and a guided animation):
// the screen stays on while at least one of them runs.

import { useEffect, useSyncExternalStore } from 'react';
import { isNative } from './native';
import { readText, writeText } from './storage';
import { recordError } from './errorLog';

export const KEEP_AWAKE_KEY = 'n_mindfulness_keep_awake';
export const KEEP_AWAKE_EVENT = 'keep-awake-change';

/** The setting: on until turned off. */
export function keepAwakeOn(): boolean {
  return readText(KEEP_AWAKE_KEY) !== 'false';
}

export function setKeepAwake(on: boolean): void {
  writeText(KEEP_AWAKE_KEY, String(on));
  try { window.dispatchEvent(new Event(KEEP_AWAKE_EVENT)); } catch { /* no window */ }
}

/** The setting, kept in step wherever it is turned (for a switch). */
export function useKeepAwakeSetting(): [boolean, () => void] {
  const on = useSyncExternalStore(
    (cb) => { window.addEventListener(KEEP_AWAKE_EVENT, cb); return () => window.removeEventListener(KEEP_AWAKE_EVENT, cb); },
    keepAwakeOn,
    () => true,
  );
  return [on, () => setKeepAwake(!on)];
}

// ── The two ways to hold the screen ──

interface Holder {
  /** Holds the screen on; true if it did. */
  hold(): Promise<boolean>;
  release(): Promise<void>;
  /** Still holding (the browser may have let go by itself). */
  holding(): boolean;
}

interface WakeLockSentinelLike {
  released?: boolean;
  release(): Promise<void>;
  addEventListener?(type: 'release', cb: () => void): void;
}
interface WakeLockLike { request(type: 'screen'): Promise<WakeLockSentinelLike> }

function wakeLockApi(): WakeLockLike | null {
  const wl = typeof navigator !== 'undefined' ? (navigator as { wakeLock?: WakeLockLike }).wakeLock : undefined;
  return wl && typeof wl.request === 'function' ? wl : null;
}

function webHolder(api: WakeLockLike): Holder {
  let sentinel: WakeLockSentinelLike | null = null;
  return {
    async hold() {
      const s = await api.request('screen');
      sentinel = s;
      s.addEventListener?.('release', () => { if (sentinel === s) sentinel = null; });
      return true;
    },
    async release() {
      const s = sentinel;
      sentinel = null;
      if (s && !s.released) await s.release();
    },
    holding: () => !!sentinel && !sentinel.released,
  };
}

interface KeepAwakePlugin {
  keepAwake(): Promise<void>;
  allowSleep(): Promise<void>;
}

/**
 * The app's plugin, if this copy of the app has it. Wrapped in an object:
 * Capacitor's plugin is a Proxy that answers every property, `then` too, so
 * it must never be what a promise resolves to.
 */
async function nativePlugin(): Promise<{ plugin: KeepAwakePlugin } | null> {
  const { Capacitor, registerPlugin } = await import('@capacitor/core');
  if (!Capacitor.isPluginAvailable('KeepAwake')) return null;
  return { plugin: registerPlugin<KeepAwakePlugin>('KeepAwake') };
}

function nativeHolder(plugin: KeepAwakePlugin): Holder {
  let on = false;
  return {
    async hold() { await plugin.keepAwake(); on = true; return true; },
    async release() { on = false; await plugin.allowSleep(); },
    holding: () => on,
  };
}

/** Which way, chosen once: the app's plugin in the app, else the API, else none. */
let chosen: Promise<Holder | null> | null = null;
function holder(): Promise<Holder | null> {
  if (!chosen) {
    chosen = (async () => {
      if (isNative()) {
        try {
          const n = await nativePlugin();
          if (n) return nativeHolder(n.plugin);
        } catch (e) {
          note(e);
        }
      }
      const api = wakeLockApi();
      return api ? webHolder(api) : null;
    })();
  }
  return chosen;
}

// ── Who asks, and keeping the screen as they want it ──

const askers = new Set<object>();
let queue: Promise<void> = Promise.resolve();
let listening = false;

const noted = new Set<string>();
function note(e: unknown) {
  const key = String((e as { name?: string; message?: string })?.name ?? '') + String((e as { message?: string })?.message ?? e);
  if (noted.has(key)) return;
  noted.add(key);
  const err = e instanceof Error ? e : new Error(String(e));
  recordError('keep-awake', new Error(`keep-awake: ${err.name && err.name !== 'Error' ? err.name + ': ' : ''}${err.message}`));
}

function wanted(): boolean {
  return askers.size > 0
    && keepAwakeOn()
    && (typeof document === 'undefined' || document.visibilityState !== 'hidden');
}

/** Brings the screen in line with what is wanted now; one step at a time, so quick changes never cross. */
function sync(): Promise<void> {
  queue = queue.then(async () => {
    const h = await holder();
    if (!h) return;
    try {
      if (wanted()) {
        if (!h.holding()) await h.hold();
      } else if (h.holding()) {
        await h.release();
      }
    } catch (e) {
      note(e);
    }
  });
  return queue;
}

function listen() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  // Hidden: the browser has let go (the app's window is away). Shown again,
  // while a practice still runs: held again.
  document.addEventListener('visibilitychange', () => { void sync(); });
  window.addEventListener(KEEP_AWAKE_EVENT, () => { void sync(); });
}

/** The screen stays on while `active` is true (and the setting is on); let go when false or on unmount. */
export function useKeepAwake(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const me = {};
    askers.add(me);
    listen();
    void sync();
    return () => {
      askers.delete(me);
      void sync();
    };
  }, [active]);
}

/** For tests: once every step asked for so far has been taken. */
export function keepAwakeSettled(): Promise<void> {
  return queue;
}

/** For tests: as on a fresh start of the page. */
export function resetKeepAwakeForTests(): void {
  askers.clear();
  chosen = null;
  queue = Promise.resolve();
  noted.clear();
}
