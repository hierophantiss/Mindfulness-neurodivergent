/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// The Tai Chi figure in 3D (three.js): the same person as the 2D hero, in a
// green hoodie with a hood that holds no face but a small universe. Every pose
// comes from taiChiPose (the movements set from Theodoros's videos); here it is
// taken into depth. Loaded only on the practice page, when the device can draw
// it (see TaiChiFigure).

import * as THREE from 'three';
import {
  type Pt, type PoseMemo, taiChiPose,
  type TreeLeg,
  FIGURE_H, UPPER_ARM, FOREARM, SHOULDER_Y, SHOULDER_HALF, HEART_Y, HEM_Y, KNEE_Y, ANKLE_Y, TREE,
} from './taiChiPose';
import { readHeroColors, hexRgb, rgba } from './heroColors';
import { type Cloth, foldPixels } from './heroCloth';
import { footShape, handShape, type Shape } from './heroHands';

export interface TaiChi3DState {
  bf: number;
  isRising: boolean;
  movementType: string;
  idle: boolean;
  /** Standing at ease, not in Tai Chi (the chapters' animations): the arms
   *  hang by the sides, the palms to the thighs; `bf` only lights the hood's
   *  universe and the light at the feet. */
  natural?: boolean;
  /** The Tree: which of the person's legs lifts this cycle. */
  treeLeg?: TreeLeg;
}

export interface TaiChi3D {
  setState(s: TaiChi3DState): void;
  dispose(): void;
}

const FOOT_X = 6.5;
// 108 units of the 2D picture = 1.80 m; the soles (2D y = 290) on y = 0.
const SCALE = 1.8 / FIGURE_H;
const to3DX = (x2: number) => (x2 - 200) * SCALE;
const to3DY = (y2: number) => (290 - y2) * SCALE;
const bump = (x: number, at: number, w: number) => Math.exp(-(((x - at) / w) ** 2));
const smc = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

/**
 * Draws the figure into `mount` (it fills it). `onTrouble` is called if the
 * device cannot keep up (too few frames) or loses the drawing context, so the
 * page can go back to the 2D figure.
 */
export function createTaiChi3D(mount: HTMLElement, onTrouble: () => void): TaiChi3D {
  type SweptLimb = ReturnType<typeof createSweptLimbMesh>;
  let state: TaiChi3DState = { bf: 1, isRising: true, movementType: '5-5', idle: true };
  // The colours, from index.css (read once; see heroColors).
  const C = readHeroColors();

  // Lighter on a phone: on a sharp screen (2× and more) the pixels are fine
  // enough without antialiasing, and 1.5× is drawn instead of 2× or 3×.
  const dpr = window.devicePixelRatio || 1;
  const renderer = new THREE.WebGLRenderer({ antialias: dpr < 2, powerPreference: 'default', alpha: true, premultipliedAlpha: true });
  renderer.setClearAlpha(0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(Math.min(dpr, 1.5));
  renderer.setSize(Math.max(1, mount.clientWidth), Math.max(1, mount.clientHeight));
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  mount.appendChild(renderer.domElement);
  const onLost = (e: Event) => { e.preventDefault(); onTrouble(); };
  renderer.domElement.addEventListener('webglcontextlost', onLost);

  const scene = new THREE.Scene();
  // No background of its own: it stands on the 2D picture's earth and sky.

  // A soft studio light to reflect (made here, no files).
  {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(C.studio);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: C.gold, side: THREE.DoubleSide }));
    top.position.set(0, 4, 2); top.lookAt(0, 0, 0); envScene.add(top);
    const side = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ color: C.lavender, side: THREE.DoubleSide }));
    side.position.set(-4, 2, -2); side.lookAt(0, 0, 0); envScene.add(side);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
    for (const m of [top, side]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
  }

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  const HALF_FOV = Math.tan((19 * Math.PI) / 180);
  function fitCamera() {
    const w = Math.max(1, mount.clientWidth), h = Math.max(1, mount.clientHeight);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    // The whole figure, from the feet to the raised palms, and the arms out at level.
    // The figure stands where the 2D one does: soles at 87% of the height of
    // the (square) picture, 1.8 m tall over 62% of it; the camera looks level.
    const k = 0.69 * Math.min(1, aspect);   // screen half-heights per metre
    camDist = 1 / (k * HALF_FOV);
    camY = 0.749 / 0.69;
    placeCamera();
  }
  // The camera stands in front; for the bow it moves round a little to the
  // side (still, not turning), so the fold at the hips can be seen.
  let camDist = 4;
  let camY = 1.08;
  let camYaw = 0;
  function placeCamera() {
    camera.position.set(Math.sin(camYaw) * camDist, camY, Math.cos(camYaw) * camDist);
    camera.lookAt(0, camY, 0);
  }
  fitCamera();

  scene.add(new THREE.HemisphereLight(C.lavender, C.groundLight, 1.7));
  const keyLight = new THREE.DirectionalLight(C.keyLight, 2.5);
  keyLight.position.set(2.4, 3.6, 2.6); scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(C.lavender, 0.8);
  fillLight.position.set(-2.2, 2.0, 2.2); scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(C.gold, 0.95);
  rimLight.position.set(-1.5, 2.8, -2.6); scene.add(rimLight);
  // The light at the feet: soft and a little in front, so it warms the earth
  // round the feet without lighting the shins like a lamp or turning the
  // bare feet white.
  const floorGlowLight = new THREE.PointLight(C.gold, 0.32, 1.4);
  floorGlowLight.position.set(0, 0.06, 0.42); scene.add(floorGlowLight);

  // ── Materials (Green Hoodie + Covered Hood + Soft Gold Rim & Lavender Accents) ──
  // The rim's gold, as numbers for the shader (0–1, the sRGB channels as they are).
  const RIM_GOLD = hexRgb(C.gold).map(c => (c / 255).toFixed(3)).join(', ');
  function applySoftGoldRim(material: THREE.MeshStandardMaterial, strength: number) {
    material.customProgramCacheKey = () => 'gold-rim-' + strength;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uGoldRimStrength = { value: strength };
      shader.fragmentShader =
        'uniform float uGoldRimStrength;\n' +
        shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          [
            'vec3 rimViewDir = normalize( vViewPosition );',
            'float rimDot = clamp( abs( dot( normalize( normal ), rimViewDir ) ), 0.0, 1.0 );',
            'float rimMask = smoothstep( 0.44, 0.94, 1.0 - rimDot );',
            `gl_FragColor.rgb += vec3( ${RIM_GOLD} ) * rimMask * uGoldRimStrength;`,
            '#include <dithering_fragment>'
          ].join('\n')
        );
    };
    return material;
  }

  // The cloth's folds, as height maps: only the light on it changes.
  function folds(kind: Cloth) {
    const W = 256, H = 256;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(W, H);
    img.data.set(foldPixels(kind, W, H));
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    // Round the trunk the map meets itself; on a limb it is mirrored, and ends at the sides.
    tex.wrapS = kind === 'torso' ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    return tex;
  }
  // The shader reads a map's slope from pixel to pixel, so the folds are set by
  // the size of the picture and look the same on every screen (sizeFolds).
  const folded: { m: THREE.MeshStandardMaterial; k: number }[] = [];
  const sizeFolds = () => {
    const px = renderer.domElement.height / 900;
    for (const f of folded) f.m.bumpScale = f.k * px;
  };

  const hoodieMat = applySoftGoldRim(new THREE.MeshStandardMaterial({
    color: C.hoodie, // the green hoodie, between the 2D one's light and shade
    roughness: 0.76,
    metalness: 0.03
  }), 0.34);
  // The same cloth, folded as it falls on the trunk and on the arms.
  const withFolds = (m: THREE.MeshStandardMaterial, kind: Cloth, rim: number, k: number) => {
    const f = applySoftGoldRim(m.clone(), rim);
    f.bumpMap = folds(kind);
    folded.push({ m: f, k });
    return f;
  };
  const torsoMat = withFolds(hoodieMat, 'torso', 0.34, 6);
  const sleeveMat = withFolds(hoodieMat, 'sleeve', 0.34, 3);

  const hoodiePocketMat = applySoftGoldRim(new THREE.MeshStandardMaterial({
    color: C.pocket,
    roughness: 0.84,
    metalness: 0.02
  }), 0.20);

  const hoodOuterMat = applySoftGoldRim(new THREE.MeshStandardMaterial({
    color: C.hood,
    roughness: 0.74,
    metalness: 0.03,
    side: THREE.DoubleSide
  }), 0.42);

  const hoodInnerMat = new THREE.MeshStandardMaterial({
    color: C.hoodInner,
    roughness: 0.94,
    metalness: 0.01,
    side: THREE.DoubleSide
  });

  const pantsMat = applySoftGoldRim(new THREE.MeshStandardMaterial({
    color: C.pants, // the green joggers, as the 2D figure's
    roughness: 0.82,
    metalness: 0.02
  }), 0.28);
  const legMat = withFolds(pantsMat, 'leg', 0.28, 3.4);
  sizeFolds();

  const cuffMat = applySoftGoldRim(new THREE.MeshStandardMaterial({
    color: C.cuff,
    roughness: 0.90,
    metalness: 0.02
  }), 0.22);

  const skinMat = new THREE.MeshStandardMaterial({
    color: C.skin,
    roughness: 0.64,
    metalness: 0.0
  });

  const hoodVoidMat = new THREE.MeshStandardMaterial({
    color: C.hoodVoid,
    roughness: 1.0,
    metalness: 0.0
  });

  // The universe inside the hood: deep space, a faint nebula in the app's
  // gold and lavender, small stars and a few brighter ones. It drifts
  // slowly and brightens a little with the inhale.
  const cosmosTex = (() => {
    const W = 512, H = 256;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d')!;
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    ctx.fillStyle = C.cosmos;
    ctx.fillRect(0, 0, W, H);
    const cloud = (x: number, y: number, r: number, col: string, a: number) => {
      for (const dx of [-W, 0, W]) {
        const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, r);
        g.addColorStop(0, col.replace('A', String(a)));
        g.addColorStop(1, col.replace('A', '0'));
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y - r, r * 2, r * 2);
      }
    };
    for (let i = 0; i < 14; i++) {
      const lav = i % 3 !== 0;
      cloud(rnd() * W, H * (0.25 + rnd() * 0.5), 30 + rnd() * 70,
        lav ? rgba(C.nebula, 'A') : rgba(C.gold, 'A'), lav ? 0.20 + rnd() * 0.12 : 0.10 + rnd() * 0.08);
    }
    for (let i = 0; i < 260; i++) {
      const x = rnd() * W, y = rnd() * H, b = rnd();
      const r = b > 0.93 ? 2.0 : b > 0.7 ? 1.4 : 1.0;
      ctx.fillStyle = b > 0.9 && rnd() > 0.5 ? rgba(C.gold, 0.7 + 0.3 * b) : rgba(C.starlight, 0.55 + 0.45 * b);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 12; i++) {
      const x = rnd() * W, y = H * (0.2 + rnd() * 0.6);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 6);
      g.addColorStop(0, rgba(C.starCore, 0.95));
      g.addColorStop(0.25, rgba(C.gold, 0.45));
      g.addColorStop(1, rgba(C.gold, 0));
      ctx.fillStyle = g; ctx.fillRect(x - 6, y - 6, 12, 12);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  })();
  const cosmosMat = new THREE.MeshBasicMaterial({ map: cosmosTex, toneMapped: false });

  const goldRimMat = new THREE.MeshStandardMaterial({
    color: C.gold,
    emissive: C.goldDeep,
    emissiveIntensity: 0.45,
    roughness: 0.42,
    metalness: 0.35
  });

  // ── Build 3D Figure from Simple Shapes (Capsules, Spheres, Cylinders) ──
  const figureGroup = new THREE.Group();
  scene.add(figureGroup);

  // Upper Body Group (shifts horizontally with bodyShift & turns smoothly around Y)
  const upperGroup = new THREE.Group();
  figureGroup.add(upperGroup);

  // Torso: Smooth Sculpted Hoodie Silhouette (LatheGeometry, zero sharp rims)
  const torsoBaseY = to3DY(HEM_Y); // ≈ 0.833m
  const torsoProfile = new THREE.SplineCurve([
    new THREE.Vector2(0.005, 0.000),
    new THREE.Vector2(0.168, 0.008),
    new THREE.Vector2(0.184, 0.042),
    new THREE.Vector2(0.172, 0.175),
    new THREE.Vector2(0.186, 0.360),
    new THREE.Vector2(0.205, 0.505),
    new THREE.Vector2(0.194, 0.578),
    new THREE.Vector2(0.148, 0.625),
    new THREE.Vector2(0.104, 0.654),
    new THREE.Vector2(0.005, 0.660)
  ]);
  const torsoPts = torsoProfile.getPoints(24);
  const TORSO_Z = 0.67; // the torso's depth, against its width
  const torsoMesh = new THREE.Mesh(
    new THREE.LatheGeometry(torsoPts, 32),
    torsoMat
  );
  // The torso's radius at a height above the hem (its own profile), for the
  // details that lie on it: the pocket and the drawstrings.
  function torsoR(y: number) {
    for (let i = 1; i < torsoPts.length; i++) {
      const a = torsoPts[i - 1], b = torsoPts[i];
      if (y <= b.y) return a.x + (b.x - a.x) * THREE.MathUtils.clamp((y - a.y) / Math.max(1e-6, b.y - a.y), 0, 1);
    }
    return torsoPts[torsoPts.length - 1].x;
  }
  /** A point `lift` out from the torso's surface, at a height above the hem and `x` across. */
  function onTorso(x: number, y: number, lift: number, out: THREE.Vector3) {
    const r = torsoR(y);
    const th = Math.asin(THREE.MathUtils.clamp(x / r, -1, 1));
    return out.set((r + lift) * Math.sin(th), torsoBaseY + y, (r + lift) * Math.cos(th) * TORSO_Z);
  }
  torsoMesh.position.set(0, torsoBaseY, 0);
  torsoMesh.scale.set(1.0, 1.0, TORSO_Z);
  upperGroup.add(torsoMesh);

  // Soft ribbed hoodie hem band hugging the lower torso. It follows the
  // torso's own profile a few millimetres out, with the same number of sides,
  // so the two surfaces never cross (a plain cylinder here let the torso's
  // facets show through its top edge as a flickering sawtooth).
  const HEM_LIFT = 0.0035, HEM_TOP = 0.046;
  const hemProfile = [new THREE.Vector2(0.172, 0.002)];
  for (const p of torsoPts) {
    if (p.y > 0.008 && p.y < HEM_TOP) hemProfile.push(new THREE.Vector2(p.x + HEM_LIFT, p.y));
  }
  hemProfile.push(
    new THREE.Vector2(torsoR(HEM_TOP) + HEM_LIFT, HEM_TOP),
    new THREE.Vector2(torsoR(HEM_TOP + 0.0025) + 0.0008, HEM_TOP + 0.0025),
  );
  const hemBand = new THREE.Mesh(new THREE.LatheGeometry(hemProfile, 32), pantsMat);
  hemBand.position.set(0, torsoBaseY, 0);
  hemBand.scale.set(1.0, 1.0, TORSO_Z);
  upperGroup.add(hemBand);

  // Subtle contoured kangaroo pocket, as in the 2D figure: a little wider at
  // the bottom, its top edge gently curved, softly padded, its edges sewn
  // down into the hoodie; two soft curves for the hand openings.
  const POCKET_BOT = 0.05, POCKET_TOP = 0.1945, POCKET_SAG = 0.006;
  const POCKET_W_TOP = 0.12, POCKET_W_BOT = 0.138;
  /** u: -1…1 across, v: 0 (bottom) … 1 (top). */
  function pocketPt(u: number, v: number, extraLift: number, out: THREE.Vector3) {
    const top = POCKET_TOP - POCKET_SAG * (1 - u * u);
    const y = POCKET_BOT + (top - POCKET_BOT) * v;
    const x = u * (POCKET_W_BOT + (POCKET_W_TOP - POCKET_W_BOT) * v);
    const pad = smc((1 - Math.abs(u)) / 0.22) * smc((1 - v) / 0.3) * smc(v / 0.18);
    return onTorso(x, y, 0.0035 + 0.0055 * pad + extraLift, out);
  }
  const pocketGeo = (() => {
    const NU = 16, NV = 7;
    const pos: number[] = [];
    const idx: number[] = [];
    const p = new THREE.Vector3();
    for (let j = 0; j <= NV; j++) {
      for (let i = 0; i <= NU; i++) {
        pocketPt((i / NU) * 2 - 1, j / NV, 0, p);
        pos.push(p.x, p.y, p.z);
      }
    }
    for (let j = 0; j < NV; j++) {
      for (let i = 0; i < NU; i++) {
        const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  })();
  const pocket = new THREE.Mesh(pocketGeo, hoodiePocketMat);
  upperGroup.add(pocket);
  // The hand openings: from each top corner, curving down and in.
  for (const s of [-1, 1]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, o = 1 - t;
      const u = s * (o * o * 0.96 + 2 * o * t * 0.74 + t * t * 0.64);
      const v = o * o * 0.97 + 2 * o * t * 0.5 + t * t * 0.4;
      pts.push(pocketPt(u, v, 0.0012, new THREE.Vector3()));
    }
    upperGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0024, 5), hoodInnerMat));
  }

  // The hood's drawstrings: two thin cords from the collar, a little apart,
  // hanging gently curved down the chest (above the infinity); they bend and
  // bow with the torso.
  {
    const CORD_R = 0.0036;
    const tipGeo = new THREE.SphereGeometry(CORD_R * 1.45, 8, 6);
    for (const s of [-1, 1]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8, o = 1 - t;
        const x = s * (o * o * 0.038 + 2 * o * t * 0.049 + t * t * 0.04);
        pts.push(onTorso(x, 0.646 - 0.166 * t, CORD_R * 1.4, new THREE.Vector3()));
      }
      upperGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, CORD_R, 6), hoodInnerMat));
      const tip = new THREE.Mesh(tipGeo, hoodInnerMat);
      tip.position.copy(pts[pts.length - 1]);
      upperGroup.add(tip);
    }
  }

  // Rainbow Infinity Symbol on Heart (from TaiChiHero.tsx)
  const infinityGroup = new THREE.Group();
  upperGroup.add(infinityGroup);

  const infinityCurve = (() => {
    const pts: THREE.Vector3[] = [];
    const s = 0.056;
    for (let i = 0; i < 40; i++) { // (closed: the last point is not the first again)
      const u = (i / 40) * Math.PI * 2;
      const sn = Math.sin(u), cs = Math.cos(u);
      const d = 1 + sn * sn;
      // It lies on the chest and follows its curve.
      pts.push(onTorso((s * Math.SQRT2 * cs) / d, to3DY(HEART_Y) - torsoBaseY + (s * Math.SQRT2 * sn * cs) / d, 0.004, new THREE.Vector3()));
    }
    return new THREE.CatmullRomCurve3(pts, true);
  })();

  const infinityGeo = new THREE.TubeGeometry(infinityCurve, 36, 0.0065, 6, true);
  // The rainbow along the sign, left to right, as on the 2D figure (--sign-rainbow-1 … 5)
  (function colorInfinity() {
    const pos = infinityGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const stops = [
      new THREE.Color(C.rainbow1),
      new THREE.Color(C.rainbow2),
      new THREE.Color(C.rainbow3),
      new THREE.Color(C.rainbow4),
      new THREE.Color(C.rainbow5)
    ];
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = THREE.MathUtils.clamp((pos.getX(i) + 0.08) / 0.16, 0, 1) * (stops.length - 1);
      const idx = Math.floor(t);
      const next = Math.min(stops.length - 1, idx + 1);
      tmp.copy(stops[idx]).lerp(stops[next], t - idx);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    infinityGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  })();

  const infinityMesh = new THREE.Mesh(
    infinityGeo,
    // As the app's sign, never through the scene's light (which paled it).
    new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  );
  infinityGroup.add(infinityMesh);

  // Its glow: a soft band on the cloth under the sign, fading out to both
  // sides, so it never lies over the sign's colours.
  const auraGeo = (() => {
    const N = 72, HALF = 0.021;
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const gold = new THREE.Color(C.gold);
    const p = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      infinityCurve.getPointAt((i % N) / N, p); infinityCurve.getTangentAt((i % N) / N, t);
      const l = Math.hypot(t.x, t.y) || 1;
      for (const k of [-1, 0, 1]) {
        onTorso(p.x - (t.y / l) * HALF * k, p.y - torsoBaseY + (t.x / l) * HALF * k, 0.0016, q);
        pos.push(q.x, q.y, q.z); col.push(gold.r, gold.g, gold.b, k === 0 ? 1 : 0);
      }
    }
    for (let i = 0; i < N; i++) for (const k of [0, 1]) {
      const a = i * 3 + k, b = a + 1, c = a + 3, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    g.setIndex(idx);
    return g;
  })();
  const infinityAura = new THREE.Mesh(
    auraGeo,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })
  );
  infinityGroup.add(infinityAura);

  // ── Draped Green Hood Collar, Bare Neck & Peaceful Face (matching reference) ──
  const collarY = to3DY(SHOULDER_Y) + 0.025;
  const hoodCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.104, 0.036, 12, 24, Math.PI * 1.56),
    hoodOuterMat
  );
  hoodCollar.rotation.x = Math.PI / 2;
  hoodCollar.rotation.z = Math.PI * 0.72; // open V-neck toward +Z front
  hoodCollar.position.set(0, collarY, -0.004);
  hoodCollar.scale.set(1.06, 0.94, 0.84);
  // Its two ends are rounded.
  for (const end of [0, Math.PI * 1.56]) {
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), hoodOuterMat);
    tip.position.set(0.104 * Math.cos(end), 0.104 * Math.sin(end), 0);
    hoodCollar.add(tip);
  }
  upperGroup.add(hoodCollar);

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.052, 0.095, 16),
    hoodVoidMat
  );
  neckMesh.position.set(0, collarY + 0.028, 0.012);
  upperGroup.add(neckMesh);

  const headGroup = new THREE.Group();
  const headCenterY = collarY + 0.145;
  headGroup.position.set(0, headCenterY, 0.0);
  upperGroup.add(headGroup);

  // No face: the universe inside the hood (cosmosMat)
  const headSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.112, 32, 24),
    cosmosMat
  );
  headSphere.scale.set(0.92, 1.08, 0.94);
  headSphere.position.set(0, -0.004, -0.004);
  headGroup.add(headSphere);

  // The hood: one shell from the back of the head to the opening, its edge
  // turning in under the rolled rim, so there is no gap round the face (nor
  // above it, when the bow shows the hood from the top).
  const hoodProfile: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI * (1 - (i / 16) * 0.64); // from the back (π) to the opening
    hoodProfile.push(new THREE.Vector2(Math.max(0.0001, 0.146 * Math.sin(a)), 0.146 * Math.cos(a)));
  }
  hoodProfile.push(new THREE.Vector2(0.130, 0.068), new THREE.Vector2(0.116, 0.072));
  const hoodOuter = new THREE.Mesh(new THREE.LatheGeometry(hoodProfile, 32).rotateX(Math.PI / 2), hoodOuterMat);
  hoodOuter.rotation.x = 0.08;
  hoodOuter.scale.set(1.04, 1.16, 1.12);
  hoodOuter.position.set(0, 0.006, -0.004);
  headGroup.add(hoodOuter);

  // Plush rolled green hood edge framing the face opening
  const hoodRimOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.114, 0.024, 12, 28),
    hoodOuterMat
  );
  hoodRimOuter.position.set(0, -0.002, 0.062);
  hoodRimOuter.rotation.x = 0.10;
  hoodRimOuter.scale.set(0.95, 1.12, 1.05);
  headGroup.add(hoodRimOuter);

  // A subtle seam along the rolled edge, following the hood's curve around
  // the face, open under the chin.
  {
    const R = 0.114, r = 0.024 + 0.0014, phi = 1.15, arc = Math.PI * 1.5;
    const hoodSeam = new THREE.Mesh(new THREE.TorusGeometry(R + r * Math.cos(phi), 0.0024, 4, 40, arc), hoodInnerMat);
    hoodSeam.position.z = r * Math.sin(phi);
    hoodSeam.rotation.z = -Math.PI / 2 + (Math.PI * 2 - arc) / 2;
    hoodRimOuter.add(hoodSeam);
  }

  // Dark inner hood shadow band above the forehead & along the inner rim
  const hoodRimInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.100, 0.018, 10, 24),
    hoodInnerMat
  );
  hoodRimInner.position.set(0, -0.001, 0.056);
  hoodRimInner.rotation.x = 0.10;
  hoodRimInner.scale.set(0.92, 1.09, 1.0);
  headGroup.add(hoodRimInner);

  // Delicate soft-gold edge highlight tracing the hood opening
  const hoodGoldRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.125, 0.0028, 6, 32),
    goldRimMat
  );
  hoodGoldRim.position.set(0, -0.002, 0.062);
  hoodGoldRim.rotation.x = 0.10;
  hoodGoldRim.scale.set(0.95, 1.12, 1.0);
  headGroup.add(hoodGoldRim);

  // ── Continuous Swept Limb Builder (Zero Playmobil Ball Joints, 0 GC) ──
  function createSweptLimbMesh(rings: number, radSegs: number, radii: Float32Array, material: THREE.Material) {
    const vertCount = rings * radSegs;
    const pos = new Float32Array(vertCount * 3);
    const norm = new Float32Array(vertCount * 3);
    const indices: number[] = [];
    for (let i = 0; i < rings - 1; i++) {
      const rowA = i * radSegs;
      const rowB = (i + 1) * radSegs;
      for (let j = 0; j < radSegs; j++) {
        const jNext = (j + 1) % radSegs;
        const a = rowA + j;
        const b = rowB + j;
        const c = rowB + jNext;
        const d = rowA + jNext;
        indices.push(a, d, b);
        indices.push(d, c, b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
    geo.setIndex(indices);
    // For the folds: along the limb, and across it from side to side (front and
    // back alike), so the map meets itself all the way round.
    const uv = new Float32Array(vertCount * 2);
    for (let i = 0; i < rings; i++) {
      for (let j = 0; j < radSegs; j++) {
        const k = (i * radSegs + j) * 2;
        uv[k] = Math.acos(Math.cos((j / radSegs) * Math.PI * 2)) / Math.PI;
        uv[k + 1] = i / (rings - 1);
      }
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));

    const cosTable = new Float32Array(radSegs);
    const sinTable = new Float32Array(radSegs);
    for (let j = 0; j < radSegs; j++) {
      const a = (j / radSegs) * Math.PI * 2;
      cosTable[j] = Math.cos(a);
      sinTable[j] = Math.sin(a);
    }

    const centers: THREE.Vector3[] = [];
    const tangents: THREE.Vector3[] = [];
    for (let i = 0; i < rings; i++) {
      centers.push(new THREE.Vector3());
      tangents.push(new THREE.Vector3());
    }

    const mesh = new THREE.Mesh(geo, material);
    mesh.frustumCulled = false;
    figureGroup.add(mesh);

    return {
      mesh,
      geo,
      pos,
      rings,
      radSegs,
      radii,
      cosTable,
      sinTable,
      centers,
      tangents
    };
  }

  // Pre-allocated temporaries for swept limb updates
  const _swA = new THREE.Vector3();
  const _swB = new THREE.Vector3();
  const _swN = new THREE.Vector3();
  const _swBin = new THREE.Vector3();
  const _swRef = new THREE.Vector3();
  const _swQ = new THREE.Quaternion();
  const _endDir = new THREE.Vector3();

  function updateSweptLimb(limb: SweptLimb, p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, outEndDir: THREE.Vector3 | null) {
    const { rings, radSegs, radii, cosTable, sinTable, centers, tangents, pos, geo } = limb;
    _swA.lerpVectors(p1, p0, 0.28);
    _swB.lerpVectors(p1, p2, 0.28);

    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1);
      const c = centers[i];
      if (t < 0.35) {
        c.lerpVectors(p0, _swA, t / 0.35);
      } else if (t <= 0.65) {
        const u = (t - 0.35) / 0.30;
        const om = 1 - u;
        c.set(
          om * om * _swA.x + 2 * om * u * p1.x + u * u * _swB.x,
          om * om * _swA.y + 2 * om * u * p1.y + u * u * _swB.y,
          om * om * _swA.z + 2 * om * u * p1.z + u * u * _swB.z
        );
      } else {
        c.lerpVectors(_swB, p2, (t - 0.65) / 0.35);
      }
    }

    for (let i = 0; i < rings; i++) {
      const ti = tangents[i];
      if (i === 0) {
        ti.subVectors(centers[1], centers[0]);
      } else if (i === rings - 1) {
        ti.subVectors(centers[rings - 1], centers[rings - 2]);
      } else {
        ti.subVectors(centers[i + 1], centers[i - 1]);
      }
      if (ti.lengthSq() < 1e-8) ti.set(0, -1, 0);
      else ti.normalize();
    }

    if (Math.abs(tangents[0].z) < 0.88) _swRef.set(0, 0, 1);
    else _swRef.set(1, 0, 0);
    _swN.crossVectors(tangents[0], _swRef).normalize();

    for (let i = 0; i < rings; i++) {
      const ti = tangents[i];
      if (i > 0) {
        _swQ.setFromUnitVectors(tangents[i - 1], ti);
        _swN.applyQuaternion(_swQ);
        _swN.addScaledVector(ti, -_swN.dot(ti)).normalize();
      }
      _swBin.crossVectors(ti, _swN).normalize();
      const c = centers[i];
      const r = radii[i];
      const base = i * radSegs * 3;
      for (let j = 0; j < radSegs; j++) {
        const cs = cosTable[j] * r;
        const sn = sinTable[j] * r;
        const idx = base + j * 3;
        pos[idx] = c.x + _swN.x * cs + _swBin.x * sn;
        pos[idx + 1] = c.y + _swN.y * cs + _swBin.y * sn;
        pos[idx + 2] = c.z + _swN.z * cs + _swBin.z * sn;
      }
    }

    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    if (outEndDir) outEndDir.copy(tangents[rings - 1]);
  }

  // ── Dynamic Legs (Continuous Trouser Tubes), Ankle Joints & Natural Bare Feet ──
  const LEG_RINGS = 17;
  const legRadii = new Float32Array(LEG_RINGS);
  for (let i = 0; i < LEG_RINGS; i++) {
    const t = i / (LEG_RINGS - 1);
    // Joggers: full at the thigh, closer at the knee, a little calf, narrow over the ankle;
    // rounded at the top, inside the hoodie.
    legRadii[i] = ((0.094 * (1 - t) + 0.049 * t) - 0.007 * bump(t, 0.5, 0.1) + 0.005 * bump(t, 0.68, 0.12)) * (i === 0 ? 0.55 : i === 1 ? 0.86 : 1);
  }

  /** Hands and feet (heroHands.ts), ready to draw. */
  function toGeometry(shape: Shape) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(shape.pos, 3));
    g.setIndex(shape.index);
    g.computeVertexNormals();
    return g;
  }

  // Each foot hangs from its ankle (`ankleRoot`, at the end of the trouser
  // leg), so a foot can lift (the Tree); standing, the ankle is still and the
  // foot flat on the earth, exactly as before.
  const ANKLE_3Y = 0.146;
  function createLegObjects(side: number) {
    const xFoot = side * FOOT_X * SCALE;
    const footZ = -0.018;

    const ankleRoot = new THREE.Group();
    ankleRoot.position.set(xFoot, ANKLE_3Y, footZ);
    figureGroup.add(ankleRoot);
    // The foot turns about the ankle joint.
    const footPivot = new THREE.Group();
    footPivot.position.set(0, 0.064 - ANKLE_3Y, 0);
    ankleRoot.add(footPivot);

    const footGroup = new THREE.Group();
    footGroup.position.set(0, -0.064, 0);
    footGroup.rotation.y = side * 0.13;
    footPivot.add(footGroup);

    footGroup.add(new THREE.Mesh(toGeometry(footShape(-side)), skinMat));

    const ankleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.030, 0.082, 12), skinMat);
    ankleShaft.position.set(0, 0.095 - ANKLE_3Y, 0);
    ankleRoot.add(ankleShaft);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.047, 0.054, 14), cuffMat);
    cuff.position.set(0, 0.132 - ANKLE_3Y, 0);
    ankleRoot.add(cuff);

    const legLimb = createSweptLimbMesh(LEG_RINGS, 14, legRadii, legMat);
    return { legLimb, xFoot, footZ, ankleRoot, footPivot };
  }

  // The seat of the trousers: it joins the two legs under the hoodie and
  // follows the hips, so no light shows between them when the body rises.
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), pantsMat);
  pelvis.scale.set(0.160, 0.084, 0.100);
  figureGroup.add(pelvis);

  const leftLeg = createLegObjects(-1);
  const rightLeg = createLegObjects(1);
  const LEGS = [leftLeg, rightLeg] as const;

  // ── Dynamic Arms (Continuous Swept Hoodie Sleeves), Wrist Joints & Slim Palms ──
  const ARM_RINGS = 19;
  const armRadii = new Float32Array(ARM_RINGS);
  for (let i = 0; i < ARM_RINGS; i++) {
    const t = i / (ARM_RINGS - 1);
    // A rounded shoulder, sunk into the hoodie, then the sleeve narrowing to the cuff.
    const round = i === 0 ? 0.62 : i === 1 ? 0.9 : 1;
    armRadii[i] = ((0.071 * (1 - t) + 0.045 * t) - 0.003 * bump(t, 0.33, 0.12) + 0.004 * bump(t, 0.66, 0.12)) * round;
  }

  // The wrist's ribbed cuff, its edges rounded (along +y, towards the hand).
  const cuffProfile = (() => {
    const pts = [new THREE.Vector2(0.022, 0.0185)];
    for (let i = 0; i <= 5; i++) {
      const a = (Math.PI / 2) * (1 - i / 5);
      pts.push(new THREE.Vector2(0.040 + 0.0095 * Math.cos(a), 0.009 + 0.0095 * Math.sin(a)));
    }
    for (let i = 0; i <= 4; i++) {
      const a = -(Math.PI / 2) * (i / 4);
      pts.push(new THREE.Vector2(0.0395 + 0.0090 * Math.cos(a), -0.0095 + 0.0090 * Math.sin(a)));
    }
    return pts.reverse(); // from the elbow's side, so the faces look out
  })();

  function createArmObjects(side: number) {
    const armLimb = createSweptLimbMesh(ARM_RINGS, 14, armRadii, sleeveMat);
    const cuff = new THREE.Mesh(new THREE.LatheGeometry(cuffProfile, 16), pantsMat);

    const handGroup = new THREE.Group();
    // Open and at rest, the same points: `setRest` mixes the two (only when it changes).
    const open = toGeometry(handShape(-side, 0)), rest = toGeometry(handShape(-side, 1));
    const geo = open.clone();
    handGroup.add(new THREE.Mesh(geo, skinMat));
    let shown = 0;
    handGroup.scale.setScalar(1.1);
    const setRest = (k: number) => {
      if (Math.abs(k - shown) < 0.004) return;
      shown = k;
      for (const name of ['position', 'normal'] as const) {
        const a = open.attributes[name].array, b = rest.attributes[name].array;
        const to = geo.attributes[name] as THREE.BufferAttribute;
        for (let n = 0; n < a.length; n++) to.array[n] = a[n] + (b[n] - a[n]) * k;
        to.needsUpdate = true;
      }
    };

    figureGroup.add(cuff, handGroup);
    return { armLimb, cuff, handGroup, setRest };
  }

  const leftArm = createArmObjects(-1);
  const rightArm = createArmObjects(1);

  // ── The light the palms leave behind them: a soft band of gold that thins
  // and fades ──
  const MAX_TRAIL_PTS = 48;
  const TRAIL_MS = 1250;
  const TRAIL_HALF = 0.034;
  const trailPoints: { t: number; p: [THREE.Vector3, THREE.Vector3] }[] = [];
  // (A warmer gold than the light's, so it stays gold over the blue sky.)
  const TRAIL_GOLD = new THREE.Color(C.gold).lerp(new THREE.Color(C.rainbow5), 0.28);

  function createTrail() {
    const geo = new THREE.BufferGeometry();
    const posArr = new Float32Array(MAX_TRAIL_PTS * 9);
    const colArr = new Float32Array(MAX_TRAIL_PTS * 12);
    for (let i = 0; i < MAX_TRAIL_PTS * 3; i++) colArr.set([TRAIL_GOLD.r, TRAIL_GOLD.g, TRAIL_GOLD.b, 0], i * 4);
    const idx: number[] = [];
    for (let i = 0; i < MAX_TRAIL_PTS - 1; i++) {
      for (const k of [0, 1]) {
        const a = i * 3 + k;
        idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colArr, 4));
    geo.setIndex(idx);
    geo.setDrawRange(0, 0);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false,
    }));
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { geo, posArr, colArr };
  }
  const TRAILS = [createTrail(), createTrail()] as const;

  // ── Pre-allocated Math Helpers (Zero GC inside render loop) ──
  const _vDir = new THREE.Vector3();
  const _vUp = new THREE.Vector3(0, 1, 0);
  const _quat = new THREE.Quaternion();
  const _euler = new THREE.Euler();
  const _qWrist = new THREE.Quaternion();

  const _sL3 = new THREE.Vector3();
  const _sR3 = new THREE.Vector3();
  const _eL3 = new THREE.Vector3();
  const _eR3 = new THREE.Vector3();
  const _hL3 = new THREE.Vector3();
  const _hR3 = new THREE.Vector3();
  const _hipL3 = new THREE.Vector3();
  const _hipR3 = new THREE.Vector3();
  const _kneeL3 = new THREE.Vector3();
  const _kneeR3 = new THREE.Vector3();
  const _ankL3 = new THREE.Vector3();
  const _ankR3 = new THREE.Vector3();

  function mapHand3D(hand2D: Pt, outVec: THREE.Vector3) {
    const x = to3DX(hand2D.x);
    const y = to3DY(hand2D.y);
    // Gentle depth (z) as hands pass in front of belly/chest vs extending laterally
    const highNorm = THREE.MathUtils.clamp((y - 0.84) / 0.56, 0, 1);
    const sideNorm = THREE.MathUtils.clamp((Math.abs(x) - 0.16) / 0.42, 0, 1);
    const centerZ = 0.22 + 0.08 * highNorm;
    const sideZ = 0.09;
    const z = centerZ * (1 - sideNorm * 0.7) + sideZ * (sideNorm * 0.7);
    outVec.set(x, y, z);
  }

  function mapElbow3D(elbow2D: Pt, shoulder3: THREE.Vector3, hand3: THREE.Vector3, outVec: THREE.Vector3) {
    const x = to3DX(elbow2D.x);
    const y = to3DY(elbow2D.y);
    const z = (shoulder3.z + hand3.z) * 0.45 + 0.03;
    outVec.set(x, y, z);
  }

  const SHOULDER_IN = 0.03;
  /** How far the waist turns to each side in Cloud Hands. */
  const WAIST = 0.22;

  // The upper body turns about the hips (the bow folds there).
  const HIP_Y = to3DY(HEM_Y);
  const upperPivot = new THREE.Group();
  figureGroup.remove(upperGroup);
  upperPivot.add(upperGroup);
  upperGroup.position.y = -HIP_Y;
  figureGroup.add(upperPivot);

  // ── Hands ──
  const UP = new THREE.Vector3(0, 1, 0);
  const DOWN = new THREE.Vector3(0, -1, 0);
  const FWD = new THREE.Vector3(0, 0, 1);
  const BACK = new THREE.Vector3(0, 0, -1);
  const IN_L = new THREE.Vector3(1, 0, 0);   // towards the middle, for the screen-left hand
  const _f3 = new THREE.Vector3();
  const _n3 = new THREE.Vector3();
  const _x3 = new THREE.Vector3();
  const _m4 = new THREE.Matrix4();
  const _hint = new THREE.Vector3();
  const _rule = new THREE.Vector3();

  /** The hand: fingers along f, the palm facing as near to n as it can. */
  function orientHand(arm: { handGroup: THREE.Group }, f: THREE.Vector3, n: THREE.Vector3) {
    _f3.copy(f).normalize();
    _n3.copy(n).addScaledVector(_f3, -n.dot(_f3));
    if (_n3.lengthSq() < 1e-5) _n3.copy(FWD).addScaledVector(_f3, -_f3.z);
    _n3.normalize();
    _x3.crossVectors(_f3, _n3);
    _m4.makeBasis(_x3, _f3, _n3);
    arm.handGroup.quaternion.setFromRotationMatrix(_m4);
  }
  /** Fingers from the 2D turn (0 = down, ±180 = up), with a little of the forearm's depth. */
  function fingersFrom2D(rot: number, depth: number, out: THREE.Vector3) {
    const r = (rot * Math.PI) / 180;
    return out.set(-Math.sin(r), -Math.cos(r), depth).normalize();
  }
  /** The palm across the arm's own plane, as the 2D hero turns it. */
  function frontalPalm(rot: number, left: boolean, out: THREE.Vector3) {
    const r = (rot * Math.PI) / 180;
    return left ? out.set(Math.cos(r), -Math.sin(r), 0) : out.set(-Math.cos(r), Math.sin(r), 0);
  }
  const lerpDir = (a: THREE.Vector3, b: THREE.Vector3, k: number, out: THREE.Vector3) =>
    out.copy(a).multiplyScalar(1 - k).addScaledVector(b, k);

  /** Where the screen-left palm faces, for a movement at this moment (the right is its mirror). */
  function palmHint(type: string, bf: number, rising: boolean, out: THREE.Vector3) {
    if (type === '5-5') {
      if (rising) {
        // From the thighs, the palms turn up as the arms rise out to the sides,
        // and face each other as they meet above the head.
        if (bf < 0.1) return out.copy(IN_L);
        if (bf < 0.35) return lerpDir(IN_L, UP, smc((bf - 0.1) / 0.25), out);
        if (bf < 0.75) return out.copy(UP);
        return lerpDir(UP, IN_L, smc((bf - 0.75) / 0.25), out);
      }
      return out.copy(IN_L); // joined down the middle, then by the thighs
    }
    if (type === 'be-like-a-flower-5-5') {
      if (!rising) {
        const u = 1 - bf;
        if (u < 0.35) return out.copy(IN_L);
        if (u < 0.6) return lerpDir(IN_L, UP, smc((u - 0.35) / 0.25), out);
        return out.copy(UP);
      }
      if (bf < 0.5) return lerpDir(UP, IN_L, smc(bf / 0.5), out);
      if (bf < 0.72) return lerpDir(IN_L, UP, smc((bf - 0.5) / 0.22), out);
      return lerpDir(UP, IN_L, smc((bf - 0.72) / 0.28), out);
    }
    if (type === 'deep-bow-5-5' || type === 'bow') return out.copy(BACK);
    if (type === TREE) {
      // The palms to the thighs, then down as the long arms rise out at the
      // sides (as wings), then forward (and a little in) in the arch overhead.
      if (bf < 0.25) return lerpDir(IN_L, DOWN, smc(bf / 0.25), out);
      return lerpDir(DOWN, _treePalm, smc((bf - 0.45) / 0.45), out);
    }
    return out.copy(IN_L);
  }
  const _treePalm = new THREE.Vector3(0.35, 0, 1).normalize();

  // A two-bone arm in 3D: the elbow on the side of `pole`.
  const _ikD = new THREE.Vector3();
  const _ikP = new THREE.Vector3();
  function solveArm3D(s: THREE.Vector3, h: THREE.Vector3, pole: THREE.Vector3, outE: THREE.Vector3) {
    const L1 = UPPER_ARM * SCALE, L2 = FOREARM * SCALE;
    _ikD.subVectors(h, s);
    let L = _ikD.length();
    const maxL = L1 + L2 - 0.004;
    if (L > maxL) { _ikD.multiplyScalar(maxL / L); h.copy(s).add(_ikD); L = maxL; }
    _ikD.divideScalar(Math.max(1e-6, L));
    const a = (L1 * L1 + L * L - L2 * L2) / (2 * Math.max(1e-6, L)); // along the line shoulder–hand
    const r = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    _ikP.copy(pole).addScaledVector(_ikD, -pole.dot(_ikD)).normalize();
    outE.copy(s).addScaledVector(_ikD, a).addScaledVector(_ikP, r);
  }
  const THIGH = to3DY(HEM_Y - 3) - to3DY(KNEE_Y), SHIN = to3DY(KNEE_Y) - ANKLE_3Y;
  /** Where the knee is between hip and ankle; `extra` lengthens both bones a little (up on the breath). */
  function solveKnee(h: THREE.Vector3, a: THREE.Vector3, side: number, extra: number, out: THREE.Vector3) {
    // (A hair longer than the straight leg: standing, the knees are soft, not locked.)
    const L1 = THIGH + extra + 0.002, L2 = SHIN + extra + 0.002;
    _ikD.subVectors(a, h);
    const L = Math.min(_ikD.length(), L1 + L2 - 0.0005);
    _ikD.normalize();
    const d = (L1 * L1 + L * L - L2 * L2) / (2 * L);
    const f = Math.sqrt(Math.max(0, L1 * L1 - d * d));
    _ikP.set(side * 0.22, 0, 1).addScaledVector(_ikD, -(side * 0.22 * _ikD.x + _ikD.z)).normalize();
    out.copy(h).addScaledVector(_ikD, d).addScaledVector(_ikP, f);
  }
  const _pole = new THREE.Vector3();
  const _qFoot = new THREE.Quaternion();
  const _qFoot2 = new THREE.Quaternion();
  const _pivotM = new THREE.Matrix4();

  // ── One frame ──
  const memo: PoseMemo = {};
  const startMs = performance.now();
  let prevMs = 0;
  let fingerRest = 0.85;
  function update(nowMs: number) {
    const { bf, isRising, idle } = state;
    const type = state.movementType === 'taichi' ? '5-5' : state.movementType;
    if (memo.type !== type || idle) { memo.type = type; memo.eL = undefined; memo.cL = undefined; memo.cR = undefined; memo.diff = undefined; }
    const natural = !!state.natural;
    const pose = taiChiPose({ bf: natural ? 0 : bf, isRising: natural ? true : isRising, movementType: type, idle: idle || natural, natural, seated: false, sway: 0, treeLeg: state.treeLeg }, memo);
    const { leanBackY, bodyShift, bowBend, palmVis, meetW } = pose;
    const isBow = type === 'deep-bow-5-5' || type === 'bow';
    const isSky = type === 'qigong-lifting-sky';
    const isCloud = type === 'tai-chi-cloud-hands';
    const isLotus = type === 'lotus-bloom-5-5' || type === 'lotus';
    const turnK = bodyShift / 6;
    // The weight in the knees: the 2D sink, a little deeper here where the knees
    // can be seen to bend; in Cloud Hands the body stays low, lowest as the
    // weight passes from one foot to the other.
    const sinkY = isCloud ? 2.6 + 1.1 * (1 - turnK * turnK) : pose.sinkY * 1.35;
    const shift3X = bodyShift * SCALE;
    const tSec = (nowMs - startMs) / 1000;
    const dtSec = prevMs ? Math.min(0.1, (nowMs - prevMs) / 1000) : 0;
    prevMs = nowMs;

    // Upper body: the weight shift and waist turn (Cloud Hands), the bow from
    // the hips, the lift of the shoulders (Lifting the Sky) and the sink.
    const bowPitch = isBow ? Math.acos(Math.max(0.1, (38 - 34 * bowBend) / 38)) : 0;
    // (In the bow the hips go back as the head goes forward, so the weight stays over the feet.)
    const hipBack = -0.07 * bowBend;
    upperPivot.position.set(shift3X, HIP_Y - (leanBackY + sinkY) * SCALE, hipBack);
    upperPivot.rotation.set(isBow ? bowPitch : isSky ? -0.05 * bf : 0, isCloud ? turnK * WAIST : 0, 0);
    // In Cloud Hands the head turns on a little past the waist, after the upper hand.
    headGroup.rotation.set(isSky ? -0.16 * bf : 0, isCloud ? turnK * 0.16 : 0, 0);
    // The chest opens a little with the inhale (the head keeps its shape).
    const breathe = natural || idle ? 0 : bf;
    upperGroup.scale.set(1 + 0.010 * breathe, 1, 1 + 0.045 * breathe);
    headGroup.scale.set(1 / upperGroup.scale.x, 1, 1 / upperGroup.scale.z);
    const yawTarget = isBow ? 0.62 : 0;
    if (Math.abs(camYaw - yawTarget) > 1e-4) {
      camYaw += (yawTarget - camYaw) * Math.min(1, dtSec * 2.5);
      placeCamera();
    }
    infinityAura.material.opacity = 0.18 + 0.35 * bf;
    cosmosTex.offset.x = tSec * 0.004;
    cosmosMat.color.setScalar(0.8 + 0.25 * bf);

    // Legs: the feet stay; the hips and knees follow the weight and the sink.
    const legs = pose.legs;
    for (const leg of LEGS) {
      leg.ankleRoot.position.set(leg.xFoot, ANKLE_3Y, leg.footZ);
      leg.ankleRoot.quaternion.identity();
      leg.footPivot.quaternion.identity();
    }
    if (legs) {
      // The Tree: the legs through their joints (taiChiPose.treeLegs). The
      // knees bend mostly towards us; the lifted one also turns out.
      _hipL3.set(to3DX(legs.hipL.x), to3DY(legs.hipL.y), 0);
      _hipR3.set(to3DX(legs.hipR.x), to3DY(legs.hipR.y), 0);
      _kneeL3.set(to3DX(legs.kneeL.x), to3DY(legs.kneeL.y), 0.012 + legs.kneeFwdL * SCALE);
      _kneeR3.set(to3DX(legs.kneeR.x), to3DY(legs.kneeR.y), 0.012 + legs.kneeFwdR * SCALE);
      const u = legs.lift;
      const up = legs.liftSide < 0 ? leftLeg : rightLeg;
      const upAnk = legs.liftSide < 0 ? _ankL3 : _ankR3, stAnk = legs.liftSide < 0 ? _ankR3 : _ankL3;
      const st = legs.liftSide < 0 ? rightLeg : leftLeg;
      const a2 = legs.liftSide < 0 ? legs.ankleL : legs.ankleR;
      stAnk.set(st.xFoot, ANKLE_3Y, st.footZ);
      // The lifted ankle joint (2D: the ankle) comes a little forward, to rest
      // against the inside of the calf; the trouser leg ends a hand's width
      // above it, back along the shin, so the bare ankle never cuts the calf.
      const ls = legs.liftSide;
      const knee = ls < 0 ? _kneeL3 : _kneeR3;
      _hint.set(to3DX(a2.x), 0.064 + (ANKLE_Y - a2.y) * SCALE, up.footZ + 0.07 * u);
      _vDir.subVectors(knee, _hint).normalize();
      _quat.setFromUnitVectors(_vUp, _vDir);
      up.ankleRoot.quaternion.identity().slerp(_quat, smc(u / 0.5));
      _rule.set(0, ANKLE_3Y - 0.064, 0).applyQuaternion(up.ankleRoot.quaternion);
      upAnk.copy(_hint).add(_rule);
      up.ankleRoot.position.copy(upAnk);
      // The foot turns from flat to resting upright against the inside of
      // the standing calf: the sole towards it, the toes down and a little forward.
      _f3.set(-ls * 0.15, -0.85, 0.5).normalize();                   // the toes
      _n3.set(ls, 0, 0).addScaledVector(_f3, -ls * _f3.x).normalize(); // the top of the foot, outwards
      _x3.crossVectors(_n3, _f3);
      _m4.makeBasis(_x3, _n3, _f3);
      _qFoot.setFromRotationMatrix(_m4);
      _qFoot2.identity().slerp(_qFoot, smc(u / 0.7));
      up.footPivot.quaternion.copy(up.ankleRoot.quaternion).invert().multiply(_qFoot2);
    } else {
      // The hips: they sink and shift with the weight, turn a little with the
      // waist, and stand a touch higher over the foot that carries it.
      // (leanBackY: Lifting the Sky draws the whole body up; the hips go with it.)
      const hipY = to3DY(HEM_Y - 3 + sinkY + leanBackY);
      const roll = isCloud ? turnK * 0.012 : 0, yaw = isCloud ? turnK * WAIST * 0.55 : 0;
      const hx = 0.095 * Math.cos(yaw), hz = 0.095 * Math.sin(yaw);
      _hipL3.set(shift3X - hx, hipY - roll, hipBack + hz);
      _hipR3.set(shift3X + hx, hipY + roll, hipBack - hz);
      _ankL3.set(leftLeg.xFoot, ANKLE_3Y, leftLeg.footZ);
      _ankR3.set(rightLeg.xFoot, ANKLE_3Y, rightLeg.footZ);
      // The knees: thigh and shin keep their length, so as the hips come down
      // the knees go forward, over the toes and a little out.
      const tall = Math.max(0, -leanBackY * SCALE) / 2;
      solveKnee(_hipL3, _ankL3, -1, tall, _kneeL3);
      solveKnee(_hipR3, _ankR3, 1, tall, _kneeR3);
    }
    pelvis.position.addVectors(_hipL3, _hipR3).multiplyScalar(0.5);
    pelvis.position.y += 0.012 - 0.02 * bowBend;
    pelvis.position.z += 0.012 * bowBend;
    updateSweptLimb(leftLeg.legLimb, _hipL3, _kneeL3, _ankL3, null);
    updateSweptLimb(rightLeg.legLimb, _hipR3, _kneeR3, _ankR3, null);

    // Arms.
    const shInset = 3.5;
    let fwd = 0, front = 0;
    if (isBow) {
      // The shoulders go down and forward with the trunk; the hands slide down
      // the front of the thighs towards the knees, the elbows a little out.
      upperPivot.updateMatrixWorld(true);
      _pivotM.copy(upperGroup.matrixWorld);
      _sL3.set(to3DX(200 - SHOULDER_HALF + shInset), to3DY(SHOULDER_Y + 3), 0).applyMatrix4(_pivotM);
      _sR3.set(to3DX(200 + SHOULDER_HALF - shInset), to3DY(SHOULDER_Y + 3), 0).applyMatrix4(_pivotM);
      const hx = 0.27 - 0.13 * bowBend, hy = 0.8 - 0.24 * bowBend, hz = 0.03 + 0.14 * bowBend;
      _hL3.set(-hx, hy, hz); _hR3.set(hx, hy, hz);
      solveArm3D(_sL3, _hL3, _pole.set(-1, 0, -0.3), _eL3);
      solveArm3D(_sR3, _hR3, _pole.set(1, 0, -0.3), _eR3);
    } else {
      const yaw = isCloud ? turnK * WAIST : 0;
      const shOffsetZ = Math.sin(yaw) * (SHOULDER_HALF - shInset) * SCALE;
      // (The arm grows from inside the shoulder: lower and further in as it hangs,
      // so the sleeve runs into the hoodie without a corner.)
      _sL3.set(to3DX(pose.sL.x + shInset) + SHOULDER_IN, to3DY(pose.sL.y + sinkY + 3), shOffsetZ);
      _sR3.set(to3DX(pose.sR.x - shInset) - SHOULDER_IN, to3DY(pose.sR.y + sinkY + 3), -shOffsetZ);
      const hL = { x: pose.hL.x, y: pose.hL.y + sinkY }, hR = { x: pose.hR.x, y: pose.hR.y + sinkY };
      mapHand3D(hL, _hL3);
      mapHand3D(hR, _hR3);
      if (isSky) {
        // On the way up the hands travel in front of the body (belly, chest,
        // face), parallel and apart; the flat picture cannot show that depth.
        front = isRising ? smc((bf - 0.04) / 0.16) * (1 - smc((bf - 0.68) / 0.22)) : 0;
        fwd = isRising ? 0.35 * smc((bf - 0.04) / 0.14) * (1 - smc((bf - 0.38) / 0.2)) : 0;
        _hL3.x *= 1 - 0.12 * front; _hR3.x *= 1 - 0.12 * front;
        _hL3.x = Math.min(_hL3.x, -0.15 * front); _hR3.x = Math.max(_hR3.x, 0.15 * front);
        _hL3.z += 0.16 * front; _hR3.z += 0.16 * front;
      }
      if (meetW > 0) {
        // Palms that meet in the middle touch, in front of the body.
        _hL3.x *= 1 - 0.7 * meetW; _hR3.x *= 1 - 0.7 * meetW;
        _hL3.z = Math.max(_hL3.z, 0.24 * meetW); _hR3.z = Math.max(_hR3.z, 0.24 * meetW);
      }
      // Fingers pointing to each other: the hands stay far enough apart that
      // the fingertips never cross (palms that meet point up instead).
      // (Not in Cloud Hands, where each hand crosses the middle on its loop.)
      const inL = isCloud ? 0 : Math.max(0, -Math.sin((pose.leftRot * Math.PI) / 180));
      const inR = isCloud ? 0 : Math.max(0, Math.sin((pose.rightRot * Math.PI) / 180));
      _hL3.x = Math.min(_hL3.x, -0.13 * smc((inL - 0.45) / 0.35));
      _hR3.x = Math.max(_hR3.x, 0.13 * smc((inR - 0.45) / 0.35));
      if (type === TREE) {
        // The Tree's arms move out at the sides, in the body's own plane: the
        // hands only a little in front, overhead too (as in the video).
        const zL = 0.04 + 0.05 * smc((to3DY(pose.hL.y) - 1.0) / 0.6);
        _hL3.z = zL; _hR3.z = zL;
      }
      mapElbow3D({ x: pose.eL.x, y: pose.eL.y + sinkY }, _sL3, _hL3, _eL3);
      mapElbow3D({ x: pose.eR.x, y: pose.eR.y + sinkY }, _sR3, _hR3, _eR3);
      if (isSky) {
        _eL3.x *= 1 - 0.22 * front; _eR3.x *= 1 - 0.22 * front;
        _eL3.z += 0.06 * front; _eR3.z += 0.06 * front;
      }
    }

    // The two arms (no lists made each frame).
    for (let k = 0; k < 2; k++) {
      const left = k === 0;
      const arm = left ? leftArm : rightArm;
      const s3 = left ? _sL3 : _sR3, e3 = left ? _eL3 : _eR3, h3 = left ? _hL3 : _hR3;
      const rot = left ? pose.leftRot : pose.rightRot;
      const h2 = left ? pose.hL : pose.hR;
      updateSweptLimb(arm.armLimb, s3, e3, h3, _endDir);
      _quat.setFromUnitVectors(_vUp, _endDir);
      arm.cuff.position.copy(h3).addScaledVector(_endDir, -0.008);
      arm.cuff.quaternion.copy(_quat);
      arm.handGroup.position.copy(h3).addScaledVector(_endDir, 0.012);

      // Fingers.
      const sx = left ? 1 : -1;
      if (isBow) _f3.copy(_endDir);
      else fingersFrom2D(rot, _endDir.z * 0.6, _f3);
      if (fwd > 0) _f3.lerp(_x3.set(sx * 0.18, 0.05, 1).normalize(), fwd).normalize();
      const fingers = _vDir.copy(_f3);

      // Palm.
      if (isSky) {
        frontalPalm(rot, left, _hint);
      } else if (isLotus) {
        // Joined and rising, the palms face each other; open, they turn to the sky.
        lerpDir(_x3.set(sx, 0, 0), frontalPalm(rot, left, _rule), smc(palmVis / 0.3), _hint);
      } else if (isCloud) {
        // The upper hand's palm towards the body, the lower one's down.
        const lift = smc((238 - h2.y) / 40);
        lerpDir(DOWN, BACK, lift, _hint);
      } else {
        if (natural) _hint.copy(IN_L); // at ease: the palms to the thighs
        else palmHint(type, bf, isRising, _hint);
        if (!left) _hint.x = -_hint.x;
      }
      // Seen a little: the palms turned to us (2D palmVis), and those facing
      // up lean a touch our way so they stay in view.
      const a = (isSky || isLotus ? Math.max(palmVis, isSky ? 0.4 * front : 0) : 0) * Math.PI / 2;
      _hint.normalize().multiplyScalar(Math.cos(a)).addScaledVector(FWD, Math.sin(a));
      _hint.z += 0.35 * Math.max(0, _hint.y);
      orientHand(arm, fingers, _hint);
    }

    // The fingers: open where the palms push or meet, soft where they float or hang.
    const restTo = natural || idle ? 0.85
      : isBow ? 0.45
      : isSky ? 0.55 - 0.45 * smc((bf - 0.45) / 0.4)
      : isCloud ? 0.5
      : type === TREE ? 0.45
      : Math.max(0.05, 0.6 * (1 - meetW) * (1 - 0.6 * smc((bf - 0.3) / 0.5)));
    fingerRest += (restTo - fingerRest) * Math.min(1, dtSec * 4);
    leftArm.setRest(fingerRest); rightArm.setRest(fingerRest);

    // The light at the feet breathes.
    floorGlowLight.intensity = 0.26 + 0.14 * bf;

    // The light behind the palms.
    if (idle || natural) trailPoints.length = 0;
    const lastT = trailPoints[trailPoints.length - 1];
    if (!idle && !natural && (!lastT || nowMs - lastT.t > 24)) {
      // The oldest point is used again once the band is full.
      const pt = trailPoints.length >= MAX_TRAIL_PTS ? trailPoints.shift()! : { t: 0, p: [new THREE.Vector3(), new THREE.Vector3()] as [THREE.Vector3, THREE.Vector3] };
      pt.t = nowMs;
      // From the middle of each palm.
      pt.p[0].set(0, 0.055, 0).applyQuaternion(leftArm.handGroup.quaternion).add(leftArm.handGroup.position);
      pt.p[1].set(0, 0.055, 0).applyQuaternion(rightArm.handGroup.quaternion).add(rightArm.handGroup.position);
      // A jump (a new practice, a phase that starts elsewhere) starts afresh.
      if (lastT && lastT.p[0].distanceTo(pt.p[0]) > 0.25) trailPoints.length = 0;
      trailPoints.push(pt);
    }
    while (trailPoints.length && nowMs - trailPoints[0].t > TRAIL_MS) trailPoints.shift();
    const nPts = trailPoints.length;
    for (let k = 0; k < 2; k++) {
      const { geo, posArr, colArr } = TRAILS[k];
      for (let i = 0; i < nPts; i++) {
        const at = trailPoints[i].p[k];
        const a = trailPoints[Math.max(0, i - 1)].p[k], b = trailPoints[Math.min(nPts - 1, i + 1)].p[k];
        // Across the path, as we see it; thinner where it is older and where the hand rests.
        let dx = b.x - a.x, dy = b.y - a.y;
        const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const fresh = 1 - Math.min(1, (nowMs - trailPoints[i].t) / TRAIL_MS);
        const moving = smc(l / 0.02);
        const w = TRAIL_HALF * (0.25 + 0.75 * fresh) * moving;
        for (let c = 0; c < 3; c++) {
          const o = (i * 3 + c) * 3;
          posArr[o] = at.x - dy * w * (c - 1);
          posArr[o + 1] = at.y + dx * w * (c - 1);
          posArr[o + 2] = at.z - 0.012;
        }
        colArr[(i * 3 + 1) * 4 + 3] = 0.62 * fresh ** 1.6 * moving;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      geo.setDrawRange(0, Math.max(0, nPts - 1) * 12);
    }
  }

  // ── Drawing: only while it can be seen; watching that the device keeps up ──
  let raf = 0;
  let visible = true;
  // Frame times while drawing (pauses, hidden tabs and the page's own loading
  // do not count): after three seconds of drawing, fewer than 22 frames a
  // second means the device is struggling.
  // (Not in automated test browsers, which draw in software.)
  let lastFrame = 0, drawnMs = 0, drawn = 0, slowRun = 0, watching = !navigator.webdriver;
  function loop(now: number) {
    raf = 0;
    if (!visible || document.hidden) { lastFrame = 0; return; }
    update(now);
    renderer.render(scene, camera);
    if (watching && now - startMs > 1200) {
      const dt = lastFrame ? now - lastFrame : 0;
      if (dt > 0 && dt < 400) { drawnMs += dt; drawn++; slowRun = 0; }
      else if (dt >= 400 && ++slowRun >= 5) { watching = false; onTrouble(); }
      if (drawnMs > 3000) {
        watching = false;
        if ((drawn * 1000) / drawnMs < 22) onTrouble();
      }
    }
    lastFrame = now;
    raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; lastFrame = 0; if (visible) wake(); });
  io.observe(mount);
  const ro = new ResizeObserver(() => { fitCamera(); sizeFolds(); renderer.render(scene, camera); });
  ro.observe(mount);
  const onVis = () => { lastFrame = 0; wake(); };
  document.addEventListener('visibilitychange', onVis);
  wake();

  return {
    setState(s) { state = s; },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
        for (const mat of mats) {
          for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
          mat.dispose();
        }
      });
      scene.environment?.dispose();
      renderer.dispose();
      // Give the drawing context back now (the listener above is already
      // gone), not whenever the browser collects it: going from practice to
      // practice otherwise piles up contexts until the browser drops the
      // oldest (it allows only a few).
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
