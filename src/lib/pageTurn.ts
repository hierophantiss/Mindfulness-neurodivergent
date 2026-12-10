// A page change: the old page fades out and the new one in (Layout.tsx), about
// two thirds of a second, with the new page being built in the middle of it.
// The sky behind (InteractiveBackground) is redrawn twice a second, and on a
// slow phone one picture of it takes several frames' time: drawn during the
// fade, it made the fade stutter. The sky turns too slowly to see (a tenth of
// a degree a second), so it simply waits until the fade is over.

const TURN_MS = 1200; // the fade out, the new page's code and first picture, the fade in

let until = 0;

/** A page change has begun. */
export function markPageTurn(now = performance.now()) {
  until = now + TURN_MS;
}

/** How long until the page change is over (0: it is). */
export function pageTurnLeft(now = performance.now()): number {
  return Math.max(0, until - now);
}
