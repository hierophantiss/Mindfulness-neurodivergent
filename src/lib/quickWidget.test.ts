import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const update = vi.fn(async () => {});
const clear = vi.fn(async () => {});
vi.mock('@capacitor/core', () => ({
  // As Capacitor's own: a Proxy that answers every property, `then` too.
  registerPlugin: () => new Proxy({}, {
    get: (_t, prop) => (prop === 'update' ? update : prop === 'clear' ? clear : () => Promise.reject(new Error(`"QuickWidget.${String(prop)}()" is not implemented on android`))),
  }),
}));

import { forgetSentForTests, forgetWidget, lastOpenedChapter, tellWidget, widgetState } from './quickWidget';

const native = (on: boolean) => {
  const w = window as unknown as { Capacitor?: unknown };
  if (on) w.Capacitor = { isNativePlatform: () => true };
  else delete w.Capacitor;
};

const progress = (visits: Record<number, string>) =>
  Object.fromEntries(Object.entries(visits).map(([n, at]) => [n, { scrollPct: 0.2, timeSpent: 0, lastVisit: at, completed: false, visits: 1 }]));

describe('what the widget shows', () => {
  it('the chapter opened last: the newest visit, else the one noted last, else none', () => {
    expect(lastOpenedChapter(null)).toBe(0);
    expect(lastOpenedChapter({ chapterProgress: {}, lastChapter: null })).toBe(0);
    expect(lastOpenedChapter({ chapterProgress: {}, lastChapter: 4 })).toBe(4);
    expect(lastOpenedChapter({ chapterProgress: progress({ 1: '2026-12-01T10:00:00Z', 3: '2026-12-06T09:00:00Z', 2: '2026-12-05T09:00:00Z' }), lastChapter: 2 })).toBe(3);
    // Never a chapter the book does not have.
    expect(lastOpenedChapter({ chapterProgress: {}, lastChapter: 42 })).toBe(0);
  });

  it('its number and both titles, and the chapter as the place to go (it opens at the page left)', () => {
    const data = { chapterProgress: progress({ 3: '2026-12-06T09:00:00Z' }), lastChapter: 3 };
    expect(widgetState('el', data)).toEqual({ lang: 'el', chapter: 3, titleEl: 'Προσοχή', titleEn: 'Attention', path: '/chapters/3' });
    expect(widgetState('en', data).lang).toBe('en');
    expect(widgetState('xx', null)).toEqual({ lang: 'el', chapter: 0, titleEl: '', titleEn: '', path: '' });
  });
});

describe('handing it to the widget', () => {
  beforeEach(() => { update.mockClear(); clear.mockClear(); forgetSentForTests(); });
  afterEach(() => native(false));

  it('on the website: nothing at all', async () => {
    native(false);
    await tellWidget(widgetState('el', null));
    await forgetWidget();
    expect(update).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
  });

  it('in the app: once per change (Capacitor’s plugin is never passed through a promise)', async () => {
    native(true);
    const s = widgetState('el', { chapterProgress: {}, lastChapter: 2 });
    await tellWidget(s);
    await tellWidget({ ...s });
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(s);
    await tellWidget({ ...s, lang: 'en' });
    expect(update).toHaveBeenCalledTimes(2);
  });

  it('"Delete all data" clears the widget’s copy, and the next state is sent again', async () => {
    native(true);
    const s = widgetState('el', null);
    await tellWidget(s);
    await forgetWidget();
    expect(clear).toHaveBeenCalledTimes(1);
    await tellWidget(s);
    expect(update).toHaveBeenCalledTimes(2);
  });
});
