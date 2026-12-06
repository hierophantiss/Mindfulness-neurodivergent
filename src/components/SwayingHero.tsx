import { useAccessibility } from '../hooks/useAccessibility';
import { memo, useEffect, useRef, useState } from "react";
import TaiChiHero from "./TaiChiHero";
import { TwinkleStars } from "./TwinkleStars";

interface SwayingHeroProps {
  tickCount: number; // 0 to 19
  tempo: number;
  /** While the practice plays; at rest the body sits upright. */
  active?: boolean;
}

/** Degrees to each side, and how much larger than its box the figure is drawn. */
const MAX_ANGLE = 11;
const HERO_ZOOM = 1.55;
// The top of the earth in the picture (its rim, y 285, drawn at 320 + 1.8 × 2).
const EARTH_TOP = 323.6;

// The same person as everywhere in the app, seated; redrawn only when the lean changes.
const Figure = memo(function Figure({ sway }: { sway: number }) {
  return <TaiChiHero bare figureOnly idle seated sway={sway} stance="natural" breathForce={0} isRising={false} breathStateText="" movementType="5-5" />;
});

const easeInOut = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

export default function SwayingHero({ tickCount, tempo, active = true }: SwayingHeroProps) {
  const { reduceMotion } = useAccessibility();

  // Each tick is one side: the body goes there over the tick's length, easing
  // in and out, from wherever it is (so a change of tempo never jumps).
  // Even ticks to the right (as seen), odd to the left.
  const goal = active ? (tickCount % 2 === 0 ? MAX_ANGLE : -MAX_ANGLE) : 0;
  const [sway, setSway] = useState(0);
  const now = useRef(0);
  useEffect(() => {
    if (reduceMotion) { now.current = goal; setSway(-goal); return; }
    const from = now.current, start = performance.now(), len = Math.max(300, tempo);
    let raf = 0;
    const step = (t: number) => {
      const v = from + (goal - from) * easeInOut((t - start) / len);
      now.current = v;
      setSway(-Math.round(v * 20) / 20); // the hero's own sway turns the other way
      if (t - start < len) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [goal, tickCount, tempo, reduceMotion]);

  return (
    <div className="relative w-full aspect-square bg-[var(--tc-stage)] rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">

      {/* Background: the night, its stars (they twinkle by themselves, CSS) and the earth */}
      <svg aria-hidden="true" focusable="false" className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 400 400">
        <defs>
          <radialGradient id="sky-grad-sway" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="var(--sway-sky-0)" />
            <stop offset="60%" stopColor="var(--sway-sky-1)" />
            <stop offset="100%" stopColor="var(--sway-sky-2)" />
          </radialGradient>
          <filter id="earth-glow-sway" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="15" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="ocean-grad-sway" cx="50%" cy="10%" r="90%">
            <stop offset="0%" stopColor="var(--globe-ocean-0)" />
            <stop offset="60%" stopColor="var(--globe-ocean-1)" />
            <stop offset="100%" stopColor="var(--globe-ocean-2)" />
          </radialGradient>
          <linearGradient id="land-grad-sway" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--globe-land-0)" />
            <stop offset="50%" stopColor="var(--globe-land-1)" />
            <stop offset="100%" stopColor="var(--globe-land-2)" />
          </linearGradient>
          <linearGradient id="silver-axis" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="390">
            <stop offset="0%" stopColor="var(--sway-axis-edge)" stopOpacity="0" />
            <stop offset="20%" stopColor="var(--sway-axis)" stopOpacity="1" />
            <stop offset="80%" stopColor="var(--sway-axis-low)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--sway-axis-edge)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="400" height="400" fill="url(#sky-grad-sway)" />

        <TwinkleStars seed="taichi_stars_v3" each={0.5} />

        {/* EARTH */}
        <g transform="translate(200, 320) scale(1.8) translate(-200, -283)">
          <circle cx="200" cy="500" r="216" fill="none" stroke="var(--globe-air)" strokeWidth="4" opacity="0.15" filter="url(#earth-glow-sway)" />
          <circle cx="200" cy="500" r="215" fill="url(#ocean-grad-sway)" stroke="var(--globe-rim)" strokeWidth={0.5} opacity={0.6} />
          <g clipPath="url(#earth-clip-sway)" opacity={0.6}>
            <clipPath id="earth-clip-sway">
              <circle cx="200" cy="500" r="215" />
            </clipPath>
            <path d="M 120 400 Q 140 375 160 380 T 195 365 T 220 370 T 250 355 T 280 375 L 305 410 Q 280 432 250 430 T 180 415 Z" fill="url(#land-grad-sway)" opacity="0.8" />
            <path d="M 115 410 Q 140 420 170 422 T 190 435 T 230 440 T 260 420 T 290 445 Q 260 482 240 500 T 210 528 T 190 550 T 165 520 Z" fill="url(#land-grad-sway)" opacity="0.88" />
            <radialGradient id="earth-shading-sway" cx="50%" cy="10%" r="90%">
              <stop offset="0%" stopColor="var(--globe-shade)" stopOpacity="0" />
              <stop offset="75%" stopColor="var(--globe-shade)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--globe-edge)" stopOpacity="0.95" />
            </radialGradient>
            <circle cx="200" cy="500" r="215" fill="url(#earth-shading-sway)" />
          </g>
        </g>

        {/* Where the figure sits: a soft shadow on the earth under the crossed legs */}
        <radialGradient id="seat-shadow-sway">
          <stop offset="0%" stopColor="var(--tc-shadow)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--tc-shadow)" stopOpacity="0" />
        </radialGradient>
        <ellipse cx="200" cy={EARTH_TOP + 1} rx="80" ry="6" fill="url(#seat-shadow-sway)" />
      </svg>

      {/* The hero, seated cross-legged on the earth, hands on the knees: the
          upper body sways from the hips, the legs stay. (The 400 box of the
          hero puts the floor at y 320; it is lowered onto the earth's rim, at
          EARTH_TOP, so the figure sits on it rather than just above it.) */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-20" style={{ transform: `translateY(${((EARTH_TOP - 320) / 4).toFixed(2)}%) scale(${HERO_ZOOM})`, transformOrigin: '50% 80%' }}>
        <Figure sway={sway} />
      </div>

      {/* Ethereal Silver Gravity Axis placed ON TOP of the hero to act as a clear plumb line */}
      <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none z-30" viewBox="0 0 400 400">
        <path d="M 200 10 L 200 390" stroke="url(#silver-axis)" strokeWidth="1.5" strokeDasharray="6 8" opacity="0.9" />
        <path d="M 200 10 L 200 390" stroke="url(#silver-axis)" strokeWidth="4" opacity="0.12" />
      </svg>
    </div>
  );
}
