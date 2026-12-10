// What the Android home-screen widget shows from the app (native/android/):
// the app's language, and the last chapter the person opened, under the cat
// («Κεφ. 3 · Προσοχή»; a tap opens it where they left off). The widget is
// native and cannot read the app's storage, so the app hands it these few
// things through the app's own small plugin (QuickWidgetPlugin.java), which
// keeps them in the app's private storage on the phone and redraws the widget.
// Nothing leaves the phone. On the website this does nothing.
//
// Light: only the chapter names (data/chapterTitles.ts), never the chapters.

import { CHAPTER_TITLES } from '../data/chapterTitles';
import type { CompanionData } from '../data/types';
import { isNative } from './native';
import { recordError } from './errorLog';

export interface WidgetState {
  lang: 'el' | 'en';
  /** The last chapter opened, or 0 for none yet. */
  chapter: number;
  titleEl: string;
  titleEn: string;
  /** Where the cat's tap goes: the chapter, which opens at the page they left (pages/ChapterDetail.tsx). */
  path: string;
}

/**
 * The chapter last opened: the one with the newest visit, else the one the
 * app noted last (the same as the home page's "Continue", lib/readingSpot.ts).
 */
export function lastOpenedChapter(data: Pick<CompanionData, 'chapterProgress' | 'lastChapter'> | null | undefined): number {
  if (!data) return 0;
  let num = 0;
  let at = '';
  for (const [k, p] of Object.entries(data.chapterProgress || {})) {
    const t = p?.lastVisit || '';
    if (t > at) { at = t; num = Number(k); }
  }
  if (!num && typeof data.lastChapter === 'number') num = data.lastChapter;
  return Number.isInteger(num) && CHAPTER_TITLES.el[num] ? num : 0;
}

/** What the widget should show for this language and these readings. */
export function widgetState(lang: string, data: Pick<CompanionData, 'chapterProgress' | 'lastChapter'> | null | undefined): WidgetState {
  const chapter = lastOpenedChapter(data);
  return {
    lang: lang === 'en' ? 'en' : 'el',
    chapter,
    titleEl: chapter ? CHAPTER_TITLES.el[chapter] : '',
    titleEn: chapter ? CHAPTER_TITLES.en[chapter] : '',
    path: chapter ? `/chapters/${chapter}` : '',
  };
}

interface QuickWidgetPlugin {
  update(state: WidgetState): Promise<void>;
  clear(): Promise<void>;
}

let plugin: QuickWidgetPlugin | null = null;
async function quickWidget(): Promise<QuickWidgetPlugin> {
  // Kept in a variable, never returned through a promise as it is: Capacitor's
  // plugins answer every property, `then` too (see lib/launchLink.ts).
  if (!plugin) plugin = (await import('@capacitor/core')).registerPlugin<QuickWidgetPlugin>('QuickWidget');
  return { update: (s) => plugin!.update(s), clear: () => plugin!.clear() };
}

let sent = '';

/** Hands the widget what it shows, when it changed. Only in the Android app. */
export async function tellWidget(state: WidgetState): Promise<void> {
  if (!isNative()) return;
  const key = JSON.stringify(state);
  if (key === sent) return;
  sent = key;
  try {
    await (await quickWidget()).update(state);
  } catch (e) {
    sent = '';
    recordError('widget', e);
  }
}

/** "Delete all data": the widget's copy goes too (the cat asks «Πώς νιώθεις;» again). */
export async function forgetWidget(): Promise<void> {
  if (!isNative()) return;
  sent = '';
  try {
    await (await quickWidget()).clear();
  } catch (e) {
    recordError('widget', e);
  }
}

/** For the tests. */
export function forgetSentForTests() { sent = ''; plugin = null; }
