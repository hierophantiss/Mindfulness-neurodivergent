// Whether a page covers the whole sky (the app's star background) with its
// own opaque stage, as the breathing and movement practices do. While it is
// covered the sky draws nothing: no one would see it, and on a phone each
// picture of it is a full-screen image to make and send to the screen.
import { useEffect } from 'react';

let covers = 0;
const listeners = new Set<() => void>();

export function skyCovered(): boolean {
  return covers > 0;
}

export function onSkyCover(l: () => void): () => void {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

function change(by: number) {
  covers = Math.max(0, covers + by);
  listeners.forEach((l) => l());
}

/** While the calling page is shown, the sky behind it waits. */
export function useCoversSky(active = true) {
  useEffect(() => {
    if (!active) return;
    change(1);
    return () => change(-1);
  }, [active]);
}
