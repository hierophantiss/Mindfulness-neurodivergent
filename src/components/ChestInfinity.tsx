import { useId } from 'react';
import { SIGN_RAINBOW, infinityPath } from '../lib/infinitySign';

interface ChestInfinityProps {
  cx: number;
  cy: number;
  /** From the middle to each end of the sign. */
  halfW: number;
  /** From the middle to the top of a loop. */
  halfH: number;
  strokeWidth: number;
  /** The soft light around it, 0..1 (none at 0). */
  glow?: number;
  /** Without the blur (small pictures). */
  plain?: boolean;
}

/**
 * The neurodiversity sign on the figure's chest: a small infinity in a soft
 * rainbow of the app's own colours (lib/infinitySign), a little light around it.
 */
export function ChestInfinity({ cx, cy, halfW, halfH, strokeWidth, glow = 0, plain = false }: ChestInfinityProps) {
  // Its own ids: several figures can share a page.
  const id = `ci${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const d = infinityPath(cx, cy, halfW, halfH);
  const pad = strokeWidth * 3;
  return (
    <g data-testid="chest-infinity">
      <defs>
        <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1={cx - halfW - strokeWidth / 2} y1={cy} x2={cx + halfW + strokeWidth / 2} y2={cy}>
          {SIGN_RAINBOW.map((c, i) => (
            <stop key={c.cssVar} offset={i / (SIGN_RAINBOW.length - 1)} style={{ stopColor: `var(${c.cssVar}, ${c.fallback})` }} />
          ))}
        </linearGradient>
        {!plain && glow > 0 && (
          <filter id={`${id}-b`} filterUnits="userSpaceOnUse" x={cx - halfW - pad * 2} y={cy - halfH - pad * 2} width={2 * (halfW + pad * 2)} height={2 * (halfH + pad * 2)}>
            <feGaussianBlur stdDeviation={strokeWidth * 1.1} />
          </filter>
        )}
      </defs>
      {!plain && glow > 0 && (
        <path d={d} fill="none" stroke={`url(#${id}-g)`} strokeWidth={strokeWidth * 2.6} strokeLinecap="round" strokeLinejoin="round" filter={`url(#${id}-b)`} opacity={Math.min(1, glow)} />
      )}
      <path d={d} fill="none" stroke={`url(#${id}-g)`} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}
