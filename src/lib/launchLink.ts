// The Android app opened at a page: from a long-press shortcut on its icon
// (SOS, Small dose, Axis 1′) or from the home-screen widget (native/android/:
// the time of day → Home, Small dose, the cat → Home at «Πώς νιώθεις τώρα;»:
// `/?open=checkin`; or, by its switch, the last chapter, or Home with the
// cat's sheet open: `/?open=cat`). Each one opens the app with the site's own address of
// that page, without /el or /en, so the page shows in the language the person
// chose in the app. Only addresses of this site, and only the app's own
// sections, are followed; anything else is ignored and the app opens as usual.
//
// Cold start (the app was closed): Capacitor hands over the address once the
// page listens (`appUrlOpen`, kept for it until then), and `getLaunchUrl` has
// it too. Warm (the app was in the background): Android brings it to the
// front and the same `appUrlOpen` comes. Loaded only inside the app.

import { SITE } from './native';
import { recordError } from './errorLog';

const HOST = new URL(SITE).hostname;

/** The app's sections (src/App.tsx): the first part of a path it may open. */
const SECTIONS = new Set([
  '', 'method', 'methodology', 'glossary', 'about', 'rabbithole', 'chapters', 'program',
  'practice', 'journal', 'sanctuary', 'settings', 'faq', 'privacy', 'accessibility', 'cards', 'install',
]);

const SAFE_PATH = /^(\/[a-z0-9-]+)*$/;
const SAFE_QUERY = /^\?[a-z0-9_-]+=[a-z0-9_.-]*(&[a-z0-9_-]+=[a-z0-9_.-]*)*$/i;

/**
 * The page inside the app for an address it was opened with, as a path
 * without the language (e.g. `/practice/breath/sos-breath`), or null when the
 * address is not one of this site's pages (another host, another scheme, an
 * odd path). Never a path that could lead outside the app.
 */
export function launchPath(url: unknown): string | null {
  if (typeof url !== 'string' || url.length > 500) return null;
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (u.protocol !== 'https:' || u.hostname !== HOST || u.port || u.username || u.password) return null;
  let path = u.pathname.replace(/^\/(el|en)(?=\/|$)/, '');
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  if (path === '/') path = '';
  if (!SAFE_PATH.test(path) || !SECTIONS.has(path.split('/')[1] ?? '')) return null;
  const query = u.search && SAFE_QUERY.test(u.search) ? u.search : '';
  return (path || '/') + query;
}

export interface LaunchTarget {
  to: string;
  /** Home with the cat's sheet open (`/?open=cat`). */
  cat: boolean;
  /** Home with «Πώς νιώθεις τώρα;» in view and focused (`/?open=checkin`, the widget's cat). */
  checkin: boolean;
}

/** Where a launch path goes, and what opens there. */
export function launchTarget(path: string): LaunchTarget {
  if (/^\/\?(.*&)?open=cat(&|$)/.test(path)) return { to: '/', cat: true, checkin: false };
  if (/^\/\?(.*&)?open=checkin(&|$)/.test(path)) return { to: '/', cat: false, checkin: true };
  return { to: path, cat: false, checkin: false };
}

/** The heading of Home's «Πώς νιώθεις τώρα;» (pages/Dashboard.tsx). */
export const CHECKIN_TITLE_ID = 'home-checkin-title';

/**
 * Home's «Πώς νιώθεις τώρα;» brought into view and its heading focused (so a
 * screen reader says it, and the four answers come next). False while it is
 * not on the page yet (Home still loading): the caller tries again.
 */
export function revealCheckin(doc: Document = document, smooth = false): boolean {
  const title = doc.getElementById(CHECKIN_TITLE_ID);
  if (!title) return false;
  const section = title.closest('section') ?? title;
  section.scrollIntoView?.({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
  title.focus({ preventScroll: true });
  return true;
}

/** The address the app was started with, once handled: not again after a reload of the page. */
const HANDLED_LAUNCH = 'n_mindfulness_launch_handled';
/** The same, while this page is open (when the browser keeps nothing). */
let handledLaunch: string | null = null;

interface Listener { remove: () => Promise<void> | void }
export interface AppLike {
  addListener: (event: 'appUrlOpen', cb: (e: { url: string }) => void) => Promise<Listener>;
  getLaunchUrl: () => Promise<{ url: string } | undefined | void>;
}

/** For the tests: as on a fresh start of the page. */
export function forgetLaunchForTests() { handledLaunch = null; }

/**
 * Listens for the addresses the app is opened with and calls `go` with the
 * page's path. Returns a function that stops listening. The same address
 * coming twice at once (on a cold start both ways bring it) opens it once.
 */
export function listenForLaunchLinks(go: (path: string) => void, app?: AppLike): () => void {
  let stopped = false;
  let listener: Listener | null = null;
  let last = '';
  let lastAt = 0;

  const open = (url: string) => {
    if (stopped) return;
    const now = Date.now();
    if (url === last && now - lastAt < 3000) return;
    last = url;
    lastAt = now;
    const path = launchPath(url);
    if (path) go(path);
  };

  const start = async () => {
    // Never hand Capacitor's plugin through a promise (`.then((m) => m.App)`,
    // `return App` from an async function): the plugin answers every property,
    // `then` too, so the promise takes it for one, calls `App.then()` and fails
    // ("not implemented on android"). That is how, until 7/12, no shortcut
    // and no widget button ever left Home. Take it from the module itself.
    const App: AppLike = app ?? (await import('@capacitor/app')).App;
    if (stopped) return;
    const l = await App.addListener('appUrlOpen', (e) => open(e?.url));
    if (stopped) { void l.remove(); return; }
    listener = l;
    const launch = await App.getLaunchUrl();
    const url = launch && typeof launch.url === 'string' ? launch.url : '';
    if (!url) return;
    let handled = handledLaunch;
    try { handled ??= sessionStorage.getItem(HANDLED_LAUNCH); sessionStorage.setItem(HANDLED_LAUNCH, url); } catch { /* ignore */ }
    handledLaunch = url;
    if (handled !== url) open(url);
  };
  // Should it fail all the same, the app opens as usual, and Settings →
  // Diagnostics says why (nothing leaves the phone).
  // From the next moment on, so that one stopped at once never begins.
  Promise.resolve().then(start).catch((e) => recordError('launch-link', e));

  return () => {
    stopped = true;
    if (listener) void listener.remove();
    listener = null;
  };
}
