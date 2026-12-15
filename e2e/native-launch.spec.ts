import { test, expect, type Page } from '@playwright/test';
import { asReturningVisitor } from './helpers';

// The Android app opened from a long-press shortcut or the home-screen widget
// (native/android/, src/lib/launchLink.ts), with a stand-in for Capacitor's
// Android bridge: the App plugin keeps the address it was opened with
// (`appUrlOpen`, until the page listens; `getLaunchUrl`), as on the phone.
// Capacitor's own JavaScript runs on it, so this catches what the unit tests'
// plain fake could not (7/12: every button opened Home).

const SITE = 'https://neurodivergent-mindfulness.org';

async function asAndroidApp(page: Page, launchUrl = '') {
  await page.addInitScript((launch) => {
    type Cb = (e: unknown) => void;
    const listeners: Record<string, Cb[]> = {};
    const retained: Record<string, unknown[]> = { appUrlOpen: launch ? [{ url: launch }] : [] };
    const w = window as unknown as Record<string, unknown>;
    w.__widget = [];
    w.__open = (url: string) => (listeners.appUrlOpen || []).forEach((cb) => cb({ url }));
    w.androidBridge = { postMessage() { /* the calls below answer */ } };
    const header = (name: string, methods: [string, string][]) => ({ name, methods: methods.map(([n, rtype]) => ({ name: n, rtype })) });
    w.Capacitor = {
      isNativePlatform: () => true,
      getPlatform: () => 'android',
      PluginHeaders: [
        header('App', [['getLaunchUrl', 'promise'], ['addListener', 'callback'], ['removeListener', 'promise'], ['getInfo', 'promise']]),
        header('CapacitorUpdater', [['current', 'promise'], ['notifyAppReady', 'promise'], ['set', 'promise'], ['download', 'promise']]),
        header('QuickWidget', [['update', 'promise'], ['clear', 'promise']]),
      ],
      nativePromise: async (plugin: string, method: string, options: unknown) => {
        if (plugin === 'App' && method === 'getLaunchUrl') return launch ? { url: launch } : undefined;
        if (plugin === 'App' && method === 'getInfo') return { build: '141' };
        if (plugin === 'CapacitorUpdater' && method === 'current') return { bundle: { id: 'builtin' } };
        if (plugin === 'QuickWidget') (w.__widget as unknown[]).push({ method, options });
        return {};
      },
      nativeCallback: (_plugin: string, method: string, options: { eventName?: string }, cb: Cb) => {
        if (method === 'addListener' && options?.eventName) {
          const e = options.eventName;
          (listeners[e] ||= []).push(cb);
          const kept = retained[e] || [];
          retained[e] = [];
          setTimeout(() => kept.forEach((d) => cb(d)), 0);
        }
        return '1';
      },
    };
  }, launchUrl);
}

test.beforeEach(async ({ page }) => asReturningVisitor(page));

const COLD: [string, RegExp][] = [
  ['/practice/breath/sos-breath', /^\/(el\/)?practice\/breath\/sos-breath$/],
  ['/practice/microdoses', /^\/(el\/)?practice\/microdoses$/],
  ['/practice/body/axis-pause', /^\/(el\/)?practice\/body\/axis-pause$/],
  ['/chapters/3', /^\/(el\/)?chapters\/3$/],
];
for (const [path, want] of COLD) {
  test(`cold start at ${path}: its own page, not Home`, async ({ page }) => {
    await asAndroidApp(page, `${SITE}${path}`);
    await page.goto('/');
    await expect.poll(() => page.evaluate(() => location.pathname)).toMatch(want);
    // And it stays there (nothing sends it back to Home).
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => location.pathname)).toMatch(want);
  });
}

test('warm start: the app in the background, brought up by the widget, goes to the page', async ({ page }) => {
  await asAndroidApp(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.evaluate((u) => (window as unknown as { __open: (u: string) => void }).__open(u), `${SITE}/practice/microdoses`);
  await expect.poll(() => page.evaluate(() => location.pathname)).toMatch(/practice\/microdoses$/);
  await page.evaluate((u) => (window as unknown as { __open: (u: string) => void }).__open(u), `${SITE}/`);
  await expect.poll(() => page.evaluate(() => location.pathname)).toMatch(/^\/(el)?\/?$/);
});

test('the widget’s cat before any chapter: Home with the cat’s sheet open, once', async ({ page }) => {
  await asAndroidApp(page, `${SITE}/?open=cat`);
  await page.goto('/');
  await expect(page.getByRole('dialog', { name: /Συνοδός|Companion/ })).toBeVisible({ timeout: 15_000 });
  expect(await page.evaluate(() => location.pathname)).toMatch(/^\/(el)?\/?$/);
});

test('the widget’s cat: Home with «Πώς νιώθεις τώρα;» in view and focused', async ({ page }) => {
  await asAndroidApp(page, `${SITE}/?open=checkin`);
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => document.activeElement?.id), { timeout: 15_000 }).toBe('home-checkin-title');
  expect(await page.evaluate(() => location.pathname)).toMatch(/^\/(el)?\/?$/);
  await expect(page.locator('#home-checkin-title')).toBeInViewport();
  await expect(page.locator('#home-checkin-title')).toHaveText(/Πώς νιώθεις τώρα;|How do you feel right now\?/);
  // Not the cat's sheet.
  await expect(page.getByRole('dialog', { name: /Συνοδός|Companion/ })).toHaveCount(0);
});

test('the widget hears the app’s language and the last chapter opened', async ({ page }) => {
  await asAndroidApp(page);
  await page.goto('/chapters/3', { waitUntil: 'networkidle' });
  const sent = () => page.evaluate(() => (window as unknown as { __widget: { method: string; options: Record<string, unknown> }[] }).__widget);
  const lang = await page.evaluate(() => document.documentElement.lang);
  expect(['el', 'en']).toContain(lang);
  await expect.poll(async () => (await sent()).at(-1)?.options).toEqual({ lang, chapter: 3, titleEl: 'Προσοχή', titleEn: 'Attention', path: '/chapters/3' });
});

test('on the website: no shortcut handling and nothing for a widget', async ({ page }) => {
  await page.goto('/el?open=cat', { waitUntil: 'networkidle' });
  await expect(page.getByRole('dialog', { name: 'Συνοδός' })).toHaveCount(0);
});
