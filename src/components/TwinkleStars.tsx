/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { memo, useMemo } from "react";

/** A star of the Tai Chi pictures' sky (400 × 400 units). */
export interface Star {
  id: number;
  cx: number;
  cy: number;
  r: number;
  /** Where in its twinkle it starts (radians), and how fast it twinkles. */
  delay: number;
  pulseSpeed: number;
  /** A small cross rather than a dot. */
  isSparkle: boolean;
}

/** The same stars every time for a seed (the sky never reshuffles). */
export function makeStars(seed: string, count = 45): Star[] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  const random = () => {
    const x = Math.sin(hash++) * 10000;
    return x - Math.floor(x);
  };
  const list: Star[] = [];
  for (let i = 0; i < count; i++) {
    list.push({
      id: i,
      cx: random() * 400,
      cy: random() * 240, // the sky, above the earth
      r: random() * 1.5 + 0.6,
      delay: random() * 3,
      pulseSpeed: random() * 2 + 1,
      isSparkle: random() > 0.85,
    });
  }
  return list;
}

/**
 * How a star twinkles: its brightness goes as |sin(speed·t + delay)| (t in
 * seconds; a cross a third slower), one rise and fall every π/speed seconds.
 * As a CSS animation (index.css, .tc-star-dot / .tc-star-cross) of that
 * length, started `delay/speed` seconds in. `still` is its brightness when
 * motion is reduced: where it would be at the start.
 */
export function twinkle(star: Star): { period: number; offset: number; still: number } {
  const speed = star.isSparkle ? star.pulseSpeed / 1.5 : star.pulseSpeed;
  const low = star.isSparkle ? 0.3 : 0.2;
  return {
    period: Math.PI / speed,
    offset: (star.delay % Math.PI) / speed,
    still: low + (1 - low) * Math.abs(Math.sin(star.delay)),
  };
}

/**
 * The twinkling stars, drawn once: the browser twinkles them (no redraw from
 * the page), and with less motion they keep still. `each` dims every star
 * (the seated sky's are half as bright).
 */
export const TwinkleStars = memo(function TwinkleStars({ seed, each }: { seed: string; each?: number }) {
  const stars = useMemo(() => makeStars(seed), [seed]);
  return (
    <>
      {stars.map((star) => {
        const { period, offset, still } = twinkle(star);
        const style = { animationDuration: `${period.toFixed(3)}s`, animationDelay: `-${offset.toFixed(3)}s`, opacity: still };
        return (
          <g key={star.id} opacity={each}>
            {star.isSparkle ? (
              <path
                className="tc-star tc-star-cross"
                d={`M ${star.cx - 3} ${star.cy} L ${star.cx + 3} ${star.cy} M ${star.cx} ${star.cy - 3} L ${star.cx} ${star.cy + 3}`}
                stroke="var(--tc-star)"
                strokeWidth={0.6}
                style={style}
              />
            ) : (
              <circle className="tc-star tc-star-dot" cx={star.cx} cy={star.cy} r={star.r} fill="var(--tc-star)" style={style} />
            )}
          </g>
        );
      })}
    </>
  );
});
