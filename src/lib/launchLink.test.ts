import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forgetLaunchForTests, launchPath, listenForLaunchLinks, type AppLike } from './launchLink';
import { BREATH_PATTERNS } from '../data/breathPatterns';
import { GUIDED_EXERCISES } from '../data/guidedExercises';

const SITE = 'https://neurodivergent-mindfulness.org';
const SOS = `${SITE}/practice/breath/sos-breath`;
const DOSE = `${SITE}/practice/microdoses`;
const AXIS = `${SITE}/practice/body/axis-pause`;

describe('launchPath: which addresses the app follows', () => {
  it('the three quick-access pages, without the language', () => {
    expect(launchPath(SOS)).toBe('/practice/breath/sos-breath');
    expect(launchPath(DOSE)).toBe('/practice/microdoses');
    expect(launchPath(AXIS)).toBe('/practice/body/axis-pause');
  });

  it('drops /el or /en (the app keeps the chosen language) and a trailing slash', () => {
    expect(launchPath(`${SITE}/en/practice/microdoses`)).toBe('/practice/microdoses');
    expect(launchPath(`${SITE}/el/sanctuary/`)).toBe('/sanctuary');
    expect(launchPath(`${SITE}/el`)).toBe('/');
    expect(launchPath(`${SITE}/`)).toBe('/');
    expect(launchPath(SITE)).toBe('/');
  });

  it('keeps a plain query, drops an odd one and the hash', () => {
    expect(launchPath(`${SITE}/practice?category=movement`)).toBe('/practice?category=movement');
    expect(launchPath(`${SITE}/sanctuary?track=sleep-delta#x`)).toBe('/sanctuary?track=sleep-delta');
    expect(launchPath(`${SITE}/practice?next=%2F%2Fevil.example`)).toBe('/practice');
  });

  it('never another site, scheme or a way out of the app', () => {
    for (const url of [
      'https://evil.example/practice/microdoses',
      'https://neurodivergent-mindfulness.org.evil.example/practice',
      'https://neurodivergent-mindfulness.org@evil.example/practice',
      'https://user:pw@neurodivergent-mindfulness.org/practice',
      'https://neurodivergent-mindfulness.org:8443/practice',
      'http://neurodivergent-mindfulness.org/practice',
      'javascript:alert(1)',
      'intent://practice#Intent;scheme=https;end',
      'mindfulness://practice/microdoses',
      'file:///data/data/app/index.html',
      `${SITE}//evil.example/practice`,
      `${SITE}/practice//microdoses`,
      `${SITE}/practice/%2e%2e/%2e%2e/x`,
      `${SITE}/practice/../../evil`,
      `${SITE}/Practice/Microdoses`,
    ]) {
      const p = launchPath(url);
      // Either ignored, or a path of this app that cannot leave it.
      if (p !== null) expect(p).toMatch(/^\/(?!\/)[a-z0-9/?=&_.-]*$/);
      expect(p === null || !p.includes('evil')).toBe(true);
    }
    expect(launchPath('https://evil.example/practice/microdoses')).toBeNull();
    expect(launchPath(`${SITE}//evil.example/practice`)).toBeNull();
    expect(launchPath('javascript:alert(1)')).toBeNull();
  });

  it('ignores unknown paths and anything that is not an address', () => {
    expect(launchPath(`${SITE}/wp-admin`)).toBeNull();
    expect(launchPath(`${SITE}/workbook/print`)).toBeNull();
    expect(launchPath(`${SITE}/audio/app-el-01.mp3`)).toBeNull();
    expect(launchPath('not a url')).toBeNull();
    expect(launchPath('')).toBeNull();
    expect(launchPath(undefined)).toBeNull();
    expect(launchPath(42)).toBeNull();
    expect(launchPath(`${SITE}/practice/${'a'.repeat(600)}`)).toBeNull();
  });
});

/** A stand-in for Capacitor's App plugin: an event kept until someone listens, as Capacitor does. */
function fakeApp(launchUrl?: string, { kept = true } = {}) {
  let cb: ((e: { url: string }) => void) | null = null;
  const retained: string[] = launchUrl && kept ? [launchUrl] : [];
  const removed = vi.fn();
  const app: AppLike = {
    addListener: async (_event, fn) => {
      cb = fn;
      for (const url of retained.splice(0)) fn({ url });
      return { remove: () => { removed(); cb = null; } };
    },
    getLaunchUrl: async () => (launchUrl ? { url: launchUrl } : undefined),
  };
  return {
    app,
    removed,
    /** Android brings the running app to the front with a new address. */
    open: (url: string) => cb?.({ url }),
    listening: () => cb !== null,
  };
}

const settle = () => new Promise((r) => setTimeout(r, 0));

describe('listenForLaunchLinks: cold and warm', () => {
  beforeEach(() => { sessionStorage.clear(); forgetLaunchForTests(); });
  afterEach(() => { vi.useRealTimers(); });

  it('cold start, from getLaunchUrl alone', async () => {
    const go = vi.fn();
    const stop = listenForLaunchLinks(go, fakeApp(AXIS, { kept: false }).app);
    await settle();
    expect(go.mock.calls).toEqual([['/practice/body/axis-pause']]);
    stop();
  });

  it('cold start: the page the app was opened at, once (both ways bring it)', async () => {
    const f = fakeApp(SOS);
    const go = vi.fn();
    const stop = listenForLaunchLinks(go, f.app);
    await settle();
    expect(go).toHaveBeenCalledTimes(1);
    expect(go).toHaveBeenCalledWith('/practice/breath/sos-breath');
    stop();
  });

  it('no address: the app opens as usual', async () => {
    const go = vi.fn();
    const stop = listenForLaunchLinks(go, fakeApp().app);
    await settle();
    expect(go).not.toHaveBeenCalled();
    stop();
  });

  it('warm: brought to the front with another page, it goes there', async () => {
    const f = fakeApp();
    const go = vi.fn();
    const stop = listenForLaunchLinks(go, f.app);
    await settle();
    f.open(DOSE);
    f.open(AXIS);
    expect(go.mock.calls).toEqual([['/practice/microdoses'], ['/practice/body/axis-pause']]);
    stop();
  });

  it('the same button again later opens it again; a double tap opens it once', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const f = fakeApp();
    const go = vi.fn();
    const stop = listenForLaunchLinks(go, f.app);
    await settle();
    f.open(SOS);
    f.open(SOS);
    expect(go).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + 10_000);
    f.open(SOS);
    expect(go).toHaveBeenCalledTimes(2);
    stop();
  });

  it('after the page reloads (an update), the start address is not opened again', async () => {
    const go = vi.fn();
    const stop = listenForLaunchLinks(go, fakeApp(SOS).app);
    await settle();
    stop();
    expect(go).toHaveBeenCalledTimes(1);
    // The reloaded page: Capacitor's kept event is gone, getLaunchUrl still has it.
    forgetLaunchForTests();
    const go2 = vi.fn();
    const stop2 = listenForLaunchLinks(go2, fakeApp(SOS, { kept: false }).app);
    await settle();
    expect(go2).not.toHaveBeenCalled();
    stop2();
  });

  it('unknown or outside addresses are ignored', async () => {
    const f = fakeApp('https://evil.example/practice/microdoses');
    const go = vi.fn();
    const stop = listenForLaunchLinks(go, f.app);
    await settle();
    f.open(`${SITE}/wp-admin`);
    f.open('javascript:alert(1)');
    f.open(`${SITE}//evil.example`);
    expect(go).not.toHaveBeenCalled();
    stop();
  });

  it('stops listening when the page goes (and never navigates after)', async () => {
    const f = fakeApp();
    const go = vi.fn();
    const stop = listenForLaunchLinks(go, f.app);
    await settle();
    expect(f.listening()).toBe(true);
    stop();
    expect(f.removed).toHaveBeenCalled();
    f.open(SOS);
    expect(go).not.toHaveBeenCalled();
  });

  it('stopped before it started: no listener is left behind', async () => {
    const f = fakeApp(SOS);
    const go = vi.fn();
    listenForLaunchLinks(go, f.app)();
    await settle();
    expect(go).not.toHaveBeenCalled();
    expect(f.listening()).toBe(false);
  });
});

/**
 * Capacitor's real JavaScript side (@capacitor/core, @capacitor/app), on a
 * stand-in for the Android bridge that keeps `appUrlOpen` until someone
 * listens, as the App plugin does (handleOnNewIntent, retainUntilConsumed).
 * The fake App above is a plain object; Capacitor's plugin is a Proxy that
 * answers every property, `then` too — the cause of 7/12's bug: every
 * shortcut and widget button opened Home.
 */
function fakeAndroidBridge() {
  let listeners: Array<(e: { url: string }) => void> = [];
  let launchUrl = '';
  let retained: Array<{ url: string }> = [];
  const w = window as unknown as Record<string, unknown>;
  w.androidBridge = { postMessage() { /* not used: the calls below answer */ } };
  w.Capacitor = {
    isNativePlatform: () => true,
    PluginHeaders: [{
      name: 'App',
      methods: [['getLaunchUrl', 'promise'], ['addListener', 'callback'], ['removeListener', 'promise']].map(([name, rtype]) => ({ name, rtype })),
    }],
    nativePromise: async (plugin: string, method: string) => (plugin === 'App' && method === 'getLaunchUrl' && launchUrl ? { url: launchUrl } : undefined),
    nativeCallback: (_plugin: string, method: string, _opts: unknown, cb: (e: { url: string }) => void) => {
      if (method === 'addListener') {
        listeners.push(cb);
        for (const e of retained.splice(0)) setTimeout(() => cb(e), 0);
      }
      return String(listeners.length);
    },
  };
  return {
    /** A fresh start of the app, opened with this address (or none). */
    start: (url = '') => { launchUrl = url; retained = url ? [{ url }] : []; listeners = []; },
    open: (url: string) => listeners.forEach((cb) => cb({ url })),
  };
}

describe("listenForLaunchLinks with Capacitor's own App plugin", () => {
  // One bridge for these tests: Capacitor's core keeps the one it found first.
  const bridge = fakeAndroidBridge();
  beforeEach(() => { sessionStorage.clear(); forgetLaunchForTests(); });

  it('cold start: the widget or shortcut page opens (not Home)', async () => {
    bridge.start(DOSE);
    const go = vi.fn();
    const stop = listenForLaunchLinks(go);
    await vi.waitFor(() => expect(go).toHaveBeenCalledWith('/practice/microdoses'));
    await new Promise((r) => setTimeout(r, 20));
    expect(go).toHaveBeenCalledTimes(1);
    stop();
  });

  it('warm start: brought to the front with another page, it goes there', async () => {
    bridge.start();
    const go = vi.fn();
    const stop = listenForLaunchLinks(go);
    await new Promise((r) => setTimeout(r, 20));
    bridge.open(SOS);
    expect(go.mock.calls).toEqual([['/practice/breath/sos-breath']]);
    stop();
  });
});

describe('the Android shortcuts and widget (native/android/)', () => {
  const read = (p: string) => readFileSync(`native/android/${p}`, 'utf8');
  const shortcuts = read('res/xml/shortcuts.xml');
  const widget = read('java/QuickAccessWidget.java');
  const shortcutUrls = [...shortcuts.matchAll(/android:data="([^"]+)"/g)].map((m) => m[1]);
  const widgetPaths = [...widget.matchAll(/static final String \w+ = "(\/[^"]+)"/g)].map((m) => m[1]);

  it('the shortcuts and the widget open the same three pages, which the app follows', () => {
    const paths = ['/practice/breath/sos-breath', '/practice/microdoses', '/practice/body/axis-pause'];
    expect(shortcutUrls.map(launchPath)).toEqual(paths);
    expect(widgetPaths).toEqual(paths);
    expect(widget).toContain('"https://neurodivergent-mindfulness.org"');
  });

  it('those pages exist: the SOS breath and the 1-minute axis practice', () => {
    expect(BREATH_PATTERNS.some((p) => p.id === 'sos-breath')).toBe(true);
    expect(GUIDED_EXERCISES['axis-pause']).toBeDefined();
    expect(GUIDED_EXERCISES['axis-pause'].axis).toBe('body');
    expect(GUIDED_EXERCISES['axis-pause'].duration).toBe(60);
  });

  it('every label in English and in Greek', () => {
    const names = (s: string) => [...s.matchAll(/<string name="([^"]+)"/g)].map((m) => m[1]).sort();
    const en = read('res/values/quick_strings.xml');
    const el = read('res/values-el/quick_strings.xml');
    expect(names(el)).toEqual(names(en));
    for (const ref of new Set([...`${shortcuts}${read('res/layout/quick_widget.xml')}${read('res/xml/quick_widget_info.xml')}`.matchAll(/@string\/(\w+)/g)].map((m) => m[1]))) {
      expect(names(en)).toContain(ref);
    }
    expect(en).not.toMatch(/>[^<]*[Mm]icrodose/); // "Small doses" in English
  });

  it('the colours are the app’s own (src/index.css), and no bright white', () => {
    const css = readFileSync('src/index.css', 'utf8');
    const colors = read('res/values/colors.xml');
    const rows = [...colors.matchAll(/<color name="(\w+)">#([0-9a-f]{6,8})<\/color>\s*<!-- ([a-z-]+)/g)];
    expect(rows.length).toBeGreaterThan(10);
    for (const [, name, hex, cssVar] of rows) {
      const value = css.match(new RegExp(`--${cssVar}:\\s*([^;]+);`))?.[1].trim();
      expect(value, `${name} mirrors --${cssVar}`).toBeDefined();
      if (hex.length === 6) {
        expect(value!.toLowerCase(), name).toBe(`#${hex}`);
      } else {
        // #AARRGGBB from rgb(r g b / a)
        const m = value!.match(/rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/);
        expect(m, name).not.toBeNull();
        const [r, g, b, a] = [1, 2, 3, 4].map((i) => Number(m![i]));
        const want = [Math.round(a * 255), r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');
        expect(hex, name).toBe(want);
      }
    }
    expect(colors.toLowerCase()).not.toMatch(/#(ff)?ffffff\b|#fff\b/);
  });
});
