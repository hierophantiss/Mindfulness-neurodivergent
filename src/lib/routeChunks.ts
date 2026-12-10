// The pages' code, each in its own piece (App.tsx loads a page's piece the
// first time it is opened). A page change used to wait for its piece to come
// over the network and be read before the new page could even start to fade
// in; on a slow phone that was a third of a second or more on every first
// visit to a page. So the pieces of the places one goes to next are fetched
// ahead, quietly, when the phone has nothing else to do:
// - the main places (the bottom bar, the Sanctuary, Settings), a few seconds
//   after the first page has settled, one at a time, in idle moments;
// - the place a finger is on (a link or a button being pressed, or a mouse
//   over it), at once: a tap takes about a tenth of a second from touch to
//   click, so the piece is often there before the click.
// Nothing changes on the screen; a piece that fails to come is simply loaded
// again when its page opens (App.tsx, lazyWithReload).
import { skyCovered } from './skyCover';
import { pageTurnLeft } from './pageTurn';

type Loader = () => Promise<unknown>;

/** Each page's piece. App.tsx makes its lazy pages from these, so a piece fetched ahead is the one the page uses. */
export const ROUTE_CHUNKS = {
  Dashboard: () => import('../pages/Dashboard'),
  Chapters: () => import('../pages/Chapters'),
  ChapterDetail: () => import('../pages/ChapterDetail'),
  Program: () => import('../pages/Program'),
  ProgramWeek: () => import('../pages/ProgramWeek'),
  Practice: () => import('../pages/Practice'),
  PracticeMicrodoses: () => import('../pages/PracticeMicrodoses'),
  BreathRoute: () => import('../pages/BreathRoute'),
  PracticeSection: () => import('../components/PracticeSection'),
  PracticeSwaying: () => import('../pages/PracticeSwaying'),
  GenericExercise: () => import('../pages/GenericExercise'),
  Journal: () => import('../pages/Journal'),
  Faq: () => import('../pages/Faq'),
  Privacy: () => import('../pages/Privacy'),
  Accessibility: () => import('../pages/Accessibility'),
  Cards: () => import('../pages/Cards'),
  Install: () => import('../pages/Install'),
  Method: () => import('../pages/Method'),
  Methodology: () => import('../pages/Methodology'),
  Glossary: () => import('../pages/Glossary'),
  About: () => import('../pages/About'),
  RabbitHole: () => import('../pages/RabbitHole'),
  Sanctuary: () => import('../pages/Sanctuary'),
  Settings: () => import('../pages/Settings'),
} satisfies Record<string, Loader>;

export type RouteChunk = keyof typeof ROUTE_CHUNKS;

/** Which page's piece an address inside the app needs ("/el/practice?x" → Practice), or null. */
export function chunkForPath(href: string): RouteChunk | null {
  let path = href;
  try {
    const url = new URL(href, 'http://app.local/');
    if (url.host !== 'app.local' && typeof location !== 'undefined' && url.host !== location.host) return null;
    path = url.pathname;
  } catch {
    return null;
  }
  path = path.replace(/^\/(el|en)(?=\/|$)/, '').replace(/\/+$/, '') || '/';
  const exact: Record<string, RouteChunk> = {
    '/': 'Dashboard', '/dashboard': 'Dashboard', '/chapters': 'Chapters', '/program': 'Program',
    '/practice': 'Practice', '/practice/microdoses': 'PracticeMicrodoses', '/practice/grounding': 'PracticeSection',
    '/practice/swaying': 'PracticeSwaying', '/journal': 'Journal', '/faq': 'Faq', '/privacy': 'Privacy',
    '/accessibility': 'Accessibility', '/cards': 'Cards', '/install': 'Install', '/method': 'Method',
    '/methodology': 'Methodology', '/glossary': 'Glossary', '/about': 'About', '/rabbithole': 'RabbitHole',
    '/sanctuary': 'Sanctuary', '/settings': 'Settings',
  };
  if (exact[path]) return exact[path];
  if (/^\/chapters\/[^/]+$/.test(path)) return 'ChapterDetail';
  if (/^\/program\/week\/[^/]+$/.test(path)) return 'ProgramWeek';
  if (/^\/practice\/breath\/[^/]+$/.test(path)) return 'BreathRoute';
  if (/^\/practice\/[^/]+\/[^/]+$/.test(path)) return 'GenericExercise';
  if (/^\/rabbithole\/[^/]+$/.test(path)) return 'RabbitHole';
  return null;
}

const asked = new Set<RouteChunk>();
const ready = new Map<RouteChunk, unknown>();
const coming = new Map<RouteChunk, Promise<unknown>>();

/** Loads a page's piece (once at a time); remembers it when it has come. */
export function loadChunk(name: RouteChunk): Promise<unknown> {
  let p = coming.get(name);
  if (!p) {
    p = ROUTE_CHUNKS[name]().then(
      (m) => { ready.set(name, m); return m; },
      (err) => { coming.delete(name); throw err; },
    );
    coming.set(name, p);
  }
  return p;
}

/** A page's piece, if it has already come (else undefined). */
export function chunkIfReady(name: RouteChunk): unknown {
  return ready.get(name);
}

/** Fetches a page's piece ahead (once). Never throws. */
export function prefetchChunk(name: RouteChunk | null) {
  if (!name || asked.has(name)) return;
  asked.add(name);
  // A piece that fails (offline, an old version) is asked for again when its page opens.
  loadChunk(name).catch(() => { asked.delete(name); });
}

/** Fetches ahead the piece of the page an address leads to. */
export function prefetchPath(href: string | null | undefined) {
  if (href) prefetchChunk(chunkForPath(href));
}

// The bottom bar's places (small pieces) first, then the next step from the
// page that is open, then the menu's two places.
const MAIN: RouteChunk[] = ['Practice', 'Dashboard', 'Chapters', 'Journal'];
const MORE: RouteChunk[] = ['Sanctuary', 'Settings'];
// And from some pages, the next step: a practice from the practice list or home,
// a chapter from the book or home (its text is the largest piece of all).
const NEXT: Partial<Record<RouteChunk, RouteChunk[]>> = {
  Dashboard: ['BreathRoute', 'ChapterDetail'],
  Practice: ['BreathRoute', 'PracticeMicrodoses'],
  Chapters: ['ChapterDetail'],
  ChapterDetail: ['Chapters'],
  BreathRoute: ['Practice'],
};

type IdleFn = (cb: () => void, o?: { timeout: number }) => number;

function saveData(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (c.saveData === true || /(^|-)2g$/.test(c.effectiveType || ''));
}

let started = false;
let queue: RouteChunk[] = [];
let timer = 0;

function pump() {
  timer = 0;
  // Offline without a stored copy of the app, nothing can come: wait for the next page.
  if (!navigator.onLine && !navigator.serviceWorker?.controller) return;
  // Not while a practice fills the screen with its own moving stage.
  if (skyCovered()) { timer = window.setTimeout(pump, 5000); return; }
  const next = queue.find((n) => !asked.has(n));
  if (!next) return;
  const idle = (window as Window & { requestIdleCallback?: IdleFn }).requestIdleCallback;
  const go = () => {
    // Not in the middle of a page change: reading a piece then would hold up the fade.
    const turning = pageTurnLeft();
    if (turning > 0) { timer = window.setTimeout(pump, turning + 300); return; }
    prefetchChunk(next);
    // One piece at a time, with a pause between them for anything the person does.
    timer = window.setTimeout(pump, 700);
  };
  if (idle) idle(go, { timeout: 4000 });
  else timer = window.setTimeout(go, 300);
}

/**
 * The app has shown a page (`current`: its piece): from a few seconds after
 * the first one, the pieces of the likely next places are fetched ahead.
 */
export function prefetchLikelyAfter(current: RouteChunk | null) {
  if (typeof window === 'undefined' || saveData()) return;
  const wanted = [...MAIN, ...(current ? NEXT[current] ?? [] : []), ...MORE].filter((n) => n !== current);
  queue = [...new Set([...wanted, ...queue])];
  if (timer) return;
  if (!started) {
    started = true;
    const begin = () => { timer = window.setTimeout(pump, 2500); };
    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin, { once: true });
    return;
  }
  timer = window.setTimeout(pump, 1200);
}

/**
 * A finger on a link (or a mouse over it, or the keyboard on it): its page's
 * piece is fetched at once. Listens on the whole document, once.
 */
export function prefetchOnIntent() {
  if (typeof document === 'undefined') return () => {};
  const onIntent = (e: Event) => {
    // A link, or a button that opens a page and says which (data-prefetch).
    const a = (e.target as Element | null)?.closest?.('[data-prefetch], a[href]');
    if (a) prefetchPath(a.getAttribute('data-prefetch') ?? a.getAttribute('href'));
  };
  const opts = { capture: true, passive: true } as const;
  document.addEventListener('pointerdown', onIntent, opts);
  document.addEventListener('mouseover', onIntent, opts);
  document.addEventListener('focusin', onIntent, opts);
  return () => {
    document.removeEventListener('pointerdown', onIntent, opts);
    document.removeEventListener('mouseover', onIntent, opts);
    document.removeEventListener('focusin', onIntent, opts);
  };
}
