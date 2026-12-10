import React, { useEffect, useState } from 'react';
import { isChunkLoadError, lazyWithReload, reloadOnceForUpdate } from './lazyWithReload';
import { chunkIfReady, loadChunk, type RouteChunk } from './routeChunks';
import { firstPageShown } from './firstPaint';

/** The quiet dot shown while a page's code loads. */
export function QuietDot() {
  return (
    <div role="status" aria-label="Loading" className="flex items-center justify-center min-h-[50vh] bg-transparent">
      <div className="w-3 h-3 rounded-full bg-indigo-400/50 animate-pulse"></div>
    </div>
  );
}

type PageModule = { default: React.ComponentType };

/**
 * A page of the app, made from its piece (lib/routeChunks.ts).
 * - Its piece already here (fetched ahead, or the page was open before): the
 *   page is built at once. (A lazy page used to pause once on every first
 *   visit, even with its code at hand, and that pause hid the whole frame for
 *   a moment: the bottom bar blinked out and back.)
 * - Not yet, on the first page of a visit: as before, the page's own text
 *   stays on screen until the code comes (App.tsx, lib/firstPaint.ts).
 * - Not yet, later: the quiet dot in the page's place, the frame stays.
 */
export function lazyRoute(name: RouteChunk) {
  const Lazy = lazyWithReload(() => loadChunk(name) as Promise<PageModule>);
  function RoutePage() {
    const [mode] = useState<'ready' | 'wait' | 'lazy'>(() =>
      chunkIfReady(name) ? 'ready' : firstPageShown() ? 'wait' : 'lazy');
    const [mod, setMod] = useState<PageModule | null>(() => (chunkIfReady(name) as PageModule | undefined) ?? null);
    const [failed, setFailed] = useState<{ error: unknown } | null>(null);
    useEffect(() => {
      if (mode !== 'wait' || mod) return;
      let live = true;
      loadChunk(name).then(
        (m) => { if (live) setMod(m as PageModule); },
        (error) => {
          if (!live) return;
          // A piece of an old version: the app reloads once (the dot stays meanwhile).
          if (isChunkLoadError(error) && reloadOnceForUpdate()) return;
          setFailed({ error });
        },
      );
      return () => { live = false; };
    }, [mode, mod]);
    if (failed) throw failed.error;
    if (mode === 'lazy') return <Lazy />;
    if (!mod) return <QuietDot />;
    const Page = mod.default;
    return <Page />;
  }
  RoutePage.displayName = `Route(${name})`;
  return RoutePage;
}
