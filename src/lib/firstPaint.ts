// The page arrives with its text already in it (scripts/prerender.ts), so
// something readable shows before the app's code. When the app starts, that
// text stays on screen until the first page's own code has loaded, instead of
// giving way to an empty screen for a moment and then coming back: one change
// on the screen, not three. Only for the first page of a visit.
// With scripts on, that text is not shown (src/index.css, "The sky while the
// app starts"): the person sees the sky until the app is there.

let html: string | null = null;
let shown = false;

/** Keeps the arriving text (call before the app replaces it). */
export function keepArrivingText() {
  html = document.querySelector('#root > [data-prerendered]')?.outerHTML ?? null;
}

export function arrivingText() {
  return html;
}

/** The first page is on screen: later waits show the quiet dot. */
export function dropArrivingText() {
  html = null;
  shown = true;
}

/** Whether the first page of the visit is on screen yet. */
export function firstPageShown() {
  return shown;
}
