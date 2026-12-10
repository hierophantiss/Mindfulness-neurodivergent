import { useAccessibility } from '../hooks/useAccessibility';
import React, { useEffect, useRef } from 'react';
import { useTime } from '../contexts/TimeContext';
import { useProgress } from '../contexts/ProgressContext';
import { onSkyCover, skyCovered } from '../lib/skyCover';
import { pageTurnLeft } from '../lib/pageTurn';
import { skyStars, starsForScreen, discRadius, starAlpha, auroraStrength, daylight, type Star } from '../lib/nightSky';
// The sky's colours by the hour: shared with the Android widget and the page's
// first picture (lib/skyClock.ts; index.html, kept in step by bootSky.test.ts).
import { skyGradient } from '../lib/skyClock';

// The sky follows the hour: blue by day, orange at dawn and dusk, dark at night
// with an aurora. Stars are drawn at the screen's real resolution and do not
// twinkle; the whole sky turns once an hour, too slowly to notice.

const TINTS: [number, number, number][] = [
  [238, 242, 255], // white
  [200, 220, 255], // blue-white
  [255, 236, 214], // warm
  [255, 222, 176], // pale gold
];
const TINT_FILL = TINTS.map(([r, g, b]) => `rgb(${r},${g},${b})`);
const FRAME_MS = 500;          // two pictures a second: the sky turns a tenth of a degree a second
                               // (under a pixel between pictures), so more would only cost battery
// A phone that cannot keep up (each picture of the sky holds the next frame
// back by three frames or more, as a software-drawn canvas does on some cheap
// phones) gets one picture a second instead of two: the sky turns about a
// pixel a second at the screen's corners, so it still looks still. Decided
// once per visit, like the 3D figure (lib/can3D.ts).
const SLOW_FRAME_MS = 1000;
const SLOW_GAP_MS = 50;
let slowSky = false;
const TURN_SECONDS = 3600;     // one turn of the sky
const POLE_Y = 0.35;           // the point the sky turns around, from the top
const AURORA_HEIGHT = 0.62;    // share of the screen the aurora may cover, from the top
const AURORA_SCALE = 3;
const TEXT_PAD = 12;           // stars this close to text on the sky (.sky-text) almost go out,
const UNDER_TEXT = 0.08;       // so none of them reads as a dot or a comma in a sentence

/** Where text sits on the sky right now, in canvas pixels. */
function textRects(dpr: number) {
  const out: [number, number, number, number][] = [];
  document.querySelectorAll('.sky-text').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > window.innerHeight) return;
    out.push([(r.left - TEXT_PAD) * dpr, (r.top - TEXT_PAD) * dpr, (r.right + TEXT_PAD) * dpr, (r.bottom + TEXT_PAD) * dpr]);
  });
  return out;
}

function haloSprite([r, g, b]: [number, number, number]) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  if (!x) return c;
  const grad = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${r},${g},${b},0.55)`);
  grad.addColorStop(0.25, `rgba(${r},${g},${b},0.16)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = grad;
  x.fillRect(0, 0, 64, 64);
  return c;
}

// Two curtains of light along the top of the screen. Everything moves on a
// scale of minutes; nothing flickers.
const CURTAINS = [
  { base: 0.6, height: 0.46, gain: 1, phase: 0 },
  { base: 0.42, height: 0.34, gain: 0.5, phase: 2.1 },
];
function drawAurora(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';
  for (const c of CURTAINS) {
    const p = c.phase;
    for (let x = 0; x < w; x++) {
      const X = (x / w) * 6;
      const base = c.base + 0.06 * Math.sin(X * 1.1 + t * 0.035 + p) + 0.03 * Math.sin(X * 2.9 - t * 0.021 + p * 2);
      const height = c.height * (0.8 + 0.2 * Math.sin(X * 0.7 + t * 0.015 + p));
      const rays = 0.5 + 0.5 * (0.5 * Math.sin(X * 7 + t * 0.06 + p) + 0.3 * Math.sin(X * 15 - t * 0.045) + 0.2 * Math.sin(X * 23 + t * 0.09 + p));
      const env = Math.pow(0.5 + 0.5 * Math.sin(X * 0.55 + t * 0.012 + p * 3), 1.3);
      const a = c.gain * (0.55 + 0.45 * Math.pow(rays, 1.4)) * (0.25 + 0.75 * env);
      if (a < 0.01) continue;
      const y0 = base * h;                 // the lower edge, brightest
      const y1 = (base - height) * h;      // the top, fading into violet
      const below = 0.06 * h;
      const grad = ctx.createLinearGradient(0, y1, 0, y0 + below);
      grad.addColorStop(0, 'rgba(167,139,250,0)');
      grad.addColorStop(0.35, `rgba(167,139,250,${(a * 0.16).toFixed(3)})`);
      grad.addColorStop(0.62, `rgba(45,212,191,${(a * 0.42).toFixed(3)})`);
      grad.addColorStop(0.9, `rgba(52,211,153,${(a * 0.9).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(52,211,153,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y1, 1, y0 + below - y1);
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

export function InteractiveBackground() {
  const { reduceMotion } = useAccessibility();
  const { timeFloat } = useTime();
  const { progress } = useProgress();
  const lessons = progress.completedLessons?.length || 0;

  const starCanvas = useRef<HTMLCanvasElement>(null);
  // The stars of the page's first picture (index.html, src/index.css): there
  // until this sky's own stars come, then they fade into them.
  const firstStars = useRef<HTMLDivElement>(null);
  const [firstStarsAlpha] = React.useState(() => 1 - 0.85 * daylight(timeFloat));
  const auroraCanvas = useRef<HTMLCanvasElement>(null);
  const hourRef = useRef(timeFloat);
  const lessonsRef = useRef(lessons);
  const redraw = useRef<() => void>(() => {});
  hourRef.current = timeFloat;
  lessonsRef.current = lessons;

  useEffect(() => {
    const sc = starCanvas.current, ac = auroraCanvas.current;
    const sctx = sc?.getContext('2d'), actx = ac?.getContext('2d');
    if (!sc || !ac || !sctx || !actx) return;

    const halos = TINTS.map(haloSprite);
    let W = 0, H = 0, dpr = 1;
    let stars: Star[] = [];
    let alphas: number[] = [];
    let alphaFor = { hour: -1, n: -1 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = window.innerWidth; H = window.innerHeight;
      sc.width = Math.round(W * dpr); sc.height = Math.round(H * dpr);
      ac.width = Math.ceil(W / AURORA_SCALE); ac.height = Math.ceil((H * AURORA_HEIGHT) / AURORA_SCALE);
      stars = skyStars(starsForScreen(W, H, H * POLE_Y, lessonsRef.current));
      alphaFor = { hour: -1, n: -1 };
    };

    const draw = (now: number) => {
      const hour = hourRef.current;
      const wanted = starsForScreen(W, H, H * POLE_Y, lessonsRef.current);
      if (wanted !== stars.length) stars = skyStars(wanted);
      if (alphaFor.hour !== hour || alphaFor.n !== stars.length) {
        alphas = stars.map(s => starAlpha(s.brightness, hour));
        alphaFor = { hour, n: stars.length };
      }

      // Stars
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, sc.width, sc.height);
      const cx = (W / 2) * dpr, cy = H * POLE_Y * dpr;
      const maxR = discRadius(W, H, H * POLE_Y) * dpr;
      const turn = reduceMotion ? 0 : ((now / 1000) % TURN_SECONDS) / TURN_SECONDS * Math.PI * 2;
      // Where the text is: looked up again after a scroll, or once a second.
      const tick = performance.now();
      if (rectsDirty || tick - rectsAt > 1000) { rects = textRects(dpr); rectsAt = tick; rectsDirty = false; }
      for (let i = 0; i < stars.length; i++) {
        let alpha = alphas[i];
        if (alpha < 0.02) continue;
        const s = stars[i];
        const a = s.angle + turn, d = s.radius * maxR;
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
        if (x < -20 || y < -20 || x > sc.width + 20 || y > sc.height + 20) continue;
        for (const [l, t, r, b] of rects) {
          if (x > l && x < r && y > t && y < b) { alpha *= UNDER_TEXT; break; }
        }
        const r = (0.32 + 1.0 * s.brightness) * dpr;
        if (s.brightness > 0.6) {
          const hs = r * 9;
          sctx.globalAlpha = alpha * 0.5;
          sctx.drawImage(halos[s.tint], x - hs / 2, y - hs / 2, hs, hs);
        }
        sctx.globalAlpha = alpha;
        sctx.fillStyle = TINT_FILL[s.tint];
        sctx.beginPath();
        sctx.arc(x, y, r, 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.globalAlpha = 1;

      // Aurora
      const strength = auroraStrength(hour);
      ac.style.opacity = String(strength * 0.6);
      if (strength > 0.01) drawAurora(actx, ac.width, ac.height, reduceMotion ? 0 : Date.now() / 1000);
    };

    resize();
    let raf = 0, timer = 0, started = false;
    let rects: ReturnType<typeof textRects> = [], rectsAt = 0, rectsDirty = true;
    // One picture, then a pause of FRAME_MS, then the next frame the screen
    // draws. The page is not woken on every frame in between (it used to ask
    // for every frame only to see whether half a second had passed), and with
    // the app in the background no frame comes, so the sky simply waits.
    // While a practice covers the whole screen with its own stage, nothing is drawn.
    const gaps: number[] = [];
    let drawn = false;
    const loop = (ts: number) => {
      // While the pages cross-fade, the sky (already there) waits for the fade to end.
      const turning = drawn ? pageTurnLeft() : 0;
      if (turning > 0) {
        timer = window.setTimeout(() => { raf = requestAnimationFrame(loop); }, turning);
        return;
      }
      if (!skyCovered()) {
        draw(Date.now());
        drawn = true;
        if (!slowSky) {
          // How long the frame after this picture took to come.
          requestAnimationFrame((next) => {
            gaps.push(next - ts);
            if (gaps.length > 6) gaps.shift();
            if (gaps.length === 6 && [...gaps].sort((a, b) => a - b)[3] > SLOW_GAP_MS) slowSky = true;
          });
        }
      }
      timer = window.setTimeout(() => { raf = requestAnimationFrame(loop); }, slowSky ? SLOW_FRAME_MS : FRAME_MS);
    };
    redraw.current = () => draw(Date.now());
    const onResize = () => { resize(); rectsDirty = true; draw(Date.now()); };
    window.addEventListener('resize', onResize);
    // With reduced motion nothing loops, so text that scrolls clears its stars on scroll.
    let pending = 0;
    const onScroll = () => {
      rectsDirty = true;
      if (!reduceMotion || pending) return;
      pending = requestAnimationFrame(() => { pending = 0; if (!skyCovered()) draw(Date.now()); });
    };
    // Covered (a practice's stage, or a chapter being read): the stars fade out,
    // so nothing moves or sparkles behind the words. Uncovered again: the sky
    // as it is now, at once.
    // (Uncovered by leaving the practice or the chapter: after the pages' cross-fade.)
    let uncoverTimer = 0;
    const onCover = () => {
      clearTimeout(uncoverTimer);
      if (!started) return;
      const left = skyCovered() ? 0 : pageTurnLeft();
      if (left > 0) { uncoverTimer = window.setTimeout(onCover, left); return; }
      sc.style.opacity = skyCovered() ? '0' : '1';
      if (!skyCovered()) { draw(Date.now()); drawn = true; }
    };
    const offCover = onSkyCover(onCover);
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    // (once more after the page has laid out its text)
    const settle = reduceMotion ? window.setTimeout(() => draw(Date.now()), 1200) : 0;
    // The sky starts once the page itself has loaded and the phone is idle, so it
    // never competes with the first words; it fades in over a second and a half.
    let firstStarsTimer = 0;
    const start = () => {
      if (started) return;
      started = true;
      const fs = firstStars.current;
      if (fs) {
        fs.style.opacity = '0';
        firstStarsTimer = window.setTimeout(() => { fs.style.display = 'none'; }, reduceMotion ? 0 : 1600);
      }
      sc.style.opacity = skyCovered() ? '0' : '1';
      if (reduceMotion) draw(Date.now());
      else raf = requestAnimationFrame(loop);
    };
    const idle = (window as any).requestIdleCallback as ((cb: () => void, o?: { timeout: number }) => number) | undefined;
    let startTimer = 0;
    const afterLoad = () => { startTimer = idle ? idle(start, { timeout: 2500 }) : window.setTimeout(start, 800); };
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      offCover();
      clearTimeout(uncoverTimer);
      clearTimeout(firstStarsTimer);
      window.removeEventListener('load', afterLoad);
      if (idle) (window as any).cancelIdleCallback?.(startTimer); else clearTimeout(startTimer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('scroll', onScroll, { capture: true });
      cancelAnimationFrame(pending);
      clearTimeout(settle);
      redraw.current = () => {};
    };
  }, [reduceMotion]);

  // With reduced motion nothing loops, so a new hour or a new lesson redraws once.
  useEffect(() => { if (reduceMotion) redraw.current(); }, [timeFloat, lessons, reduceMotion]);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#010204]">
      <div className="absolute inset-0" style={{ background: skyGradient(timeFloat) }} />
      <div
        ref={firstStars}
        aria-hidden="true"
        className="sky-dots absolute inset-0 z-[5]"
        style={{ opacity: firstStarsAlpha, transition: reduceMotion ? 'none' : 'opacity 1.5s ease-out' }}
      />
      <canvas
        ref={auroraCanvas}
        aria-hidden="true"
        className="absolute inset-x-0 top-0 w-full z-10"
        style={{ height: `${AURORA_HEIGHT * 100}%`, opacity: 0, filter: 'blur(2px)', transition: reduceMotion ? 'none' : 'opacity 1.5s ease-out' }}
      />
      <canvas
        ref={starCanvas}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full z-20"
        style={{ opacity: 0, transition: reduceMotion ? 'none' : 'opacity 1.5s ease-out' }}
      />
    </div>
  );
}
