import React from 'react';
import { motion } from 'motion/react';
import { useAccessibility } from '../hooks/useAccessibility';
import { circleLook, type MeditatorBreath } from '../lib/meditatorLook';

export interface MeditatorFigureProps {
  showAxisSymbols?: 'all' | 'breath-focus' | 'none';
  animationMode?: 'idle' | 'breathing-exercise';
  withEarth?: boolean;
  breathPhase?: MeditatorBreath;
  durationMs?: number;
  className?: string;
  /** What the picture shows, for screen readers. Without it the picture is decorative. */
  label?: string;
  /** Hide the figure's own breath circle (the exercise draws its own guide). */
  hideBreathRing?: boolean;
  /** Hide the starfield and the beam (the exercise sits on the app's own sky). */
  bare?: boolean;
  /** Without the empty sky above the sign: for small square cards. */
  crop?: boolean;
  /** Light one axis of the sign and dim the others (the home page's axis cards). */
  focus?: 'body' | 'breath' | 'attention' | 'space';
  /** Sound spreading out from the whole body, for chanting (arcs on both sides). */
  voice?: boolean;
  /** A masked, stealthy meditator, for the microdoses no one notices. */
  ninja?: boolean;
  /** Small sizes: with `focus`, show only the lit part (no dimmed ones), and skip
   *  the blur filters (the card draws the glow, more cheaply). */
  small?: boolean;
  /** Without the forearms and the hands resting in the lap: the breathing guide draws
   *  them itself, one hand on the belly and one on the chest (BreathingHero `hands`). */
  handsFree?: boolean;
  /** The body breathes: the trunk widens and the shoulders and the head rise a little, as far as
   *  the breath is full. The page says how full with the CSS variable --breath-full (0..1), so
   *  the figure moves with every frame without being drawn anew by React. */
  breathes?: boolean;
}

/** How far the body goes with a full breath: the trunk's width and height, and the head's rise
 *  (in the cover's units; the sign, on the chest, rises with the cloth under it). */
const BODY_BREATH = { wide: 0.055, tall: 0.022, head: 15, sign: 1.5 };
const full = (k: number) => `calc(var(--breath-full, 0) * ${k})`;
const TRUNK: React.CSSProperties = { transformOrigin: '670px 1392px', transform: `scale(calc(1 + ${full(BODY_BREATH.wide)}), calc(1 + ${full(BODY_BREATH.tall)}))` };
const ARMS: React.CSSProperties = { transformOrigin: '670px 1392px', transform: `scaleX(calc(1 + ${full(BODY_BREATH.wide)}))` };
const HEAD: React.CSSProperties = { transform: `translateY(calc(var(--breath-full, 0) * -${BODY_BREATH.head}px))` };
const SIGN: React.CSSProperties = { transform: `translateY(calc(var(--breath-full, 0) * -${BODY_BREATH.sign}px))` };

/** The four axes' colours (index.css, --med-axis-*). */
const AXIS = {
  body: 'var(--med-axis-body)',
  breath: 'var(--med-axis-breath)',
  attention: 'var(--med-axis-attention)',
  space: 'var(--med-axis-space)'
};

/** The twelve rays of Space round the sign, in the four axes' colours in turn (they never change). */
const SPACE_RAYS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30) * (Math.PI / 180);
  const rStart = 0;
  const x1 = 170 + Math.cos(angle) * rStart;
  const y1 = 205 + Math.sin(angle) * rStart;

  const cp1Dist = 90;
  const cp1x = 170 + Math.cos(angle + 0.35) * cp1Dist;
  const cp1y = 205 + Math.sin(angle + 0.35) * cp1Dist;

  const cp2Dist = 190;
  const cp2x = 170 + Math.cos(angle - 0.35) * cp2Dist;
  const cp2y = 205 + Math.sin(angle - 0.35) * cp2Dist;

  const farDist = 280;
  const x2 = 170 + Math.cos(angle) * farDist;
  const y2 = 205 + Math.sin(angle) * farDist;

  const colors = [AXIS.body, AXIS.breath, AXIS.attention, AXIS.space];
  return { d: `M ${x1},${y1} C ${cp1x},${cp1y} ${cp2x},${cp2y} ${x2},${y2}`, color: colors[i % colors.length] };
});

/**
 * The meditator of the book's cover. It redraws only when its own props change
 * (memo): in a breath exercise the glass around it moves every frame, the
 * figure only from phase to phase. Several can share a page (the axis cards),
 * so the ids of its gradients and filters are its own (useId).
 */
export const MeditatorFigure = React.memo(function MeditatorFigure({
  showAxisSymbols = 'all',
  animationMode = 'idle',
  withEarth = true,
  breathPhase = 'idle',
  durationMs = 4000,
  className = '',
  label,
  hideBreathRing = false,
  bare = false,
  crop = false,
  focus,
  voice = false,
  ninja = false,
  small = false,
  handsFree = false,
  breathes = false
}: MeditatorFigureProps) {
  const { reduceMotion } = useAccessibility();
  // This figure's own ids (useId gives e.g. «r1» or _r_1_: only letters, digits, - and _ stay, for url(#…)).
  const uid = 'med' + React.useId().replace(/[^\w-]/g, '');
  const ref = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${ref(name)})`;

  // The figure is a picture, not a menu: every axis symbol shows the same.
  const currentAxis = (focus ?? null) as 'body' | 'breath' | 'attention' | 'space' | 'focus' | null;
  const dim = small ? 0 : 0.1;
  const glow = small ? undefined : url('symbol-glow');

  const getOpacity = (axisName: string) => {
    if (showAxisSymbols === 'none') return 0;
    if (showAxisSymbols === 'breath-focus') {
      if (axisName === 'breath') return 1;
      return 0.08;
    }
    if (!currentAxis) return 0.45;
    return currentAxis === axisName ? 1 : dim;
  };

  const getAttentionOpacity = () => {
    if (showAxisSymbols === 'none') return 0;
    if (showAxisSymbols === 'breath-focus') return 0.08;
    if (!currentAxis) return 0.45;
    return (currentAxis === 'focus' || currentAxis === 'attention') ? 1 : dim;
  };

  // In an exercise: the circle widens with a full breath and narrows with an empty
  // one (with less motion it only brightens and dims).
  const circle = circleLook(breathPhase, reduceMotion);

  const transitionConfig = {
    duration: durationMs / 1000,
    ease: [0.45, 0, 0.55, 1] as const
  };

  const isExercise = animationMode === 'breathing-exercise';
  
  return (
    <div className={`relative inline-block w-full ${className} transition-all duration-1000`}>
      <svg 
        viewBox={crop ? "0 72 340 348" : "0 0 340 420"}
        width="100%" 
        {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
        className="block h-auto transition-all duration-500"
      >
        <defs>
          <linearGradient id={ref('body-grad')} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--med-gravity-light)" stopOpacity="0.4" />
            <stop offset="20%" stopColor="var(--med-gravity-light)" stopOpacity="0.8" />
            <stop offset="45%" stopColor="var(--med-gravity-warm)" stopOpacity="1" />
            <stop offset="55%" stopColor="var(--med-gravity-core)" stopOpacity="1" />
            <stop offset="70%" stopColor="var(--med-gravity-light)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--med-gravity-light)" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id={ref('rainbow-grad')} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--med-sign-1)" />
            <stop offset="20%" stopColor="var(--med-sign-2)" />
            <stop offset="40%" stopColor="var(--med-sign-3)" />
            <stop offset="60%" stopColor="var(--med-sign-4)" />
            <stop offset="80%" stopColor="var(--med-sign-5)" />
            <stop offset="100%" stopColor="var(--med-sign-6)" />
          </linearGradient>
          <linearGradient id={ref('attention-grad')} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor={AXIS.attention} stopOpacity="1" />
            <stop offset="100%" stopColor={AXIS.attention} stopOpacity="0.15" />
          </linearGradient>
          <clipPath id={ref('earth-clip')}>
            <circle cx="170" cy="565" r="205" />
          </clipPath>
          <filter id={ref('symbol-glow')} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id={ref('figure-aura')} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="var(--med-gold)" stopOpacity="0.30" />
            <stop offset="45%" stopColor="var(--med-gold-deep)" stopOpacity="0.10" />
            <stop offset="100%" stopColor="var(--med-gold-deep)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ref('beam-glow')} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--med-beam-top)" stopOpacity="0" />
            <stop offset="30%" stopColor="var(--med-beam)" stopOpacity="0.6" />
            <stop offset="72%" stopColor="var(--med-gold)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--med-gold)" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={ref('earth-warm')} cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="var(--med-earth-warm)" stopOpacity="0.7" />
            <stop offset="55%" stopColor="var(--med-earth-warm-deep)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--med-earth-warm-deep)" stopOpacity="0" />
          </radialGradient>
          {/* Hoodie shading: lit from the beam above, deeper towards the ground */}
          <linearGradient id={ref('hoodie')} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--med-hoodie-top)" />
            <stop offset="100%" stopColor="var(--med-hoodie-bottom)" />
          </linearGradient>
          <linearGradient id={ref('hoodie-low')} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--med-hoodie-low-top)" />
            <stop offset="100%" stopColor="var(--med-hoodie-low-bottom)" />
          </linearGradient>
          {/* The ninja's dark hoodie */}
          <linearGradient id={ref('hoodie-ninja')} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--med-ninja-top)" />
            <stop offset="100%" stopColor="var(--med-ninja-bottom)" />
          </linearGradient>
          <linearGradient id={ref('hoodie-low-ninja')} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--med-ninja-low-top)" />
            <stop offset="100%" stopColor="var(--med-ninja-low-bottom)" />
          </linearGradient>
          <filter id={ref('soft-blur')} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          {/* The axes' soft fades and the idle breath (.axis-layer, .animate-breath) are in index.css. */}
        </defs>

        {/* Cover-grade backdrop — warm aura + constant golden beam (behind everything) */}
        {!bare && <rect x="158" y="0" width="24" height="440" fill={url('beam-glow')} filter={url('soft-blur')} />}
        {!bare && <ellipse cx="170" cy="215" rx="150" ry="180" fill={url('figure-aura')} />}

        {/* 2. EARTH AT THE BOTTOM */}
        {withEarth && (
          <g style={{ opacity: focus && focus !== 'body' ? 0.35 : 1 }}>
            <circle cx="170" cy="565" r="205" fill="var(--med-earth)" />
            <ellipse cx="170" cy="368" rx="175" ry="55" fill={url('earth-warm')} />
            <g clipPath={url('earth-clip')} fill="var(--med-land)" opacity="0.9">
              <path d="M 50,380 C 100,360 140,380 180,365 C 220,350 260,380 300,370 L 320,400 C 280,410 240,380 200,410 C 160,440 100,400 50,420 Z" />
              <path d="M 80,420 C 130,410 160,430 200,420 C 240,410 270,430 310,420 L 310,450 L 80,450 Z" />
              <path d="M 230,375 C 240,380 250,375 260,385 C 255,395 240,390 230,375 Z" />
            </g>
          </g>
        )}

        {/* a. BODY/GRAVITY (behind figure) */}
        {showAxisSymbols !== 'none' && (
          <g className="axis-layer" style={{ opacity: getOpacity('body') }} transform="translate(0, 52)">
            <line x1="170" y1="30" x2="170" y2="440" stroke={url('body-grad')} strokeWidth={focus === 'body' ? 11 : 6} strokeLinecap="round" filter={glow} />
            <line x1="170" y1="30" x2="170" y2="440" stroke="var(--med-gravity-light)" strokeWidth={focus === 'body' ? 4 : 2} strokeLinecap="round" opacity={focus === 'body' ? 1 : 0.8} />
          </g>
        )}

        {/* The figure sits still: on the home page only the breath circle moves. */}
        <g>
          {/* 4. FIGURE — the meditator of the book cover: hoodie, hood around the face,
              crossed legs with one foot showing, hands resting with thumbs touching.
              Drawn in the cover's own proportions (1340 × 1840) and scaled into place. */}
          <g transform="translate(0, 52)">
            {/* Soft shadow under figure */}
            <ellipse cx="170" cy="322" rx="100" ry="10" fill="var(--med-shadow)" opacity="0.55" />
            <g transform="translate(66.8 61) scale(0.154)" stroke="var(--med-line)" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round">
              {/* Crossed legs */}
              <path d="M 72,1640 C 43,1560 90,1470 252,1420 C 394,1380 528,1390 670,1400 C 812,1390 946,1380 1088,1420 C 1250,1470 1297,1560 1268,1640 C 1240,1700 1078,1722 670,1722 C 262,1722 100,1700 72,1640 Z" fill={ninja ? url('hoodie-low-ninja') : url('hoodie-low')} />
              <path d="M 1259,1610 C 1126,1560 888,1530 689,1575" fill="none" />
              <path d="M 81,1615 C 233,1585 442,1570 642,1600" fill="none" />

              {/* Hoodie: shoulders and upper arms */}
              <g style={breathes ? TRUNK : undefined}>
              <path d="M 556,702 C 461,708 361,742 315,792 C 273,842 260,942 260,1072 C 260,1212 271,1332 322,1392 L 1018,1392 C 1069,1332 1080,1212 1080,1072 C 1080,942 1067,842 1025,792 C 979,742 879,708 784,702 Z" fill={ninja ? url('hoodie-ninja') : url('hoodie')} stroke="none" />
              <path d="M 322,1392 C 271,1332 260,1212 260,1072 C 260,942 273,842 315,792 C 361,742 461,708 556,702" fill="none" />
              <path d="M 1018,1392 C 1069,1332 1080,1212 1080,1072 C 1080,942 1067,842 1025,792 C 979,742 879,708 784,702" fill="none" />
              <path d="M 404,860 C 388,970 384,1120 404,1260" fill="none" />
              {/* (handsFree: the left forearm comes up over this side, so its seam is not drawn) */}
              {!handsFree && <path d="M 936,860 C 952,970 956,1120 936,1260" fill="none" />}
              </g>

              {/* The foot resting on the other leg (handsFree: the feet stay tucked in, so that
                  nothing in the lap reads as a third hand) */}
              {!handsFree && <>
              <path d="M 238,1412 C 262,1376 400,1384 520,1414 C 600,1434 662,1462 664,1490 C 662,1514 610,1512 560,1504 C 470,1490 330,1470 262,1448 C 236,1440 228,1426 238,1412 Z" fill="var(--med-skin-foot)" />
              {/* Toes */}
              <path d="M 612,1458 C 626,1472 630,1490 620,1506" fill="none" strokeWidth="8" />
              <path d="M 578,1448 C 590,1462 594,1482 586,1500" fill="none" strokeWidth="8" />
              </>}

              {/* Forearms, from the elbows down to the hands resting on the legs */}
              {!handsFree && <g style={breathes ? ARMS : undefined}>
              <path d="M 404,1260 C 428,1318 458,1378 496,1418 L 518,1496 C 436,1490 350,1462 300,1420 C 280,1380 268,1330 268,1290 C 320,1290 370,1276 404,1260 Z" fill={ninja ? url('hoodie-ninja') : url('hoodie')} />
              <path d="M 936,1260 C 912,1318 882,1378 844,1418 L 822,1496 C 904,1490 990,1462 1040,1420 C 1060,1380 1072,1330 1072,1290 C 1020,1290 970,1276 936,1260 Z" fill={ninja ? url('hoodie-ninja') : url('hoodie')} />
              </g>}

              {/* The body axis, in front of the hoodie, as on the cover */}
              <line x1="670" y1="718" x2="670" y2="1420" stroke="var(--med-gravity-line)" strokeWidth={focus === 'body' ? 22 : 9} style={{ opacity: Math.min(1, getOpacity('body') * 1.5) }} className="axis-layer" />

              {/* Hands resting together on the legs, palms joined */}
              {!handsFree && <>
              <path d="M 494,1418 C 566,1398 640,1406 670,1434 L 670,1524 C 616,1540 556,1528 516,1496 Z" fill="var(--med-skin)" />
              <path d="M 846,1418 C 774,1398 700,1406 670,1434 L 670,1524 C 724,1540 784,1528 824,1496 Z" fill="var(--med-skin)" />
              {/* Where the palms meet, and the fingers */}
              <path d="M 670,1440 L 670,1520" fill="none" strokeWidth="9" />
              <path d="M 572,1478 C 606,1490 640,1502 664,1512" fill="none" strokeWidth="7" opacity="0.6" />
              <path d="M 768,1478 C 734,1490 700,1502 676,1512" fill="none" strokeWidth="7" opacity="0.6" />
              <path d="M 566,1410 C 606,1408 646,1416 664,1436" fill="none" strokeWidth="7" opacity="0.6" />
              <path d="M 774,1410 C 734,1408 694,1416 676,1436" fill="none" strokeWidth="7" opacity="0.6" />
              </>}

              {/* The ninja's headband tails, flowing out behind the hood */}
              {ninja && (
                <g fill="none" stroke="var(--axis-attention-ink)" strokeWidth="34" strokeLinecap="round">
                  <path d="M 870,372 C 980,330 1060,250 1170,262" />
                  <path d="M 878,408 C 990,412 1070,380 1160,430" opacity="0.8" />
                </g>
              )}
              {/* Hood, draped onto the shoulders */}
              <g style={breathes ? HEAD : undefined}>
              <path d="M 670,183 C 538,183 448,275 436,424 C 425,554 443,660 490,716 L 850,716 C 897,660 915,554 904,424 C 892,275 802,183 670,183 Z" fill={ninja ? url('hoodie-ninja') : url('hoodie')} />
              {/* Inside of the hood */}
              <path d="M 670,287 C 570,287 498,359 490,459 C 483,577 520,655 580,693 L 760,693 C 820,655 857,577 850,459 C 842,359 770,287 670,287 Z" fill={ninja ? "var(--med-ninja-hood-inner)" : "var(--med-hood-inner)"} />
              {/* Neck */}
              <path d="M 578,600 L 578,712 L 762,712 L 762,600 Z" fill="var(--med-skin-shade)" />
              {/* Collar of the hoodie */}
              <path d="M 545,704 C 600,724 740,724 795,704" fill="none" />
              {/* Light from the beam on the hood */}
              <path d="M 468,414 C 490,283 570,211 670,211 C 770,211 850,283 872,414" fill="none" stroke="var(--med-gold)" strokeWidth="10" opacity="0.18" />
              </g>
            </g>
          </g>

          {/* 4.b FACE */}
          <g transform="translate(0, 52)">
            <g transform="translate(66.8 61) scale(0.154)" stroke="var(--med-line)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
              <g style={breathes ? HEAD : undefined}>
              <path d="M 670,340 C 584,340 527,384 527,479 C 527,583 591,644 670,644 C 749,644 813,583 813,479 C 813,384 756,340 670,340 Z" fill="var(--med-skin)" />
              {/* Shade of the hood on the forehead */}
              <path d="M 533,435 C 549,366 605,345 670,345 C 735,345 791,366 807,435 C 767,400 719,391 670,391 C 621,391 573,400 533,435 Z" fill="var(--med-skin-shade)" stroke="none" opacity="0.8" />
              {ninja ? (
                <>
                  {/* The headband across the forehead */}
                  <path d="M 530,410 C 600,388 740,388 810,410 L 812,438 C 740,418 600,418 528,438 Z" fill="var(--axis-attention-ink)" strokeWidth="8" />
                  {/* The mask over the lower face, and the eyes, open and quiet */}
                  <path d="M 527,492 C 600,478 740,478 813,492 C 813,583 749,644 670,644 C 591,644 527,583 527,492 Z" fill="var(--med-ninja-mask)" />
                  <path d="M 560,500 C 620,512 720,512 780,500" fill="none" stroke="var(--med-ninja-seam)" strokeWidth="8" />
                  <path d="M 568,452 Q 603,432 638,452 Q 603,466 568,452 Z" fill="var(--med-line)" strokeWidth="8" />
                  <path d="M 702,452 Q 737,432 772,452 Q 737,466 702,452 Z" fill="var(--med-line)" strokeWidth="8" />
                  <circle cx="610" cy="449" r="6" fill="var(--med-ninja-eye)" stroke="none" />
                  <circle cx="744" cy="449" r="6" fill="var(--med-ninja-eye)" stroke="none" />
                </>
              ) : (
                <>
              {/* Eyes (closed) */}
              <path d="M 563,453 Q 601,480 640,456" fill="none" strokeWidth="13" />
              <path d="M 700,456 Q 739,480 777,453" fill="none" strokeWidth="13" />
              {/* Nose and smile */}
              <path d="M 651,526 Q 670,539 689,526" fill="none" strokeWidth="11" />
              <path d="M 619,577 Q 670,609 721,577" fill="none" strokeWidth="13" />
                </>
              )}
              </g>
            </g>
          </g>

          {/* d. SPACE RAYS & INFINITY (on chest) */}
          {showAxisSymbols !== 'none' && (
            <g className="axis-layer space-rays" transform="translate(0, 52)">
              <g style={{ opacity: getOpacity('space') }}>{showAxisSymbols === 'all' && (
                <g>
                  {SPACE_RAYS.map((ray, i) => (
                    <path
                      key={i}
                      d={ray.d}
                      stroke={ray.color}
                      strokeWidth="2"
                      fill="none"
                      opacity="0.12"
                    />
                  ))}
                </g>
              )}</g>
              
              {/* The infinity: always with all its colours, in an exercise too (a rule of the sign). */}
              <g style={{ ...(breathes ? SIGN : {}), transformOrigin: '170px 205px', opacity: focus ? (focus === 'space' ? 1 : small ? 0 : 0.18) : 1 }}>
                {/* Dark outline, as on the cover */}
                <path
                  d="M144,205 C144,189 162,189 170,205 C178,221 196,221 196,205 C196,189 178,189 170,205 C162,221 144,221 144,205 Z"
                  fill="none" stroke="var(--med-line)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity="0.85"
                />
                <path
                  d="M144,205 C144,189 162,189 170,205 C178,221 196,221 196,205 C196,189 178,189 170,205 C162,221 144,221 144,205 Z" 
                  fill="none" 
                  stroke={url('rainbow-grad')} 
                  strokeWidth="5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  filter={glow}
                />
              </g>

            </g>
          )}
        </g>

        {/* b. BREATH */}
        {showAxisSymbols !== 'none' && !hideBreathRing && (
          <g className="axis-layer" style={{ opacity: getOpacity('breath') }} transform="translate(0, 52)">
            {isExercise ? (
              // Breathing Exercise Mode: Drive circle size from state
              <motion.g 
                animate={circle}
                transition={transitionConfig}
                style={{ transformOrigin: '170px 180px' }}
              >
                <circle cx="170" cy="180" r="145" fill="none" stroke={AXIS.breath} strokeWidth="3" opacity="0.65" filter={glow} />
                <circle cx="170" cy="180" r="135" fill="none" stroke={AXIS.breath} strokeWidth="1.5" opacity="0.3" />
              </motion.g>
            ) : (
              // Idle Mode: CSS Pulse
              <g className={!reduceMotion && !focus ? 'animate-breath' : ''}>
                <circle cx="170" cy="180" r="145" fill="none" stroke={AXIS.breath} strokeWidth="3" opacity="0.65" filter={glow} />
                <circle cx="170" cy="180" r="135" fill="none" stroke={AXIS.breath} strokeWidth="1.5" opacity="0.3" />
              </g>
            )}
            
          </g>
        )}

        {/* Voice: the hum spreading out from the whole body, on both sides */}
        {voice && (
          <g transform="translate(0, 52)" fill="none" stroke="var(--axis-space-ink)" strokeLinecap="round" filter={glow}>
            {[98, 124, 150].map((r, i) => {
              const cx = 170, cy = 238, t = 0.72;
              const y1 = cy - r * Math.sin(t), y2 = cy + r * Math.sin(t), dx = r * Math.cos(t);
              return (
                <g key={r} opacity={1 - i * 0.22} strokeWidth={5 - i}>
                  <path d={`M ${cx + dx},${y1} A ${r} ${r} 0 0 1 ${cx + dx},${y2}`} />
                  <path d={`M ${cx - dx},${y1} A ${r} ${r} 0 0 0 ${cx - dx},${y2}`} />
                </g>
              );
            })}
          </g>
        )}

        {/* c. FOCUS / ATTENTION */}
        {showAxisSymbols !== 'none' && (
          <g className="axis-layer" style={{ opacity: getAttentionOpacity() }} transform="translate(0, 52)">
            <polygon points="170,118 295,290 45,290" fill="none" stroke={focus === 'attention' ? AXIS.attention : url('attention-grad')} strokeWidth={focus === 'attention' ? 7 : 3} strokeLinejoin="round" filter={glow} />
            <circle cx="170" cy="118" r={focus === 'attention' ? 8 : 4} fill={AXIS.attention} filter={glow} />
          </g>
        )}
      </svg>
    </div>
  );
});
