// engine/creatures.js — cut-out cartoon sea creatures with ink outlines (Abyss Studio).
// One parametric side-view body (spine + top/bottom profile) drives every species: countershading (dark back,
// pale belly), stipple spots, gills, fins that flap, a tail that beats, a hinged jaw with teeth, a glowing eye.
// Coordinates: the head tip is the anchor (x, y); the body trails behind. facing 1 = swims right, -1 = left.
//   creature(g, t, { kind: 'shark', x, y, s, rot, facing, jaw, eyeGlow, fog, silhouette, curve, speed })
// Add a species by copying a SPECIES entry (all lengths are fractions of the body length L).
import { E, S, clamp, lerp, rng, alpha, mix, shade, glow, circle } from './core.js';
import { texture, airbrush, bodyTexture, finRays, eye as drawEye, teeth as drawTeeth, inkLine, envTint, inkFor, shadeShape } from './detail.js';
const eye = drawEye;

const TAU = Math.PI * 2;
const P = (pts) => pts; // readability

export const SPECIES = {
  shark: { // great white style
    L: 600, top: '#5d6c76', belly: '#eef2f3', bellyLine: 0.44, beat: 'side', bend: 0.018, freq: 0.9,
    topP: P([[0, 0], [0.02, 0.035], [0.06, 0.07], [0.14, 0.105], [0.3, 0.125], [0.45, 0.115], [0.62, 0.075], [0.78, 0.04], [0.88, 0.026], [1, 0.02]]),
    botP: P([[0, 0], [0.02, 0.022], [0.06, 0.05], [0.14, 0.085], [0.3, 0.1], [0.45, 0.09], [0.62, 0.055], [0.78, 0.03], [0.88, 0.021], [1, 0.02]]),
    fins: [
      { u: 0.2, v: 0.55, far: true, flap: 0.1, pts: [[0.03, 0], [-0.09, 0.15], [-0.12, 0.14], [-0.04, 0]] },
      { u: 0.36, v: -1, pts: [[0.06, 0.01], [-0.02, -0.16], [-0.065, -0.155], [-0.05, 0.01]] },
      { u: 0.6, v: 1, pts: [[0.01, 0], [-0.035, 0.05], [-0.05, 0.045], [-0.03, 0]] },
      { u: 0.8, v: -1, pts: [[0.01, 0.005], [-0.015, -0.03], [-0.028, 0.005]] },
      { u: 0.82, v: 1, pts: [[0.01, -0.005], [-0.015, 0.03], [-0.028, -0.005]] },
      { u: 0.2, v: 0.6, flap: 0.1, pts: [[0.03, 0], [-0.1, 0.16], [-0.135, 0.15], [-0.045, 0]] },
    ],
    tail: [[0.03, 0], [-0.1, -0.22], [-0.135, -0.21], [-0.05, -0.02], [-0.045, 0.02], [-0.09, 0.14], [-0.068, 0.142], [0.03, 0.02]],
    eye: { u: 0.068, v: -0.12, r: 0.0085 }, jaw: { u0: 0.03, u1: 0.13, v0: 0.75, v1: 0.42, teeth: 13, tooth: 0.012 },
    gills: { us: [0.155, 0.17, 0.185, 0.2, 0.215], v0: -0.2, v1: 0.5 },
  },
  greenland: { // slow, blunt, spotted, tiny fins
    L: 640, top: '#8b9397', belly: '#c4c9cc', bellyLine: 0.33, beat: 'side', bend: 0.014, freq: 0.45,
    topP: P([[0, 0.012], [0.015, 0.05], [0.05, 0.085], [0.15, 0.11], [0.35, 0.12], [0.55, 0.1], [0.72, 0.062], [0.85, 0.036], [1, 0.028]]),
    botP: P([[0, 0.012], [0.015, 0.042], [0.05, 0.072], [0.15, 0.096], [0.35, 0.106], [0.55, 0.086], [0.72, 0.05], [0.85, 0.03], [1, 0.028]]),
    spots: { n: 260, c: '#2c3236', r: [0.0025, 0.008] },
    fins: [
      { u: 0.19, v: 0.6, far: true, flap: 0.06, pts: [[0.02, 0], [-0.055, 0.085], [-0.085, 0.08], [-0.03, 0]] },
      { u: 0.46, v: -1, pts: [[0.02, 0.005], [-0.03, -0.06], [-0.06, -0.055], [-0.05, 0.005]] },
      { u: 0.63, v: -1, pts: [[0.015, 0.005], [-0.02, -0.045], [-0.045, -0.04], [-0.04, 0.005]] },
      { u: 0.6, v: 1, pts: [[0.01, 0], [-0.03, 0.04], [-0.045, 0.035], [-0.03, 0]] },
      { u: 0.2, v: 0.65, flap: 0.06, pts: [[0.02, 0], [-0.06, 0.09], [-0.09, 0.085], [-0.03, 0]] },
    ],
    tail: [[0.03, 0], [-0.12, -0.13], [-0.145, -0.11], [-0.06, 0], [-0.07, 0.05], [-0.05, 0.065], [0.03, 0.02]],
    eye: { u: 0.05, v: -0.15, r: 0.0065, color: '#d6efe6' }, jaw: { u0: 0.022, u1: 0.095, v0: 0.82, v1: 0.55, teeth: 15, tooth: 0.008 },
    gills: { us: [0.13, 0.14, 0.15, 0.16, 0.17], v0: -0.05, v1: 0.45 },
  },
  mosasaur: { // long marine lizard, crocodile jaws, paddle flippers, down-turned tail fluke
    L: 1000, top: '#3f4e57', belly: '#cbd5d8', bellyLine: 0.4, beat: 'side', bend: 0.035, freq: 0.7,
    topP: P([[0, 0.004], [0.03, 0.018], [0.1, 0.034], [0.16, 0.05], [0.22, 0.07], [0.35, 0.086], [0.5, 0.08], [0.65, 0.06], [0.8, 0.04], [0.92, 0.03], [1, 0.02]]),
    botP: P([[0, 0.006], [0.03, 0.014], [0.1, 0.028], [0.16, 0.04], [0.22, 0.056], [0.35, 0.07], [0.5, 0.064], [0.65, 0.046], [0.8, 0.03], [0.92, 0.022], [1, 0.02]]),
    fins: [
      { u: 0.27, v: 0.6, far: true, flap: 0.18, pts: [[0.02, 0], [-0.02, 0.09], [-0.07, 0.1], [-0.045, 0]] },
      { u: 0.53, v: 0.6, far: true, flap: 0.14, pts: [[0.015, 0], [-0.015, 0.06], [-0.05, 0.065], [-0.035, 0]] },
      { u: 0.27, v: 0.7, flap: 0.18, pts: [[0.02, 0], [-0.025, 0.1], [-0.075, 0.11], [-0.045, 0]] },
      { u: 0.53, v: 0.7, flap: 0.14, pts: [[0.015, 0], [-0.02, 0.065], [-0.055, 0.07], [-0.035, 0]] },
    ],
    tail: [[0.02, 0.01], [-0.06, 0.02], [-0.12, 0.14], [-0.1, 0.15], [-0.055, 0.045], [-0.07, -0.05], [-0.05, -0.05], [0.02, -0.01]],
    eye: { u: 0.125, v: -0.3, r: 0.0075 }, jaw: { u0: 0.0, u1: 0.17, v0: 0.5, v1: 0.35, teeth: 20, tooth: 0.01 },
    ridge: { u0: 0.2, u1: 0.95, h: 0.006, n: 34 },
  },
  spermWhale: {
    L: 1200, top: '#4b545c', belly: '#5f6971', bellyLine: 0.22, beat: 'vertical', bend: 0.03, freq: 0.35,
    topP: P([[0, 0.03], [0.01, 0.08], [0.05, 0.1], [0.25, 0.105], [0.35, 0.1], [0.5, 0.085], [0.65, 0.06], [0.8, 0.035], [0.92, 0.02], [1, 0.015]]),
    botP: P([[0, 0.03], [0.01, 0.07], [0.05, 0.09], [0.2, 0.08], [0.3, 0.088], [0.45, 0.08], [0.6, 0.056], [0.8, 0.03], [0.92, 0.018], [1, 0.015]]),
    wrinkles: { u0: 0.35, u1: 0.9, n: 22 },
    fins: [
      { u: 0.32, v: 0.7, flap: 0.12, pts: [[0.02, 0], [-0.04, 0.06], [-0.07, 0.055], [-0.03, 0]] },
      { u: 0.63, v: -1, pts: [[0.02, 0.01], [-0.01, -0.025], [-0.05, -0.02], [-0.06, 0.01]] },
    ],
    tail: [[0.02, -0.01], [-0.06, -0.05], [-0.11, -0.04], [-0.07, 0], [-0.11, 0.04], [-0.06, 0.05], [0.02, 0.01]],
    eye: { u: 0.27, v: 0.45, r: 0.0055 }, jaw: { u0: 0.04, u1: 0.28, v0: 0.86, v1: 0.78, teeth: 16, tooth: 0.009, lowerOnly: true },
  },
  humpback: {
    L: 1050, top: '#2f3940', belly: '#dfe5e7', bellyLine: 0.3, beat: 'vertical', bend: 0.03, freq: 0.35,
    topP: P([[0, 0.012], [0.04, 0.035], [0.12, 0.065], [0.3, 0.095], [0.45, 0.095], [0.6, 0.075], [0.78, 0.04], [0.9, 0.022], [1, 0.015]]),
    botP: P([[0, 0.015], [0.04, 0.04], [0.12, 0.075], [0.3, 0.1], [0.45, 0.09], [0.6, 0.065], [0.78, 0.035], [0.9, 0.02], [1, 0.015]]),
    grooves: { u0: 0.04, u1: 0.36, n: 9 },
    knobs: { u0: 0.0, u1: 0.12, n: 9 },
    fins: [
      { u: 0.25, v: 0.6, far: true, flap: 0.1, color: 'belly', pts: [[0.03, 0], [-0.1, 0.26], [-0.14, 0.255], [-0.05, 0]] },
      { u: 0.66, v: -1, pts: [[0.01, 0.01], [-0.01, -0.02], [-0.04, -0.012], [-0.05, 0.01]] },
      { u: 0.25, v: 0.7, flap: 0.1, color: 'belly', pts: [[0.03, 0], [-0.12, 0.28], [-0.16, 0.27], [-0.05, 0]] },
    ],
    tail: [[0.02, -0.01], [-0.07, -0.06], [-0.12, -0.05], [-0.08, 0], [-0.12, 0.05], [-0.07, 0.06], [0.02, 0.01]],
    eye: { u: 0.17, v: 0.45, r: 0.005 }, jaw: { u0: 0.0, u1: 0.18, v0: 0.6, v1: 0.55, teeth: 0 },
  },
  placoderm: { // armoured Devonian fish (Dunkleosteus-like)
    L: 520, top: '#4b545a', belly: '#a8b1a8', bellyLine: 0.35, beat: 'side', bend: 0.02, freq: 0.8,
    topP: P([[0, 0.02], [0.02, 0.075], [0.08, 0.13], [0.18, 0.16], [0.3, 0.15], [0.5, 0.11], [0.7, 0.06], [0.85, 0.035], [1, 0.02]]),
    botP: P([[0, 0.02], [0.02, 0.06], [0.08, 0.11], [0.18, 0.13], [0.3, 0.12], [0.5, 0.09], [0.7, 0.05], [0.85, 0.03], [1, 0.02]]),
    plate: { u1: 0.3, c: '#8d7c64', lines: 4 },
    fins: [
      { u: 0.32, v: 0.7, far: true, flap: 0.1, pts: [[0.02, 0], [-0.05, 0.1], [-0.09, 0.09], [-0.03, 0]] },
      { u: 0.42, v: -1, pts: [[0.03, 0.01], [-0.03, -0.1], [-0.07, -0.09], [-0.06, 0.01]] },
      { u: 0.32, v: 0.75, flap: 0.1, pts: [[0.02, 0], [-0.06, 0.11], [-0.1, 0.1], [-0.03, 0]] },
    ],
    tail: [[0.03, 0], [-0.1, -0.17], [-0.13, -0.15], [-0.05, 0], [-0.1, 0.1], [-0.08, 0.11], [0.03, 0.02]],
    eye: { u: 0.075, v: -0.25, r: 0.014, color: '#e8e0c8' }, jaw: { u0: 0.0, u1: 0.12, v0: 0.4, v1: 0.3, teeth: 3, tooth: 0.035 },
  },
  orca: { // killer whale: blunt head, tall straight dorsal (male), paddle flippers, white eye patch / chin / flank lobe, grey saddle
    L: 760, top: '#121619', belly: '#f1f2ee', bellyLine: 0.34, beat: 'vertical', bend: 0.028, freq: 0.55,
    topP: P([[0, 0.03], [0.02, 0.07], [0.06, 0.1], [0.15, 0.13], [0.3, 0.145], [0.45, 0.135], [0.6, 0.1], [0.75, 0.06], [0.88, 0.035], [1, 0.024]]),
    botP: P([[0, 0.03], [0.02, 0.062], [0.06, 0.088], [0.15, 0.118], [0.3, 0.13], [0.45, 0.118], [0.6, 0.08], [0.75, 0.045], [0.88, 0.03], [1, 0.024]]),
    patches: [{ u: 0.15, v: -0.38, rx: 0.042, ry: 0.013, rot: -0.12 }, { u: 0.56, v: 0.3, rx: 0.085, ry: 0.028, rot: -0.45 }, { u: 0.47, v: -0.88, rx: 0.07, ry: 0.016, rot: 0.05, color: '#5d646a' }],
    fins: [
      { u: 0.2, v: 0.6, far: true, flap: 0.1, pts: [[0.03, 0], [-0.02, 0.11], [-0.08, 0.15], [-0.11, 0.11], [-0.04, 0]] },
      { u: 0.42, v: -1, pts: [[0.06, 0.01], [0.015, -0.25], [-0.015, -0.25], [-0.08, 0.01]] },
      { u: 0.2, v: 0.7, flap: 0.1, pts: [[0.03, 0], [-0.02, 0.12], [-0.08, 0.16], [-0.115, 0.12], [-0.045, 0]] },
    ],
    tail: [[0.02, -0.01], [-0.06, -0.06], [-0.12, -0.05], [-0.075, 0], [-0.12, 0.05], [-0.06, 0.06], [0.02, 0.01]],
    eye: { u: 0.105, v: -0.12, r: 0.0075 }, jaw: { u0: 0.0, u1: 0.12, v0: 0.55, v1: 0.42, teeth: 12, tooth: 0.012 },
  },
  fish: {
    L: 140, top: '#6f8790', belly: '#dbe4e6', bellyLine: 0.45, beat: 'side', bend: 0.05, freq: 2.2,
    topP: P([[0, 0.02], [0.05, 0.11], [0.2, 0.17], [0.45, 0.16], [0.7, 0.08], [0.85, 0.04], [1, 0.03]]),
    botP: P([[0, 0.02], [0.05, 0.09], [0.2, 0.14], [0.45, 0.13], [0.7, 0.07], [0.85, 0.035], [1, 0.03]]),
    fins: [{ u: 0.4, v: -1, pts: [[0.05, 0.01], [-0.05, -0.12], [-0.2, -0.08], [-0.15, 0.01]] }, { u: 0.25, v: 0.5, flap: 0.3, pts: [[0.02, 0], [-0.08, 0.08], [-0.1, 0.05], [-0.03, 0]] }],
    tail: [[0.03, 0], [-0.15, -0.16], [-0.12, 0], [-0.15, 0.16], [0.03, 0.01]],
    eye: { u: 0.09, v: -0.2, r: 0.035, color: '#f4f4ee' }, jaw: { u0: 0, u1: 0.06, v0: 0.4, v1: 0.3, teeth: 0 },
  },
};

// reference-style detail per species: skin texture, eye type, menace lid, nostril
Object.assign(SPECIES.shark, { texture: ['scars'], eyeType: 'round', nostril: true });
Object.assign(SPECIES.greenland, { texture: ['blotches'], eyeType: 'cloudy', nostril: true, spots: { n: 50, c: '#2c3236', r: [0.002, 0.005] } });
Object.assign(SPECIES.mosasaur, { texture: ['scaleDashes', 'scars'], eyeType: 'slit', lid: 0.5, nostril: true });
Object.assign(SPECIES.spermWhale, { texture: ['scars'], eyeType: 'round' });
Object.assign(SPECIES.humpback, { texture: [], eyeType: 'round' });
Object.assign(SPECIES.placoderm, { texture: ['armor'], eyeType: 'ring' });
Object.assign(SPECIES.fish, { texture: ['scaleDashes'], eyeType: 'ring' });
Object.assign(SPECIES.orca, { texture: [], eyeType: 'round' });

// piecewise-linear profile lookup
function prof(arr, u) { if (u <= arr[0][0]) return arr[0][1]; for (let i = 1; i < arr.length; i++) if (u <= arr[i][0]) { const [u0, a] = arr[i - 1], [u1, b] = arr[i]; return lerp(a, b, (u - u0) / (u1 - u0)); } return arr[arr.length - 1][1]; }
function smoothPath(g, pts, move = true) { // quadratic through midpoints
  if (move) g.moveTo(pts[0][0], pts[0][1]); else g.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
  g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
}

export function creature(g, t, o = {}) {
  const sp = { ...SPECIES[o.kind || 'shark'], ...(o.spec || {}) }; const L = sp.L;
  const { x = E.W / 2, y = E.H / 2, s = 1, rot = 0, facing = 1, jaw = 0, eyeGlow = null, fog = 0, fogColor = '#0b2330', silhouette = false, curve = 0, speed = 1, swim = 1, a = 1, outline = 3.2, seed = 1, eyeOpen = 1 } = o;
  const detail = o.detail !== false && !silhouette, IK = inkFor(o.sceneLight ?? 1);
  const col = (c) => (silhouette ? (o.silColor || fogColor) : fog ? mix(envTint(c, o.env), fogColor, clamp(fog)) : envTint(c, o.env));
  const ink = silhouette ? col('#000') : mix(o.sceneLight != null ? IK.color : S().ink, fogColor, clamp(fog * 0.85));
  const N = 44, ph = t * sp.freq * speed * TAU;
  // spine centre + thickness at u
  const spine = (u) => { const w = sp.beat === 'vertical' ? 1 : 0.6; const dy = (Math.sin(u * 2.6 - ph) * sp.bend * swim * w * u ** 1.6 + curve * u * u) * L; return [-u * L, dy]; };
  const topY = (u) => spine(u)[1] - prof(sp.topP, u) * L, botY = (u) => spine(u)[1] + prof(sp.botP, u) * L;
  const at = (u, v) => [-u * L, lerp(topY(u), botY(u), (v + 1) / 2)]; // v: -1 top edge … 1 bottom edge
  const slope = (u) => { const d = 0.01; return Math.atan2(spine(u + d)[1] - spine(u - d)[1], -2 * d * L); };
  const J = sp.jaw || { u0: 0, u1: 0, v0: 0, v1: 0, teeth: 0 }; const jawA = clamp(jaw) * (o.jawMax ?? 0.55);
  const mouthV = (u) => lerp(J.v0, J.v1, clamp((u - J.u0) / Math.max(1e-6, J.u1 - J.u0)));

  g.save(); g.translate(x, y); g.rotate(rot); g.scale(facing * s, s); g.globalAlpha *= a;
  const lw = outline * (o.sceneLight != null ? IK.k : 1) / s; g.lineJoin = 'round'; g.lineCap = 'round';
  const finPoly = (f, flapK) => { const u = f.u, base = f.v === -1 ? [-u * L, topY(u) + 2] : f.v === 1 ? [-u * L, botY(u) - 2] : at(u, f.v); const ang = slope(u) + Math.PI + (f.flap ? Math.sin(ph * 1.3 + u * 5) * f.flap * flapK : 0); const c = Math.cos(ang), sn = Math.sin(ang); return f.pts.map(([px, py]) => [base[0] + (px * c - py * sn) * L, base[1] + (px * sn + py * c) * L]); };
  // fin and tail pts use +x toward the head (the body runs to -x), +y down, in units of L.
  const drawFin = (f, far) => { const pts = finPoly(f, 1).map(([px, py], i) => [px, py]); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); const base = f.color === 'belly' ? sp.belly : sp.top; g.fillStyle = col(far ? shade(base, -0.28) : base); g.fill(); if (detail) finRays(g, pts, { color: alpha(ink, 0.22), edge: alpha('#ffffff', far ? 0.08 : 0.2), width: lw * 0.45 }); g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); };
  sp.fins.filter(f => f.far).forEach(f => drawFin(f, true));
  // tail fin
  { const u = 1, [bx, by] = spine(u), ang = slope(0.97); const beatK = sp.beat === 'side' ? 0.62 + 0.38 * Math.cos(ph - 2.6) : 1; const flap = sp.beat === 'vertical' ? Math.sin(ph - 2.6) * 0.35 * swim : 0;
    g.save(); g.translate(bx, by); g.rotate(ang + Math.PI + flap); g.scale(beatK, 1); g.beginPath(); sp.tail.forEach(([px, py], i) => (i ? g.lineTo(px * L, py * L) : g.moveTo(px * L, py * L))); g.closePath(); g.fillStyle = col(sp.top); g.fill(); g.strokeStyle = ink; g.lineWidth = lw / beatK; g.stroke(); g.restore(); }
  // body outline (bottom edge follows the mouth line where the lower jaw is a separate piece)
  const us = [...Array(N + 1)].map((_, i) => (i / N) ** 1.15);
  const topPts = us.map(u => [-u * L, topY(u)]);
  const botPts = us.map(u => [-u * L, u > J.u0 && u < J.u1 ? at(u, mouthV(u))[1] : botY(u)]).reverse();
  const bodyPath = () => { g.beginPath(); smoothPath(g, topPts); smoothPath(g, botPts, false); g.closePath(); };
  bodyPath(); g.fillStyle = col(sp.top); g.fill();
  g.save(); bodyPath(); g.clip();
  if (!silhouette) {
    // countershading belly + soft back highlight
    g.beginPath(); smoothPath(g, us.map(u => [-u * L, lerp(botY(u), topY(u), sp.bellyLine) + Math.sin(u * 30) * L * 0.002])); smoothPath(g, us.map(u => [-u * L, botY(u) + 4]).reverse(), false); g.closePath(); g.fillStyle = col(sp.belly); g.fill();
    if (sp.patches) sp.patches.forEach(pa => { const [px, py] = at(pa.u, pa.v); g.save(); g.translate(px, py); g.rotate(pa.rot || 0); g.fillStyle = col(pa.color || sp.belly); g.beginPath(); g.ellipse(0, 0, pa.rx * L, pa.ry * L, 0, 0, TAU); g.fill(); g.restore(); });
    g.strokeStyle = alpha(col(shade(sp.top, 0.3)), 0.22); g.lineWidth = L * 0.005; g.beginPath(); smoothPath(g, us.filter(u => u > 0.05 && u < 0.8).map(u => [-u * L, topY(u) + L * 0.012])); g.stroke();
    if (sp.plate) { g.beginPath(); g.moveTo(-sp.plate.u1 * L, -L); g.quadraticCurveTo(-sp.plate.u1 * L * 0.85, 0, -sp.plate.u1 * L, L); g.lineTo(L, L); g.lineTo(L, -L); g.closePath(); g.fillStyle = col(sp.plate.c); g.fill(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); for (let k = 1; k <= sp.plate.lines; k++) { const u = sp.plate.u1 * k / (sp.plate.lines + 1); g.beginPath(); g.moveTo(...at(u, -1)); g.quadraticCurveTo(-u * L - L * 0.02, spine(u)[1], ...at(u, 1)); g.strokeStyle = alpha(ink, 0.35); g.lineWidth = lw * 0.7; g.stroke(); } }
    if (sp.spots) { const R = rng(seed * 31 + 7); for (let i = 0; i < sp.spots.n; i++) { const u = 0.03 + R() * 0.9, v = R() * 2 - 1.05, r = lerp(sp.spots.r[0], sp.spots.r[1], R()) * L; const [px, py] = at(u, v); g.fillStyle = alpha(col(sp.spots.c), 0.35 + R() * 0.5); g.beginPath(); g.ellipse(px, py, r * 1.3, r, R() * 3, 0, TAU); g.fill(); } }
    if (sp.wrinkles) { g.strokeStyle = alpha(ink, 0.35); g.lineWidth = lw * 0.6; for (let i = 0; i < sp.wrinkles.n; i++) { const u = lerp(sp.wrinkles.u0, sp.wrinkles.u1, i / sp.wrinkles.n); const p1 = at(u, -0.6), p2 = at(u + 0.01, 0.4); g.beginPath(); g.moveTo(...p1); g.quadraticCurveTo(p1[0] - L * 0.01, (p1[1] + p2[1]) / 2, ...p2); g.stroke(); } }
    if (sp.grooves) { g.strokeStyle = alpha(ink, 0.4); g.lineWidth = lw * 0.6; for (let i = 0; i < sp.grooves.n; i++) { const v = 0.35 + i * 0.07; g.beginPath(); smoothPath(g, [...Array(10)].map((_, k) => at(lerp(sp.grooves.u0, sp.grooves.u1, k / 9), Math.min(0.98, v)))); g.stroke(); } }
    if (sp.ridge) { for (let i = 0; i < sp.ridge.n; i++) { const u = lerp(sp.ridge.u0, sp.ridge.u1, i / sp.ridge.n); const [px, py] = at(u, -1); circle(g, px, py + sp.ridge.h * L * 0.5, sp.ridge.h * L, col(shade(sp.top, -0.2))); } }
    if (sp.gills) { g.strokeStyle = alpha(ink, 0.75); g.lineWidth = lw * 0.8; sp.gills.us.forEach(u => { const p1 = at(u, sp.gills.v0), p2 = at(u - 0.006, sp.gills.v1); g.beginPath(); g.moveTo(...p1); g.quadraticCurveTo(p1[0] + L * 0.008, (p1[1] + p2[1]) / 2, ...p2); g.stroke(); }); }
    if (detail) {
      const ys = topPts.map(p => p[1]).concat(botPts.map(p => p[1])), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const lt = o.light ? [o.light[0] * facing, o.light[1]] : [0.25, -1];
      airbrush(g, [-L * 1.02, y0, L * 1.04, y1 - y0], { light: lt, hiA: 0.14, loA: 0.34, band: { y: lerp(botY(0.4), topY(0.4), sp.bellyLine), h: L * 0.035, a: 0.22 } });
      (o.textures || sp.texture || []).forEach((k, i) => bodyTexture(g, k, at, { color: alpha(ink, k === 'blotches' ? 0.55 : k === 'scaleDashes' ? 0.11 : 0.2), light: alpha('#ffffff', k === 'scaleDashes' ? 0.08 : 0.2), seed: seed * 7 + i, size: L * (k === 'scaleDashes' ? 0.011 : 0.016), density: k === 'scaleDashes' ? (L > 700 ? 1.25 : 0.85) : 1, v1: k === 'scaleDashes' ? 0.35 : 1 }));
    }
    if (sp.knobs) { const R = rng(5); for (let i = 0; i < sp.knobs.n; i++) { const [px, py] = at(lerp(sp.knobs.u0, sp.knobs.u1, R()), -0.75 + R() * 0.4); circle(g, px, py, L * 0.004, alpha(ink, 0.5)); } }
  }
  if (o.texture && !silhouette) texture(g, o.texture.kind || o.texture, [-L * 1.05, -L * 0.3, L * 1.1, L * 0.6], { color: alpha(ink, 0.25), seed, density: o.texture.density || 1, len: (o.texture.len || 0.02) * L, width: 1.6 / s, dir: Math.PI + 0.2 });
  if (o.light && !silhouette) { // cel shadow on the side away from the light + rim on the lit edge
    const l = [o.light[0] * facing, o.light[1]], c = Math.cos(-rot), sn = Math.sin(-rot); let lx = l[0] * c - l[1] * sn, ly = l[0] * sn + l[1] * c; const n = Math.hypot(lx, ly) || 1; lx /= n; ly /= n;
    const sub = () => { smoothPath(g, topPts); smoothPath(g, botPts, false); g.closePath(); };
    const sw = (o.shadowW ?? 22) / s, rw = (o.rimW ?? 4) / s;
    g.beginPath(); g.rect(-L * 3, -L * 3, L * 6, L * 6); g.save(); g.translate(lx * sw, ly * sw); sub(); g.restore(); g.fillStyle = alpha('#000', o.shadowA ?? 0.28); g.fill('evenodd');
    g.beginPath(); g.rect(-L * 3, -L * 3, L * 6, L * 6); g.save(); g.translate(-lx * rw, -ly * rw); sub(); g.restore(); g.fillStyle = alpha(o.rimColor || '#e6f6ff', 0.6 * (1 - fog)); g.fill('evenodd'); }
  g.restore();
  if (detail) inkLine(g, topPts.concat(botPts), { width: lw, color: ink, seed: seed + 3, wobble: 0.4 }); else { bodyPath(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); }
  // jaw: gape interior + teeth + rotated lower jaw
  if (J.u1 > 0) {
    const hinge = at(J.u1, J.v1); const mouthPts = [...Array(13)].map((_, i) => { const u = lerp(J.u0, J.u1, i / 12); return at(u, mouthV(u)); });
    const rotP = ([px, py]) => { const dx = px - hinge[0], dy = py - hinge[1], c = Math.cos(jawA), sn = Math.sin(jawA); return [hinge[0] + dx * c - dy * sn, hinge[1] + dx * sn + dy * c]; };
    // lower jaw outline: never thinner than a real jaw (thick at the hinge, rounded at the chin), so an open jaw isn't a flat plank
    const uF = J.u0 + Math.min(0.012, (J.u1 - J.u0) * 0.1);   // the lower jaw stops just behind the upper jaw's tip
    const lowerEdge = [...Array(13)].map((_, i) => { const k = i / 12, u = lerp(J.u1, uF, k), my = at(u, mouthV(u))[1], minTh = L * 0.016 * clamp((k - 0.25) / 0.5); return [-u * L, Math.max(botY(u), my + minTh)]; });
    const lowerMouth = [...Array(13)].map((_, i) => { const u = lerp(uF, J.u1, i / 12); return rotP(at(u, mouthV(u))); }), lowerOuter = lowerEdge.map(rotP);
    if (jawA > 0.01 && !silhouette) { g.beginPath(); mouthPts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); [...lowerMouth].reverse().forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = col('#5a1a1e'); g.fill(); g.fillStyle = alpha('#1a0507', 0.6); g.fill(); }
    if (detail && J.teeth) { const n = Math.max(3, Math.min(10, Math.round(J.teeth * 0.55))), tl = (J.tooth || 0.01) * L * (J.teeth > 12 ? 2.1 : 1.4);
      const up = [...Array(n + 1)].map((_, i) => { const u = lerp(J.u0 + 0.01, J.u1 - 0.015, i / n); return at(u, mouthV(u)); });
      if (!J.lowerOnly) drawTeeth(g, up, { size: tl, dir: 1, color: col('#f1ece0'), ink, gum: jawA > 0.02 ? col('#7a2a2e') : null, width: lw * 0.4 });
      if (jawA > 0.02) drawTeeth(g, up.map(rotP), { size: tl * 0.9, dir: -1, color: col('#f1ece0'), ink, width: lw * 0.4 });
    }
    if (!detail && J.teeth && !silhouette && (jawA > 0.02 || o.showTeeth)) { const tl = (J.tooth || 0.01) * L; g.fillStyle = col('#f3f0e6'); g.strokeStyle = alpha(ink, 0.6); g.lineWidth = lw * 0.4;
      const row = (pts, dir, skip) => { for (let i = 1; i < pts.length - 1; i++) { if (skip && J.lowerOnly) continue; const k = i / (pts.length - 1); if (k > 0.9) continue; const p = pts[i], q = pts[i + 1]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; const h = tl * (1 - k * 0.4); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(mx, my + dir * h); g.lineTo(q[0], q[1]); g.closePath(); g.fill(); g.stroke(); } };
      row(mouthPts, 1, true); row(lowerMouth, -1, false); }
    // lower jaw piece — clipped to the front of the hinge so its back edge can't swing out of the body when the jaw opens
    g.save(); g.beginPath(); g.rect(hinge[0] - lw * 0.5, -L * 2, L * 3, L * 4); g.clip();
    // trace: mouth edge front→hinge, outer edge hinge→front, then a rounded chin back to the start (no self-crossing)
    const fm = at(uF, mouthV(uF)), fo = lowerEdge[lowerEdge.length - 1], bulge = Math.max(L * 0.01, (fo[1] - fm[1]) * 0.45);
    const chin = [0.25, 0.5, 0.75].map(a => rotP([lerp(fo[0], fm[0], a) + Math.sin(Math.PI * a) * bulge, lerp(fo[1], fm[1], a)]));
    g.beginPath(); lowerMouth.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); lowerOuter.forEach(p => g.lineTo(...p)); chin.forEach(p => g.lineTo(...p)); g.closePath();
    g.fillStyle = col(silhouette ? sp.top : sp.belly); g.fill(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke();
    g.restore();
    if (detail) { const [hx, hy] = hinge; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); if (jawA < 0.12) { g.moveTo(hx + L * 0.004, hy - L * 0.001); g.quadraticCurveTo(hx - L * 0.006, hy + L * 0.001, hx - L * 0.007, hy + L * 0.008); g.stroke(); }   // short curl at the mouth corner (only when the mouth is nearly closed)
      if (sp.nostril) { const [nx, ny] = at(J.u0 + 0.012, -0.25); g.lineWidth = lw * 1.1; g.beginPath(); g.moveTo(nx, ny); g.quadraticCurveTo(nx - L * 0.01, ny - L * 0.006, nx - L * 0.02, ny); g.stroke(); } }
  }
  sp.fins.filter(f => !f.far).forEach(f => drawFin(f, false));
  // eye
  if (sp.eye && !silhouette) { const [ex, ey] = at(sp.eye.u, sp.eye.v); const r = sp.eye.r * L;
    if (detail) drawEye(g, ex, ey, r * (sp.eyeType === 'slit' ? 1.4 : 1.15), { type: eyeGlow ? (sp.eyeType === 'cloudy' ? 'cloudy' : 'slit') : sp.eyeType, glow: eyeGlow, lid: o.menace ?? sp.lid ?? 0, lidColor: col(shade(sp.top, -0.5)), open: eyeOpen, ink });
    else if (eyeGlow) { glow(g, ex, ey, r * 9, eyeGlow, 0.85); glow(g, ex, ey, r * 3, eyeGlow, 1); circle(g, ex, ey, r * 1.2, '#ffe9e0'); }
    else { circle(g, ex, ey, r * 1.25, ink); if (sp.eye.color) circle(g, ex, ey, r, col(sp.eye.color)); if (eyeOpen < 1) { g.fillStyle = col(sp.top); g.fillRect(ex - r * 1.6, ey - r * 1.6, r * 3.2, r * 3.2 * (1 - eyeOpen)); } circle(g, ex + r * 0.35, ey - r * 0.35, r * 0.3, alpha('#ffffff', 0.85)); }
    if (o.parasite) { const pp = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex - r * 1.5, ey + r * 3 + Math.sin(t * 2) * r, ex - r * 0.5, ey + r * 6); g.stroke(); }; if (detail) pp(r * 0.9 + lw * 2, ink); pp(r * 0.9, col('#e9e2b0')); }
  }
  g.restore();
  return { head: [x, y], at: (u, v) => { const [px, py] = at(u, v); const c = Math.cos(rot), sn = Math.sin(rot); const X = px * facing * s, Y = py * s; return [x + X * c - Y * sn, y + X * sn + Y * c]; }, length: L * s };
}

// squid / octopus-like cephalopod. Anchor = mantle tip; arms trail toward facing direction.
export function squid(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 2, s = 1, rot = 0, facing = 1, color = '#c8322c', belly = '#e8644f', a = 1, outline = 3.2, fog = 0, fogColor = '#0b2330', arms = 8, eyeGlow = null } = o;
  const col = (c) => (fog ? mix(c, fogColor, fog) : c); const ink = mix(S().ink, fogColor, fog * 0.85); const lw = outline / s;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(facing * s, s); g.globalAlpha *= a; g.lineJoin = 'round'; g.lineCap = 'round';
  const pulse = 1 + Math.sin(t * 2.2) * 0.04, detail = o.detail !== false, hooks = o.hooks !== false, hookC = col('#2a0e0c'), L0 = [0.3 * facing, -1];
  // hooked arm / tentacle: hooks along the inner side every few points (colossal squid signature); clubs get a ring of swivel hooks
  const hook = (px, py, ang, sz) => { g.save(); g.translate(px, py); g.rotate(ang); g.fillStyle = hookC; g.beginPath(); g.moveTo(-sz * 0.4, 0); g.quadraticCurveTo(-sz * 0.2, sz * 1.1, sz * 0.6, sz * 0.9); g.quadraticCurveTo(0, sz * 0.5, sz * 0.4, 0); g.closePath(); g.fill(); g.restore(); };
  // arms (behind the mantle head end at x≈-420)
  for (let i = 0; i < arms + 2; i++) { const long = i >= arms, k = (i % arms) / Math.max(1, arms - 1) - 0.5, len = long ? 620 : 380; const pts = [];
    for (let j = 0; j <= 16; j++) { const u = j / 16; pts.push([-430 - u * len, k * 60 + Math.sin(u * 5 - t * 2.4 + i) * 24 * u + k * u * 120]); }
    const wd = long ? 7 : 16; g.strokeStyle = ink; g.lineWidth = (wd + 2 * outline) / 1; g.beginPath(); pts.forEach((p, j) => (j ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.strokeStyle = col(i % 2 ? color : shade(color, -0.12)); g.lineWidth = wd; g.stroke();
    if (detail) { g.strokeStyle = alpha(col(shade(color, 0.3)), 0.45); g.lineWidth = wd * 0.25; g.beginPath(); pts.forEach((p, j) => (j ? g.lineTo(p[0], p[1] - wd * 0.25) : g.moveTo(p[0], p[1] - wd * 0.25))); g.stroke(); }   // lit top edge
    if (hooks && !long) for (let j = 5; j < 16; j += 2) { const [ax, ay] = pts[j], [bx, by] = pts[j + 1]; hook(ax, ay + wd * 0.45, Math.atan2(by - ay, bx - ax), 13 - j * 0.4); }
    if (long) { const e = pts[pts.length - 1]; g.fillStyle = col(color); g.beginPath(); g.ellipse(e[0], e[1], 34, 15, 0, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke();
      if (hooks) for (let h = 0; h < 6; h++) { const an = h / 6 * TAU; hook(e[0] + Math.cos(an) * 28, e[1] + Math.sin(an) * 11, an + Math.PI / 2, 12); } } }
  // mantle: shaded, mottled, hand-inked
  const mantle = (gg) => { gg.moveTo(0, 0); gg.bezierCurveTo(-60, -110 * pulse, -300, -120 * pulse, -430, -70); gg.lineTo(-430, 70); gg.bezierCurveTo(-300, 120 * pulse, -60, 110 * pulse, 0, 0); gg.closePath(); };
  if (detail) shadeShape(g, mantle, { base: col(color), shadow: col(shade(color, -0.3)), rim: alpha('#ffd6c8', 0.45 * (1 - fog)), light: L0, shadowW: 22, rimW: 4, ink, outline: lw, texture: (gg) => {
      airbrush(gg, [-440, -130, 450, 260], { light: L0, hiA: 0.14, loA: 0.3 });
      gg.fillStyle = alpha(col(belly), 0.55); gg.beginPath(); gg.moveTo(-20, 0); gg.bezierCurveTo(-80, 60, -280, 90, -420, 50); gg.lineTo(-420, 80); gg.bezierCurveTo(-280, 122, -60, 110, -20, 0); gg.fill();
      bodyTexture(gg, 'blotches', (u, v) => [-u * 430, v * 100 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.1))], { color: alpha(col(shade(color, -0.45)), 0.5), seed: 6, size: 16, u0: 0.05, u1: 0.95 }); } });
  else { g.beginPath(); mantle(g); g.fillStyle = col(color); g.fill(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); g.beginPath(); g.moveTo(-20, 0); g.bezierCurveTo(-80, 60, -280, 90, -420, 50); g.lineTo(-420, 66); g.bezierCurveTo(-280, 112, -60, 100, -20, 0); g.fillStyle = alpha(col(belly), 0.6); g.fill(); }
  // fins at mantle tip (with fine rays)
  const finPts = [[-10, 0], [-38, -62], [-67, -98], [-105, -92], [-140, -60], [-140, 60], [-105, 92], [-67, 98], [-38, 62]];   // follows the fin's curve
  g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-60, -170, -140, -60); g.lineTo(-140, 60); g.quadraticCurveTo(-60, 170, -10, 0); g.fillStyle = col(shade(color, -0.1)); g.fill();
  if (detail) finRays(g, finPts, { color: alpha(ink, 0.22), edge: alpha('#ffffff', 0.12), n: 9, width: lw * 0.45 });
  g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-60, -170, -140, -60); g.lineTo(-140, 60); g.quadraticCurveTo(-60, 170, -10, 0); g.strokeStyle = ink; g.lineWidth = lw; g.stroke();
  // head + the huge eye (colossal squid: the biggest eye of any animal)
  g.beginPath(); g.ellipse(-450, 0, 60, 62, 0, 0, TAU); g.fillStyle = col(color); g.fill(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke();
  if (detail) eye(g, -452, -6, 24, { type: 'ring', glow: eyeGlow, ink });
  else if (eyeGlow) { glow(g, -455, -8, 140, eyeGlow, 0.8); circle(g, -455, -8, 22, '#fff5e8'); } else { circle(g, -455, -8, 24, '#f4efe2'); circle(g, -450, -8, 13, ink); circle(g, -445, -13, 4, '#fff'); }
  g.restore();
}
