/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { memo, useLayoutEffect, useMemo, useRef } from "react";
import { TwinkleStars } from "./TwinkleStars";
import {
  type Pt, type PoseMemo, type TreeLeg, type TreeLegs, taiChiPose,
  SHOULDER_Y, HEART_Y, HEM_Y, KNEE_Y, SEAT_PIVOT,
} from "../lib/taiChiPose";

// The head (with its hood), smaller than first drawn: it read too big for the
// body. Now about 1/6 of the height, crown to chin under the hood (a real head
// is about 1/7.5; the hood adds the rest). It shrinks towards the neck, so it
// stays on the shoulders.
const HEAD_SCALE = 0.52;
// The neck: the head sits this much above the shoulders, so a little neck
// shows between them (without it the head looked sunk into the body).
const NECK_LIFT = 6;
// The hand from the wrist (0,0) to the fingertips (0, ~10.4), with a little
// curve for the thumb; the left hand is its mirror, so both thumbs face in.
const HAND_PATH =
  'M -2.2 -0.5 L 2.2 -0.5 C 2.9 1.2 3.3 3.0 3.6 4.4 C 3.8 5.2 3.1 5.6 2.6 5.0 C 2.5 7.4 1.7 10.2 0.2 10.4 C -1.3 10.5 -2.3 8.8 -2.6 6.4 C -2.9 4.0 -2.8 1.6 -2.2 -0.5 Z';


// The body is drawn from one half and its mirror, so the two sides are always
// the same. A smooth curve through points (Catmull-Rom, as cubic Béziers).
const f2 = (n: number) => Math.round(n * 100) / 100;
function through(pts: Pt[]): string {
  let d = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${f2(p1.x + (p2.x - p0.x) / 6)} ${f2(p1.y + (p2.y - p0.y) / 6)} ${f2(p2.x - (p3.x - p1.x) / 6)} ${f2(p2.y - (p3.y - p1.y) / 6)} ${f2(p2.x)} ${f2(p2.y)}`;
  }
  return d;
}
/** A closed outline from its right half (offsets from the middle, top to bottom), mirrored. */
function mirrored(cx: number, half: Pt[]): string {
  const R = half.map(p => ({ x: cx + p.x, y: p.y }));
  const L = [...half].reverse().map(p => ({ x: cx - p.x, y: p.y }));
  return `M ${f2(L[L.length - 1].x)} ${f2(L[L.length - 1].y)} L ${f2(R[0].x)} ${f2(R[0].y)}${through(R)} L ${f2(L[0].x)} ${f2(L[0].y)}${through(L)} Z`;
}
/** The hoodie: neck, sloping shoulders, a little in at the waist, the hem at the hips. */
function hoodiePath(cx: number, top: number, hem: number): string {
  const s = Math.max(0.12, (hem - top) / (HEM_Y - SHOULDER_Y)); // shorter in the bow
  const y = (k: number) => top + k * s;
  return mirrored(cx, [
    { x: 4.6, y: y(-3) }, { x: 9.2, y: y(-2.5) }, { x: 13.2, y: y(-1.6) }, { x: 15.4, y: y(1.2) },
    { x: 14, y: y(9) }, { x: 12, y: y(17) }, { x: 11.2, y: y(24) }, { x: 11.6, y: hem - 2.6 }, { x: 11.5, y: hem },
  ]);
}
/**
 * One leg of the joggers (the right; the left is its mirror): full at the
 * thigh, in at the knee, the calf, gathered into the cuff above the ankle.
 * The knee goes out a little as the body sinks.
 */
function legPath(side: 1 | -1, top: number, sink: number): string {
  const k = sink * 0.4, kneeY = KNEE_Y + sink * 0.45;
  const pts: Pt[] = [
    { x: 11.5, y: top }, { x: 11, y: (top + kneeY) / 2 }, { x: 9.9 + k, y: kneeY },
    { x: 10.1 + k * 0.5, y: (kneeY + 279) / 2 - 1 }, { x: 9.6, y: 279.5 },
  ];
  const inner: Pt[] = [
    { x: 3.4, y: 279.5 }, { x: 3.0 + k * 0.5, y: (kneeY + 279) / 2 }, { x: 2.7 + k, y: kneeY }, { x: 1.2, y: (top + kneeY) / 2 + 2 }, { x: 0.2, y: top + 3 },
  ];
  const X = (p: Pt) => ({ x: 200 + side * p.x, y: p.y });
  const o = pts.map(X), i = inner.map(X);
  return `M ${f2(200 + side * 0.2)} ${f2(top)} L ${f2(o[0].x)} ${f2(o[0].y)}${through(o)} L ${f2(i[0].x)} ${f2(i[0].y)}${through(i)} Z`;
}
/**
 * A sleeve: the upper arm a little slimmer at the shoulder, fuller at the
 * elbow, the forearm narrowing to the cuff. Drawn as rounded joints joined by
 * tapered pieces; the same on both arms.
 */
const SLEEVE_R = { shoulder: 3.5, elbow: 4.6, wrist: 4.1 };
function sleeveParts(s: Pt, e: Pt, h: Pt, grow = 0): string[] {
  const seg = (a: Pt, b: Pt, ra: number, rb: number) => {
    const l = Math.max(1e-3, Math.hypot(b.x - a.x, b.y - a.y));
    const nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
    return `M ${f2(a.x + nx * ra)} ${f2(a.y + ny * ra)} L ${f2(b.x + nx * rb)} ${f2(b.y + ny * rb)} L ${f2(b.x - nx * rb)} ${f2(b.y - ny * rb)} L ${f2(a.x - nx * ra)} ${f2(a.y - ny * ra)} Z`;
  };
  const dot = (c: Pt, r: number) => `M ${f2(c.x - r)} ${f2(c.y)} a ${f2(r)} ${f2(r)} 0 1 0 ${f2(2 * r)} 0 a ${f2(r)} ${f2(r)} 0 1 0 ${f2(-2 * r)} 0 Z`;
  const r = { s: SLEEVE_R.shoulder + grow, e: SLEEVE_R.elbow + grow, h: SLEEVE_R.wrist + grow };
  return [dot(s, r.s), seg(s, e, r.s, r.e), dot(e, r.e), seg(e, h, r.e, r.h), dot(h, r.h)];
}

/**
 * A leg of the joggers through its joints (the Tree, where the knee bends and
 * lifts): full at the hip, in at the knee, slimmer to the cuff. An outline
 * round the line hip → knee → ankle, as smooth as the straight legs.
 */
function jointLegPath(hip: Pt, knee: Pt, ankle: Pt): string {
  const lerp = (a: Pt, b: Pt, k: number): Pt => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
  // The leg ends where the cuff begins, a little above the ankle.
  const shinLen = Math.max(1e-3, Math.hypot(ankle.x - knee.x, ankle.y - knee.y));
  const end = lerp(ankle, knee, 1.6 / shinLen);
  const pts = [hip, lerp(hip, knee, 0.5), knee, lerp(knee, end, 0.5), end];
  const radii = [5.6, 4.7, 3.7, 3.5, 3.1];
  const normals = pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.max(1e-6, Math.hypot(dx, dy));
    return { x: -dy / l, y: dx / l };
  });
  const A = pts.map((p, i) => ({ x: p.x + normals[i].x * radii[i], y: p.y + normals[i].y * radii[i] }));
  const B = pts.map((p, i) => ({ x: p.x - normals[i].x * radii[i], y: p.y - normals[i].y * radii[i] })).reverse();
  return `M ${f2(A[0].x)} ${f2(A[0].y)}${through(A)} L ${f2(B[0].x)} ${f2(B[0].y)}${through(B)} Z`;
}

// A bare foot seen from the front (the right; the left is its mirror): from
// the ankle in the cuff, widening to the toes, which turn a little outward.
const FOOT_X = 6.5;
const FOOT_PATH =
  'M -2.7 -1 L 2.7 -1 C 2.9 1.4 3.4 3.1 4.6 4.5 C 5.5 5.6 5.4 6.8 4.4 7.2 C 3.2 7.6 1.2 7.7 -1.2 7.6 C -3.0 7.5 -4.0 6.9 -3.9 5.8 C -3.8 4.6 -3.1 3.2 -2.7 -1 Z';
// The toes as soft creases rather than separate circles.
const TOE_CREASES =
  'M -1.8 5.8 L -1.9 7.4 M -0.2 6.0 L -0.2 7.5 M 1.4 5.9 L 1.5 7.4 M 3.0 5.5 L 3.3 7.0';

// Seated cross-legged (the metronome, the swaying): the floor, and the point
// at the hips the body turns about when it sways.
const SEAT_FLOOR = 254.5;
/** The crossed legs, seen from the front: each shin crosses to the other
 *  side, its foot resting under the other knee; the left shin in front. The
 *  thighs come down from the hips to the knees, which rest near the floor. */
const SeatedLegs = memo(function SeatedLegs() {
  const X = (s: number, x: number) => f2(200 + s * x);
  // A thigh, from the hip down to the knee near the floor (behind the shins).
  const thigh = (s: 1 | -1) => `M ${X(s, 0.6)} 237 L ${X(s, 12.4)} 236 C ${X(s, 20)} 238 ${X(s, 27)} 240.5 ${X(s, 30.5)} 245 C ${X(s, 32.2)} 248 ${X(s, 31.2)} 252.2 ${X(s, 27.4)} 252.8 C ${X(s, 20)} 251.8 ${X(s, 8)} 250 ${X(s, 0.6)} 249.4 Z`;
  // A shin, from the knee across to the ankle on the other side (in front of the thighs).
  const shin = (s: 1 | -1) => `M ${X(s, 27)} 246.6 C ${X(s, 14)} 246.8 ${X(-s, 2)} 247.8 ${X(-s, 12)} 248.6 L ${X(-s, 12.4)} 253.8 C ${X(-s, 2)} 254.1 ${X(s, 14)} 254.2 ${X(s, 27.6)} 253.4 C ${X(s, 30)} 252.6 ${X(s, 29.8)} 247.4 ${X(s, 27)} 246.6 Z`;
  // A foot, past the ankle, resting under the other knee: the sole a little up, the toes outward.
  const foot = (s: 1 | -1) => (
    <g key={`f${s}`}>
      <path d={`M ${X(-s, 12.2)} 248.4 C ${X(-s, 17)} 247.4 ${X(-s, 22.5)} 247.6 ${X(-s, 25.2)} 249.4 C ${X(-s, 26.4)} 250.6 ${X(-s, 25.8)} 252.6 ${X(-s, 23.6)} 253.2 C ${X(-s, 19)} 254 ${X(-s, 15)} 253.9 ${X(-s, 12.2)} 253.4 Z`} fill="var(--tc-skin)" />
      <path d={`M ${X(-s, 14)} 249.6 C ${X(-s, 18)} 249 ${X(-s, 22)} 249.2 ${X(-s, 24)} 250.4`} stroke="var(--tc-skin-shade)" strokeWidth={1.1} fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3].map(k => <circle key={k} cx={X(-s, 25 - k * 0.25)} cy={249.6 + k * 0.95} r={0.6 - k * 0.07} fill="var(--tc-skin-shade)" />)}
    </g>
  );
  return (
    <g id="tc-seated-legs">
      <g fill="url(#tc-pants-shade)" stroke="var(--tc-line)" strokeWidth="0.5">
        {([-1, 1] as const).map(s => <path key={`t${s}`} d={thigh(s)} />)}
        {([-1, 1] as const).map(s => (
          <path key={`k${s}`} fill="none" strokeOpacity={0.6} d={`M ${X(s, 9)} 240.2 q ${s * 4} 0.6 ${s * 8} 2.2`} />
        ))}
        {/* the right knee's shin behind, the left knee's in front */}
        <path d={shin(1)} />
        <path d={shin(-1)} />
        <path fill="none" strokeOpacity={0.55} d={`M ${X(-1, 24)} 248.2 q -1.8 2 -1.4 4.6 M ${X(1, 24)} 248.2 q 1.8 2 1.4 4.6`} />
      </g>
      {/* both feet show, tucked under the knees, the same on each side */}
      {foot(1)}
      {foot(-1)}
      {([-1, 1] as const).map(s => <rect key={`c${s}`} x={s < 0 ? f2(200 - 12.4 - 2.4) : f2(200 + 12.4 - 0.2)} y={248.4} width={2.6} height={5.6} rx={0.9} fill="var(--tc-line)" />)}
    </g>
  );
});


/** A bare foot (as on the earth), at an ankle, turned by `rot` degrees. */
function Foot({ at, side, rot = 0 }: { at: Pt; side: 1 | -1; rot?: number }) {
  return (
    <g transform={`translate(${f2(at.x)}, ${f2(at.y)}) rotate(${f2(rot)}) translate(0, 2) scale(${side}, 1)`}>
      <path d={FOOT_PATH} fill="var(--tc-skin)" />
      <path d="M -2.7 -1 L 2.7 -1 L 2.8 0.6 L -2.8 0.6 Z" fill="var(--tc-skin-shade)" />
      <path d={TOE_CREASES} stroke="var(--tc-skin-crease)" strokeWidth="0.55" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** The cuff at an ankle, along the shin. */
function Cuff({ knee, ankle }: { knee: Pt; ankle: Pt }) {
  const deg = (Math.atan2(-(ankle.x - knee.x), ankle.y - knee.y) * 180) / Math.PI;
  return <rect x={-3.3} y={-2} width={6.6} height={4} rx={1.4} fill="var(--tc-line)" transform={`translate(${f2(ankle.x)}, ${f2(ankle.y)}) rotate(${f2(deg)})`} />;
}

/**
 * The Tree's legs. The standing leg and its foot stay planted; the lifted
 * leg is drawn in front, its knee out, its foot resting low against the
 * inside of the standing calf, the toes tucked just behind it.
 */
function TreeLegsDrawing({ legs }: { legs: TreeLegs }) {
  const ls = legs.liftSide, ss = -ls as 1 | -1;
  const side = (s: 1 | -1) => s < 0
    ? { hip: legs.hipL, knee: legs.kneeL, ankle: legs.ankleL }
    : { hip: legs.hipR, knee: legs.kneeR, ankle: legs.ankleR };
  const st = side(ss), up = side(ls);
  const fold = (j: { hip: Pt; knee: Pt; ankle: Pt }) => {
    const k = j.knee;
    return `M ${f2(k.x - 3)} ${f2(k.y - 0.8)} q 3 1.3 6 0 M ${f2(k.x - 2.4)} ${f2(k.y + 3)} q 2.4 1 4.8 0`;
  };
  return (
    <g id="tc-tree-legs">
      {/* the lifted foot first: its toes tuck behind the standing ankle */}
      <Foot at={up.ankle} side={ls} rot={legs.footRot} />
      <Foot at={st.ankle} side={ss} />
      <g fill="url(#tc-pants-shade)" stroke="var(--tc-line)" strokeWidth="0.5">
        <path d={jointLegPath(st.hip, st.knee, st.ankle)} />
        <path fill="none" strokeOpacity={0.6} d={fold(st)} />
        <Cuff knee={st.knee} ankle={st.ankle} />
        <path d={jointLegPath(up.hip, up.knee, up.ankle)} />
        <path fill="none" strokeOpacity={0.6 * (1 - legs.lift)} d={fold(up)} />
        <Cuff knee={up.knee} ankle={up.ankle} />
      </g>
    </g>
  );
}

interface TaiChiHeroProps {
  breathForce: number; // 0 to 1
  isRising: boolean; // true = inhaling, false = exhaling
  /** A word over the picture (the slow demonstration's phase); said politely to a screen reader as it changes. */
  breathStateText: string;
  movementType: "taichi" | "lotus" | "bow" | "be-like-a-flower-5-5" | string;
  /** Not running: show the movement's resting pose. */
  idle?: boolean;
  /** Only the figure and the earth, on the page's own sky (the Practice cards). */
  bare?: boolean;
  /** Only the figure, without its earth, axis or the light under the feet: for
   *  a picture that draws its own ground (Chapter 1's "Gravity and thoughts"). */
  figureOnly?: boolean;
  /** Only the sky, the earth, the axis and the light behind the figure, for
   *  the 3D figure to stand in front of (TaiChiHero3D). */
  backdrop?: boolean;
  /** "natural": standing at ease, the arms hanging close to the body (the
   *  chapters' animations); the practices keep the Tai Chi stance. */
  stance?: "taichi" | "natural";
  /** Seated cross-legged on the floor, the hands resting in the lap (the
   *  metronome, the swaying): the same person. */
  seated?: boolean;
  /** Seated: how far the body leans, in degrees (+ to the person's left, as
   *  seen, to the right), turning at the hips; the legs stay where they are. */
  sway?: number;
  /** Standing at ease: the arms drawn up and out a little (0–1). */
  armsUp?: number;
  /** The Tree: which of the person's legs lifts (they take turns, cycle by cycle). */
  treeLeg?: TreeLeg;
}

// ── Light trails: each palm leaves a soft trail that fades in under a
// second, so the path of the movement can be seen (the arc of the 5-5, the
// Lotus's V, the circles of Cloud Hands). Kept as the last moments' palms.
const TRAIL_MS = 900;
// Lines kept ready for the trail (a point every 16 ms or more, for 900 ms: at most 57).
const TRAIL_MAX = 64;
type TrailPt = { t: number; l: Pt; r: Pt };

/** Draws the trail into its ready lines (two per step, left and right palm); returns how many show. */
function drawTrail(g: SVGGElement, pts: TrailPt[], now: number, shown: number): number {
  const lines = g.children;
  let k = 0;
  const set = (el: Element, a: Pt, b: Pt, w: number, o: number) => {
    el.setAttribute('x1', String(a.x)); el.setAttribute('y1', String(a.y));
    el.setAttribute('x2', String(b.x)); el.setAttribute('y2', String(b.y));
    el.setAttribute('stroke-width', String(w)); el.setAttribute('opacity', String(o));
    el.removeAttribute('display');
  };
  for (let i = Math.max(1, pts.length - TRAIL_MAX); i < pts.length; i++) {
    const p = pts[i], q = pts[i - 1];
    const fresh = 1 - Math.min(1, (now - p.t) / TRAIL_MS);
    const o = 0.5 * fresh * fresh;
    const w = 0.4 + 2.2 * fresh;
    set(lines[k++], q.l, p.l, w, o);
    set(lines[k++], q.r, p.r, w, o);
  }
  for (let i = k; i < shown; i++) lines[i].setAttribute('display', 'none');
  return k;
}

export default function TaiChiHero({
  breathForce,
  isRising,
  breathStateText,
  movementType: givenType,
  idle = false,
  bare = false,
  figureOnly = false,
  backdrop = false,
  stance = "taichi",
  seated = false,
  sway = 0,
  armsUp = 0,
  treeLeg = "right",
}: TaiChiHeroProps) {
  const natural = stance === "natural" || seated;
  // The Tai Chi flows move as the 5-5 Sync (from Theodoros's video), in their own rhythms.
  const movementType = givenType === "taichi" ? "5-5" : givenType;

  const bf = breathForce;
  // The pose's memory of the last frame drawn, so elbows and hands carry on
  // from where they were. The drawing works on a copy and the copy is kept
  // once the frame is on screen, so drawing itself changes nothing.
  const poseMemoRef = useRef<PoseMemo>({});
  const lastPose = poseMemoRef.current;
  const poseMemo: PoseMemo = lastPose.type !== movementType || idle ? { type: movementType } : { ...lastPose };
  const { sL, sR, eL: eLf, hL: hLf, eR, hR, leftRot, rightRot: rightHandRotation, palmVis, bodyShift, sinkY, torsoBendY, leanBackY, bowBend, legs } =
    taiChiPose({ bf, isRising, movementType, idle, natural, seated, sway, armsUp, treeLeg }, poseMemo);
  useLayoutEffect(() => { poseMemoRef.current = poseMemo; });

  // The palms' light trails (see TRAIL_MS): the points are gathered and the
  // lines set after each frame is drawn, straight on the ready lines.
  const showTrail = !idle && !bare && !backdrop;
  const palmAt = (h: Pt, rot: number): Pt => {
    const r = (rot * Math.PI) / 180;
    return { x: h.x - 5 * Math.sin(r), y: h.y + 5 * Math.cos(r) + sinkY };
  };
  const palmL = palmAt(hLf, leftRot), palmR = palmAt(hR, rightHandRotation);
  const trailRef = useRef<{ type?: string; pts: TrailPt[]; shown: number }>({ pts: [], shown: 0 });
  const trailG = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const tr = trailRef.current;
    const now = performance.now();
    if (!showTrail || tr.type !== movementType) { tr.type = movementType; tr.pts = []; }
    if (showTrail) {
      const pts = tr.pts;
      const last = pts[pts.length - 1];
      // A jump (a new practice, a new phase that starts elsewhere) starts afresh.
      if (last && Math.hypot(last.l.x - palmL.x, last.l.y - palmL.y) > 20) pts.length = 0;
      if (!last || now - last.t > 16) pts.push({ t: now, l: palmL, r: palmR });
      while (pts.length && now - pts[0].t > TRAIL_MS) pts.shift();
    }
    if (trailG.current) tr.shown = drawTrail(trailG.current, tr.pts, now, tr.shown);
  });

  // The axis of gravity: in the Tree it moves with the body over the standing foot.
  const axisShift = legs ? legs.shift : 0;
  const axisRef = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    axisRef.current?.setAttribute('transform', `translate(${axisShift.toFixed(2)} 0)`);
  });

  // The figure and the earth, framed: in the practice picture closer than at
  // first (the figure about two thirds of the height, the open arms still in),
  // feet a little lower; small pictures (bare) keep their framing.
  // Seated, the floor is at SEAT_FLOOR rather than under the standing soles.
  const floorY = seated ? SEAT_FLOOR : 283;
  const sceneTf = bare
    ? `translate(200, 320) scale(1.8) translate(-200, -${floorY})`
    : `translate(200, 336) scale(2.3) translate(-200, -${floorY})`;

  // The collar and the pocket follow the torso as it bends (drawstrings, pocket).
  const collarTopY = SHOULDER_Y + torsoBendY + leanBackY;
  const torsoScale = Math.max(0.12, (HEM_Y - collarTopY) / (HEM_Y - SHOULDER_Y));
  const pocketTopY = HEM_Y - 14 + torsoBendY * 0.35 + leanBackY * 0.35;

  // Drawn once and kept (see the layers below).
  // Each on a layer of its own (will-change): the figure moving over them
  // then never makes the browser draw their blurs (the earth's air, the beam)
  // again; they are drawn once and only placed.
  const staticSky = useMemo(() => (
      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ willChange: 'transform' }} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
        <defs>
          {/* The night sky */}
          <linearGradient id="tc-northern-lights-base" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--tc-sky-0)" />
            <stop offset="25%" stopColor="var(--tc-sky-1)" />
            <stop offset="50%" stopColor="var(--tc-sky-2)" />
            <stop offset="80%" stopColor="var(--tc-sky-3)" />
            <stop offset="100%" stopColor="var(--tc-sky-0)" />
          </linearGradient>

          {/* The axis's glow */}
          <filter id="tc-beam-glow" x="-50%" y="-10%" width="200%" height="120%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* The sign's glow: its area is set in the sign's own units, wide enough
              (±3 blur radii) that the glow fades out round, never cut to a box. */}
          <filter id="tc-aura-glow" filterUnits="userSpaceOnUse" x="-40" y="-36" width="80" height="72">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* The earth's air */}
          <filter id="tc-earth-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="15" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* The rainbow of the infinity sign */}
          <linearGradient id="tc-rainbow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--sign-rainbow-1)" />
            <stop offset="25%" stopColor="var(--sign-rainbow-2)" />
            <stop offset="50%" stopColor="var(--sign-rainbow-3)" />
            <stop offset="75%" stopColor="var(--sign-rainbow-4)" />
            <stop offset="100%" stopColor="var(--sign-rainbow-5)" />
          </linearGradient>

          {/* The earth's oceans */}
          <radialGradient id="tc-ocean-grad" cx="50%" cy="10%" r="90%">
            <stop offset="0%" stopColor="var(--globe-ocean-0)" />
            <stop offset="60%" stopColor="var(--globe-ocean-1)" />
            <stop offset="100%" stopColor="var(--globe-ocean-2)" />
          </radialGradient>

          {/* The earth's lands */}
          <linearGradient id="tc-land-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--globe-land-0)" />
            <stop offset="50%" stopColor="var(--globe-land-1)" />
            <stop offset="100%" stopColor="var(--globe-land-2)" />
          </linearGradient>

          {/* The dawn light that grows with the inhale */}
          <radialGradient id="tc-northern-lights-active" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="var(--tc-aurora-1)" stopOpacity="0.6" />
            <stop offset="40%" stopColor="var(--tc-aurora-2)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--tc-sky-0)" stopOpacity="0" />
          </radialGradient>

          {/* The clothes: light from above, a little darker towards the hem */}
          <linearGradient id="tc-hoodie-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--tc-hoodie-top)" />
            <stop offset="45%" stopColor="var(--tc-hoodie)" />
            <stop offset="100%" stopColor="var(--tc-hoodie-bottom)" />
          </linearGradient>
          <linearGradient id="tc-pants-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--tc-band)" />
            <stop offset="100%" stopColor="var(--tc-hood-inner)" />
          </linearGradient>
          {/* Light behind the figure, so its outline reads against the night */}
          <radialGradient id="tc-backlight">
            <stop offset="0%" stopColor="var(--tc-rim)" stopOpacity="0.55" />
            <stop offset="55%" stopColor="var(--tc-backlight)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--tc-backlight)" stopOpacity="0" />
          </radialGradient>
          {/* Under the feet */}
          <radialGradient id="tc-foot-shadow">
            <stop offset="0%" stopColor="var(--tc-shadow)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--tc-shadow)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* The sky */}
        {!bare && <rect width="400" height="400" fill="url(#tc-northern-lights-base)" />}
      </svg>
  ), [bare]);
  const staticScene = useMemo(() => (
      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ willChange: 'transform' }} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
        {/* The figure and its earth, framed */}
        <g transform={sceneTf}>
          {/* THE AXIS OF GRAVITY, through the earth and the body. In the Tree
              the axis goes over with the body, onto the standing foot: moved
              each frame through axisRef, so this layer is still drawn once. */}
          <g ref={axisRef}>
          {/* Under the earth: gold, with a rich glow */}
          <line
            x1="200"
            y1="284"
            x2="200"
            y2="400"
            stroke="var(--tc-axis-root)"
            strokeWidth="3.2"
            filter="url(#tc-beam-glow)"
            opacity={0.85}
          />
          {/* Above the earth: the axis, thinner, fading softly towards the top */}
          <linearGradient id="tc-axis-fade" gradientUnits="userSpaceOnUse" x1="0" y1="284" x2="0" y2="60">
            <stop offset="0%" stopColor="var(--tc-axis)" stopOpacity="0.85" />
            <stop offset="55%" stopColor="var(--tc-axis)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--tc-axis)" stopOpacity="0" />
          </linearGradient>
          <line x1="200" y1="60" x2="200" y2="284" stroke="url(#tc-axis-fade)" strokeWidth="1.8" filter="url(#tc-beam-glow)" opacity={0.6} />
          <line x1="200" y1="60" x2="200" y2="284" stroke="url(#tc-axis-fade)" strokeWidth="0.8" />
          </g>

          {/* THE EARTH AT THE BOTTOM */}
          {/* Its air, a soft blue ring */}
          <circle
            cx="200"
            cy="500"
            r="216"
            fill="none"
            stroke="var(--globe-air)"
            strokeWidth="4"
            opacity="0.25"
            filter="url(#tc-earth-glow)"
          />

          {/* The globe, its oceans */}
          {/* Its rim catches the light most under the figure and fades towards
              the sides, as the home page's earth does */}
          <linearGradient id="tc-globe-rim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--globe-rim)" stopOpacity="0.2" />
            <stop offset="30%" stopColor="var(--globe-rim)" stopOpacity="0.5" />
            <stop offset="50%" stopColor="var(--globe-rim)" stopOpacity="1" />
            <stop offset="70%" stopColor="var(--globe-rim)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--globe-rim)" stopOpacity="0.2" />
          </linearGradient>
          <circle cx="200" cy="500" r="215" fill="url(#tc-ocean-grad)" stroke="url(#tc-globe-rim)" strokeWidth={0.8} />

          {/* The lands, inside the globe */}
          <g clipPath="url(#tc-earth-clip)">
            <clipPath id="tc-earth-clip">
              <circle cx="200" cy="500" r="215" />
            </clipPath>

            {/* Europe and the Mediterranean */}
            <path
              d="M 120 400 Q 140 375 160 380 T 195 365 T 220 370 T 250 355 T 280 375 L 305 410 Q 280 432 250 430 T 180 415 Z"
              fill="url(#tc-land-grad)"
              opacity="0.8"
            />

            {/* Africa */}
            <path
              d="M 115 410 Q 140 420 170 422 T 190 435 T 230 440 T 260 420 T 290 445 Q 260 482 240 500 T 210 528 T 190 550 T 165 520 Z"
              fill="url(#tc-land-grad)"
              opacity="0.88"
            />

            {/* The Middle East and India */}
            <path
              d="M 285 362 Q 300 375 320 370 T 345 390 T 330 415 T 290 425 Z"
              fill="url(#tc-land-grad)"
              opacity="0.85"
            />

            {/* The shade towards the globe's edge */}
            <radialGradient id="tc-earth-shading" cx="50%" cy="10%" r="90%">
              <stop offset="0%" stopColor="var(--globe-shade)" stopOpacity="0" />
              <stop offset="75%" stopColor="var(--globe-shade)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--globe-edge)" stopOpacity="0.95" />
            </radialGradient>
            <circle cx="200" cy="500" r="215" fill="url(#tc-earth-shading)" />
          </g>

        </g>
      </svg>
  ), [sceneTf]);

  return (
    <div className={bare ? 'relative w-full aspect-square flex items-center justify-center' : 'relative w-full aspect-square bg-[var(--tc-stage)] rounded-2xl overflow-hidden border border-[var(--tc-frame)] shadow-2xl flex items-center justify-center'}>
      {/* The picture is drawn in layers. What never changes (the sky, the beam and
          the earth with their soft glows) is drawn once and kept; what moves with
          the breath (the light trails, the figure) is drawn on its own layers,
          and the light that rises and falls is a plain change of opacity. The
          stars twinkle by themselves (CSS), drawn once. A single picture had
          every glow drawn again on every frame, which made the movement
          stutter on phones. Everything here is a picture: hidden from screen
          readers, which hear the phase from the page. */}
      {staticSky}
      {!bare && (<>
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[var(--tc-sky-0)]" style={{ opacity: 0.4 * (1 - bf) }} />
      <svg aria-hidden="true" focusable="false" className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400" style={{ opacity: bf }}>
        <rect width="400" height="400" fill="url(#tc-northern-lights-active)" />
      </svg>
      <svg aria-hidden="true" focusable="false" className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400">
        {/* The stars, brighter with the inhale */}
        <g opacity={0.3 + 0.7 * bf}>
          <TwinkleStars seed="taichi_stars_v2" />
        </g>
      </svg>
      </>)}
      {!figureOnly && staticScene}
      <svg aria-hidden="true" focusable="false" className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400">
        {/* The figure and its earth, framed */}
        <g transform={sceneTf}>
          {/* Light rising up the axis with the breath */}
          {!figureOnly && (<>
          <circle
            cx={200 + axisShift}
            cy={284 - breathForce * 200}
            r={2 + breathForce * 4}
            fill="var(--tc-pulse-1)"
            opacity={1 - breathForce}
          />
          <circle
            cx={200 + axisShift}
            cy={284 - ((breathForce + 0.5) % 1) * 200}
            r={1 + ((breathForce + 0.5) % 1) * 3}
            fill="var(--tc-pulse-2)"
            opacity={1 - ((breathForce + 0.5) % 1)}
          />
          </>)}

          {/* Light behind the figure: always a little, more with the inhale */}
          {!bare && (
            <ellipse cx={200 + bodyShift} cy={226 + sinkY} rx={42} ry={66} fill="url(#tc-backlight)" opacity={0.35 + 0.4 * bf} />
          )}
          {/* The figure stands on the earth: a soft shadow under the feet, and
              under each sole a small darker one where it presses (a little
              wider as the knees soften); in the Tree the lifted foot's fades
              as it leaves the earth. */}
          {!figureOnly && (seated
            ? <ellipse cx={200} cy={SEAT_FLOOR + 0.6} rx={36} ry={3} fill="url(#tc-foot-shadow)" />
            : <>
              <ellipse cx={200 + (legs ? legs.shift * 0.7 : 0)} cy={289} rx={17 - (legs ? 5 * legs.lift : 0)} ry={2.6} fill="url(#tc-foot-shadow)" />
              {([-1, 1] as const).map(side => {
                const up = legs && legs.liftSide === side ? legs.lift : 0;
                return up < 0.98 && (
                  <ellipse key={side} cx={200 + side * (FOOT_X + 0.8)} cy={291.1} rx={(5.6 + 0.25 * sinkY) * (1 - 0.4 * up)} ry={1.8}
                    fill="url(#tc-foot-shadow)" opacity={1 - up} />
                );
              })}
            </>)}
          {!backdrop && (<>
          {seated && <SeatedLegs />}

          {/* The Tree: the legs through their joints, one of them lifted */}
          {!seated && legs && <TreeLegsDrawing legs={legs} />}

          {/* THE FIGURE: drawn from one half and its mirror, so both sides match */}
          {/* Bare feet on the earth */}
          {!seated && !legs && ([-1, 1] as const).map(side => (
            <g key={side} id={side < 0 ? 'tc-left-foot' : 'tc-right-foot'} transform={`translate(${200 + side * FOOT_X}, 283) scale(${side}, 1)`}>
              <path d={FOOT_PATH} fill="var(--tc-skin)" />
              <path d="M -2.7 -1 L 2.7 -1 L 2.8 0.6 L -2.8 0.6 Z" fill="var(--tc-skin-shade)" />
              <path d={TOE_CREASES} stroke="var(--tc-skin-crease)" strokeWidth="0.55" strokeLinecap="round" fill="none" />
            </g>
          ))}

          {/* LEGS: joggers in the meditator's green, so it is the same person everywhere */}
          {!seated && !legs && <g id="tc-legs" fill="url(#tc-pants-shade)" stroke="var(--tc-line)" strokeWidth="0.5" transform={bodyShift ? `translate(0, 283) skewX(${(-Math.atan2(bodyShift, 38) * 180) / Math.PI}) translate(0, -283)` : undefined}>
            {([-1, 1] as const).map(side => <path key={side} d={legPath(side, HEM_Y - 3 + sinkY, sinkY)} />)}
            {/* Soft folds at the knees, and where the cuff gathers */}
            {([-1, 1] as const).map(side => {
              const kx = 200 + side * (6.3 + sinkY * 0.4), ky = KNEE_Y + sinkY * 0.45;
              return (
                <path key={side} fill="none" strokeOpacity={0.6}
                  d={`M ${f2(kx - 3.2)} ${f2(ky - 1)} q 3.2 1.4 6.4 0 M ${f2(kx - 2.6)} ${f2(ky + 3)} q 2.6 1.1 5.2 0 M ${200 + side * 3.6} 276.5 q ${side * 3} 1.2 ${side * 5.8} 0`} />
              );
            })}
            {/* Cuffs */}
            {([-1, 1] as const).map(side => <rect key={side} x={200 + side * FOOT_X - 3.3} y={279} width={6.6} height={4} rx={1.4} fill="var(--tc-line)" />)}
          </g>}

          <g id="tc-upper" transform={seated ? (sway ? `rotate(${-sway} 200 ${SEAT_PIVOT})` : undefined) : sinkY ? `translate(0, ${sinkY})` : undefined}>
          {/* TORSO / HOODIE */}
          <g id="tc-torso" fill="url(#tc-hoodie-shade)" transform={bodyShift ? `translate(${bodyShift}, 0)` : undefined}>
            {/* The shoulders slope up to the neck, the waist comes in a little; a light edge from behind */}
            <path stroke="var(--tc-rim)" strokeOpacity={bare ? 0 : 0.22} strokeWidth={0.7} strokeLinejoin="round" d={hoodiePath(200, collarTopY, HEM_Y)} />
            {/* The hood's drawstrings, hanging softly from the collar */}
            <path
              d={`M 197.6 ${f2(collarTopY + 1.2)} Q 197.1 ${f2(collarTopY + 6.5 * torsoScale)} 197.8 ${f2(collarTopY + 11.5 * torsoScale)} M 202.4 ${f2(collarTopY + 1.2)} Q 202.9 ${f2(collarTopY + 6.5 * torsoScale)} 202.2 ${f2(collarTopY + 11.5 * torsoScale)}`}
              fill="none"
              stroke="var(--tc-hood-inner)"
              strokeWidth="0.75"
              strokeLinecap="round"
            />
            {/* The ribbed band at the hem */}
            <path d={`M 188.4 ${HEM_Y - 2.6} L 211.6 ${HEM_Y - 2.6} L 211.5 ${HEM_Y} L 188.5 ${HEM_Y} Z`} fill="var(--tc-band)" opacity={0.85} />
            {/* The kangaroo pocket, its curves soft */}
            <path
              d={`M 191.5 ${f2(pocketTopY)} Q 200 ${f2(pocketTopY + 0.8)} 208.5 ${f2(pocketTopY)} L 210.4 ${HEM_Y - 3} L 189.6 ${HEM_Y - 3} Z`}
              fill="var(--tc-pocket)"
              stroke="var(--tc-line)"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
            <path
              d={`M 191.5 ${f2(pocketTopY)} Q 193.8 ${f2((pocketTopY + HEM_Y - 3) / 2)} 194.6 ${HEM_Y - 7.5} M 208.5 ${f2(pocketTopY)} Q 206.2 ${f2((pocketTopY + HEM_Y - 3) / 2)} 205.4 ${HEM_Y - 7.5}`}
              fill="none"
              stroke="var(--tc-line)"
              strokeWidth="0.5"
              strokeLinecap="round"
            />
          </g>

          {/* NECK: from under the hood down into the hoodie's collar, a little narrower at the top */}
          <g id="tc-neck" transform={bodyShift ? `translate(${bodyShift * 1.07}, 0)` : undefined}>
            <path
              d={`M 196.9 ${206 + torsoBendY + leanBackY * 1.5 - NECK_LIFT - 3} L 203.1 ${206 + torsoBendY + leanBackY * 1.5 - NECK_LIFT - 3} L 204.3 ${SHOULDER_Y + torsoBendY + leanBackY + 1} L 195.7 ${SHOULDER_Y + torsoBendY + leanBackY + 1} Z`}
              fill="var(--tc-skin)"
            />
            {/* the hood's shadow on the neck */}
            <rect x="196.9" y={206 + torsoBendY + leanBackY * 1.5 - NECK_LIFT - 3} width="6.2" height="2.4" fill="var(--tc-skin-shade)" />
          </g>
          <g id="tc-head-group" transform={`translate(${200 + bodyShift * 1.15}, ${206 + torsoBendY + leanBackY * 1.5 - NECK_LIFT}) scale(${HEAD_SCALE * (0.85 + bowBend * 0.15)}) translate(-200, -206)`}>
            {/* THE HOOD, its base draping onto the collar. No face: the dark
                inside of the hood (the author's decision). */}
            <g id="tc-hood" fill="var(--tc-hoodie)" stroke="var(--tc-line)" strokeWidth="0.5">
              {!bare && (
                <path
                  d="M 180 205 C 175 193 177 172 188 164 C 194 159 206 159 212 164 C 223 172 225 193 220 205"
                  fill="none"
                  stroke="var(--tc-rim)"
                  strokeOpacity={0.28}
                  strokeWidth={2.0}
                />
              )}
              <path
                d="M 180 205 C 175 193 177 172 188 164 C 194 159 206 159 212 164 C 223 172 225 193 220 205 C 213 210 187 210 180 205 Z"
                fill="var(--tc-hood)"
              />
              {/* The dark inside of the hood */}
              <path
                d="M 185 203 C 182 194 184 178 191 172 C 196 168 204 168 209 172 C 216 178 218 194 215 203 C 209 207 191 207 185 203 Z"
                fill="var(--tc-hood-inner)"
              />
              {/* A soft seam along the hood */}
              <path
                d="M 183 204 C 179 193 181 175 190 168 C 195 164 205 164 210 168 C 219 175 221 193 217 204"
                fill="none"
                stroke="var(--tc-band)"
                strokeWidth="0.7"
              />
            </g>
          </g>

          {/* ARMS & HANDS (from the pose) */}
          {/* A light edge round the sleeves, from the light behind */}
          {!bare && (
            <g fill="var(--tc-rim)" opacity={0.2}>
              {[...sleeveParts(sL, eLf, hLf, 0.8), ...sleeveParts(sR, eR, hR, 0.8)].map((d, i) => <path key={i} d={d} />)}
            </g>
          )}
          {/* The two sleeves, the same shape, and a shadow down the middle of each */}
          {([[sL, eLf, hLf], [sR, eR, hR]] as const).map(([sh, el, wr], k) => (
            <g key={k}>
              <g fill="var(--tc-hoodie)">{sleeveParts(sh, el, wr).map((d, i) => <path key={i} d={d} />)}</g>
              <path d={`M ${sh.x} ${sh.y} L ${el.x} ${el.y} L ${wr.x} ${wr.y}`} fill="none" stroke="var(--tc-hood-inner)" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
            </g>
          ))}

          {/* THE RAINBOW INFINITY ON THE CHEST: drawn over the sleeves, as a light on the
              heart, so arms crossing the chest never cut it; the hands stay in front. */}
          <g id="tc-infinity-symbol" transform={`translate(${200 + bodyShift}, ${HEART_Y + torsoBendY * 0.6 + leanBackY * 0.6})`}>
            {/* Its glow, as the breath comes in */}
            <path
              d="M -6.5 0 C -6.5 -3.5 -2.5 -3.5 0 0 C 2.5 3.5 6.5 3.5 6.5 0 C 6.5 -3.5 2.5 -3.5 0 0 C -2.5 3.5 -6.5 3.5 -6.5 0 Z"
              fill="none"
              stroke="var(--sign-glow)"
              strokeWidth={1.5 + breathForce * 2.5}
              opacity={0.15 + breathForce * 0.55}
              filter="url(#tc-aura-glow)"
            />
            {/* The sign */}
            <path
              d="M -6.5 0 C -6.5 -3.5 -2.5 -3.5 0 0 C 2.5 3.5 6.5 3.5 6.5 0 C 6.5 -3.5 2.5 -3.5 0 0 C -2.5 3.5 -6.5 3.5 -6.5 0 Z"
              fill="none"
              stroke="url(#tc-rainbow-grad)"
              strokeWidth="2.0"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Cuffs at the wrists */}
          {[[eLf, hLf], [eR, hR]].map(([e, h], k) => {
            const d = Math.max(0.1, Math.hypot(e.x - h.x, e.y - h.y));
            const c = Math.min(2.4, d * 0.4) / d;
            return <line key={k} x1={h.x} y1={h.y} x2={h.x + (e.x - h.x) * c} y2={h.y + (e.y - h.y) * c} stroke="var(--tc-band)" strokeWidth={SLEEVE_R.wrist * 2} strokeLinecap="round" />;
          })}

          {/* LEFT HAND (mirrored, so the thumb faces in like the right one) */}
          <g transform={`translate(${hLf.x}, ${hLf.y}) rotate(${leftRot}) scale(-1, 1)`}>
            <path d={HAND_PATH} fill="var(--tc-skin)" />
            {palmVis > 0.01 && <path d={HAND_PATH} transform="translate(0 1.2) scale(0.72)" fill="var(--color-ink)" opacity={0.38 * palmVis} />}
          </g>

          {/* RIGHT HAND */}
          <g transform={`translate(${hR.x}, ${hR.y}) rotate(${rightHandRotation}) `}>
            <path d={HAND_PATH} fill="var(--tc-skin)" />
            {palmVis > 0.01 && <path d={HAND_PATH} transform="translate(0 1.2) scale(0.72)" fill="var(--color-ink)" opacity={0.38 * palmVis} />}
          </g>
          </g>

          </>)}

          {/* The palms' light trails: lines kept ready, set after each frame (see drawTrail) */}
          {showTrail && (
            <g ref={trailG} stroke="var(--color-sign-gold)" strokeLinecap="round" fill="none">
              {Array.from({ length: TRAIL_MAX * 2 }, (_, i) => <line key={i} display="none" />)}
            </g>
          )}
        </g>
      </svg>

      {/* The phase in a word over the picture (the slow demonstration): said
          politely to a screen reader when it changes, never every second. */}
      {!bare && !figureOnly && !backdrop && (
      <div className="absolute top-4 flex flex-col items-center" role="status" aria-live="polite" aria-atomic="true">
        {breathStateText && (
        <span className="text-[13px] text-[var(--tint-lav-ink)] bg-[var(--tint-lav-bg)] px-3 py-1 rounded-full border border-[var(--tint-lav-line)]">
          {breathStateText}
        </span>
        )}
      </div>
      )}
    </div>
  );
}
