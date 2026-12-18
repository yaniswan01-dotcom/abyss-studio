// engine/diver.js — the cartoon scuba diver ("you"): black wetsuit, orange fins + piping, silver tank, clear mask.
// Thick capsule limbs with one unified ink outline (outline pass, then fill pass).
//   diver(g, t, { x, y, s, rot, facing, pose, kit })          side / 3-4 view, pose = POSES.x or a blend
//   diverTop(g, t, { x, y, s, rot, spread })                   seen from above, floating on the back
//   diverBack(g, t, { x, y, s, look })                          over-the-shoulder bust from behind
//   humanScale(g, { x, y, h, label })                           small standing silhouette for size comparisons
// Anchor (x, y) = hips. At s = 1 the diver is ~210 units tall standing.
import { E, S, clamp, lerp, ease, key, alpha, mix, shade, circle, rr, text, FONTS } from './core.js';
import { limbShade, shadeShape, contactShadow, blink, envTint, inkFor } from './detail.js';

const TAU = Math.PI * 2;
export const KIT = { suit: '#1d2428', suitFar: '#11171a', trim: '#ff7a1a', fin: '#ff7a1a', finFar: '#c95a12', tank: '#c9d1d5', tankBand: '#2a3034', skin: '#e7b189', hood: '#1d2428', glass: '#9fd6e6', hair: '#9b6b45' };
// outfit presets for land / air / city worlds: diver(g, t, { kit: KITS.explorer, gear: 'none', hat: 'safari' })
export const KITS = {
  scuba: KIT,
  explorer:  { ...KIT, suit: '#b49a6a', suitFar: '#8a744c', trim: '#6b5536', fin: '#4a3424', finFar: '#33241a', hood: '#3d2a1c', gear: 'none', hat: 'safari', hatColor: '#d8c39a' },
  arctic:    { ...KIT, suit: '#d6453a', suitFar: '#9e2f27', trim: '#f4f4f4', fin: '#2a2a2a', finFar: '#1a1a1a', hood: '#2a2a2a', gear: 'none', hat: 'beanie', hatColor: '#f2c21a' },
  city:      { ...KIT, suit: '#3a5f8f', suitFar: '#2a4568', trim: '#f2c21a', fin: '#e9e9e9', finFar: '#b8b8b8', hood: '#2b2018', gear: 'none', hat: null },
  pilot:     { ...KIT, suit: '#5b6b4a', suitFar: '#3f4b33', trim: '#ff7a1a', fin: '#2a2a2a', finFar: '#1a1a1a', hood: '#3d2a1c', gear: 'none', hat: 'cap', hatColor: '#2b3a2a' },
  astronaut: { ...KIT, suit: '#eef1f4', suitFar: '#c3c9d0', trim: '#ff7a1a', fin: '#cfd4da', finFar: '#a8afb7', hood: '#eef1f4', gear: 'pack', hat: 'helmet' },
};
const SEG = { torso: 64, neck: 9, head: 18, upper: 34, fore: 31, thigh: 41, shin: 39, fin: 40 };
const WID = { torso: 32, arm: 13, leg: 17 };

// angles in radians. torso: 0 = upright, +π/2 = lying face-forward (swimming toward facing)
export const POSES = {
  stand:  { torso: 0, head: 0, aN: [0.15, 0.2], aF: [-0.1, 0.25], lN: [0.05, 0.05], lF: [-0.05, 0.08], fN: 0.15, fF: 0.1 },
  tread:  { torso: 0.08, head: 0.05, aN: [1.1, 0.6], aF: [0.9, 0.7], lN: [0.35, 0.6], lF: [-0.25, 0.5], fN: 0.6, fF: 0.5 },
  swim:   { torso: 1.45, head: -0.35, aN: [0.25, 0.3], aF: [0.1, 0.35], lN: [0.12, 0.25], lF: [-0.12, 0.3], fN: 0.25, fF: 0.25 },
  reach:  { torso: 1.2, head: -0.25, aN: [2.6, 0.1], aF: [2.3, 0.2], lN: [0.1, 0.4], lF: [-0.2, 0.3], fN: 0.3, fF: 0.3 },
  floatBack: { torso: -1.45, head: 0.3, aN: [1.4, 0.2], aF: [1.2, 0.3], lN: [0.25, 0.1], lF: [-0.2, 0.15], fN: 0.1, fF: 0.2 },
  scared: { torso: -0.15, head: -0.1, aN: [1.9, 1.2], aF: [1.6, 1.3], lN: [0.6, 1.1], lF: [0.2, 0.9], fN: 0.7, fF: 0.6 },
  sink:   { torso: 0.25, head: 0.25, aN: [-0.6, 0.4], aF: [-0.4, 0.5], lN: [0.25, 0.4], lF: [-0.1, 0.3], fN: 0.4, fF: 0.3 },
  torch:  { torso: 0.15, head: 0.05, aN: [1.45, 0.15], aF: [0.4, 0.6], lN: [0.25, 0.35], lF: [-0.2, 0.3], fN: 0.4, fF: 0.35 },
};
// leg kick cycle on top of any pose (flutter kick). speed in kicks/s
export function kick(pose, t, { amp = 0.32, speed = 1.1, arms = 0 } = {}) {
  const p = JSON.parse(JSON.stringify(pose)); const ph = t * speed * TAU;
  p.lN[0] += Math.sin(ph) * amp; p.lF[0] += Math.sin(ph + Math.PI) * amp; p.lN[1] += (Math.sin(ph - 1) * 0.5 + 0.5) * amp * 0.8; p.lF[1] += (Math.sin(ph + Math.PI - 1) * 0.5 + 0.5) * amp * 0.8;
  p.fN += Math.sin(ph - 0.8) * amp * 0.9; p.fF += Math.sin(ph + Math.PI - 0.8) * amp * 0.9;
  if (arms) { p.aN[0] += Math.sin(ph * 0.5) * arms; p.aF[0] += Math.sin(ph * 0.5 + 1.5) * arms; }
  return p;
}
// tread water: sculling arms + slow scissor legs + gentle bob (returns {pose, bob})
export function tread(t, k = 1) { const p = kick(POSES.tread, t, { amp: 0.28 * k, speed: 0.8, arms: 0.35 * k }); return { pose: p, bob: Math.sin(t * 1.6) * 6 * k }; }
export const posesAt = (t, frames) => key(t, frames.map(([tt, p]) => [tt, typeof p === 'string' ? POSES[p] : p]), ease.inOut);

const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
function joints(p) {
  const up = rot([0, -1], p.torso), down = [-up[0], -up[1]];
  const hip = [0, 0], neck = add(hip, up, SEG.torso), headDir = rot(up, p.head), head = add(neck, headDir, SEG.neck + SEG.head);
  const sh = add(neck, up, -7);
  const arm = (a) => { const d1 = rot(down, -a[0]), e = add(sh, d1, SEG.upper), d2 = rot(d1, -a[1]); return [sh, e, add(e, d2, SEG.fore), d2]; };
  const leg = (l, fa) => { const d1 = rot(down, -l[0]), k = add(hip, d1, SEG.thigh), d2 = rot(d1, l[1]), an = add(k, d2, SEG.shin), d3 = rot(d2, fa); return [hip, k, an, d3]; };
  return { up, hip, neck, head, headDir, aN: arm(p.aN), aF: arm(p.aF), lN: leg(p.lN, p.fN), lF: leg(p.lF, p.fF) };
}
function cap(g, pts, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }
function finShape(g, an, d, len, col, ink, ow) {
  const n = [-d[1], d[0]]; const a1 = add(an, n, 8), a2 = add(an, n, -8), tip = add(an, d, len), b1 = add(tip, n, 15), b2 = add(tip, n, -15);
  g.beginPath(); g.moveTo(...a1); g.lineTo(...b1); g.quadraticCurveTo(...add(tip, d, 6), ...b2); g.lineTo(...a2); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = ink; g.lineWidth = ow; g.stroke();
}

function boot(g, an, d, col, ink, ow) { const fwd = rot(d, -Math.PI / 2); const toe = add(an, fwd, 18), heel = add(an, fwd, -6); cap(g, [add(heel, d, 4), add(toe, d, 6)], 13 + 2 * ow, ink); cap(g, [add(heel, d, 4), add(toe, d, 6)], 13, col); }
function drawHat(g, hat, h, hd, fwd, K, ink, ow) {
  if (!hat) return; const up = [-hd[0], -hd[1]]; const ang = Math.atan2(hd[1], hd[0]) + Math.PI / 2; const c = K.hatColor || '#d8c39a';
  g.save(); g.translate(...h); g.rotate(ang); g.lineWidth = ow; g.strokeStyle = ink; g.fillStyle = c;
  if (hat === 'safari') { g.beginPath(); g.ellipse(0, -12, 30, 6, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -18, 17, 12, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = shade(c, -0.3); g.fillRect(-17, -16, 34, 4); }
  else if (hat === 'beanie') { g.beginPath(); g.arc(0, -4, 19.5, Math.PI * 1.02, -0.02); g.closePath(); g.fill(); g.stroke(); circle(g, 0, -25, 5, shade(c, 0.2)); g.fillStyle = shade(c, -0.2); g.fillRect(-19, -8, 38, 6); }
  else if (hat === 'cap') { g.beginPath(); g.arc(0, -4, 19, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(17, -5, 14, 4, 0, 0, TAU); g.fill(); g.stroke(); }
  else if (hat === 'salakot') { g.beginPath(); g.moveTo(-34, -6); g.quadraticCurveTo(0, -40, 0, -40); g.quadraticCurveTo(0, -40, 34, -6); g.quadraticCurveTo(0, -12, -34, -6); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = alpha(ink, 0.35); g.lineWidth = ow * 0.6; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, -38); g.lineTo(i * 14, -8); g.stroke(); } circle(g, 0, -40, 3, shade(c, -0.3)); }
  else if (hat === 'helmet') { g.restore(); g.save(); g.strokeStyle = ink; g.lineWidth = ow * 1.2; g.fillStyle = alpha('#bfe6ff', 0.28); g.beginPath(); g.arc(...h, 27, 0, TAU); g.fill(); g.stroke(); g.fillStyle = alpha('#ffffff', 0.6); g.beginPath(); g.ellipse(h[0] + fwd[0] * 12 + up[0] * 10, h[1] + fwd[1] * 12 + up[1] * 10, 6, 3, 0.6, 0, TAU); g.fill(); }
  g.restore();
}

export function diver(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 2, s = 1, rot: R = 0, facing = 1, pose = POSES.stand, a = 1, outline = 4.2, silhouette = false, silColor = null, torch = false } = o;
  const K0 = { ...KIT, ...(o.kit || {}) }; const K = o.env ? Object.fromEntries(Object.entries(K0).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? envTint(v, o.env) : v])) : K0;
  const IK = inkFor(o.sceneLight ?? 1); const ink = o.sceneLight != null ? IK.color : S().ink; const J = joints(pose); const ow = outline * (o.sceneLight != null ? IK.k : 1) / s;
  const panels = o.detail !== false && !silhouette;
  const gear = o.gear ?? K.gear ?? 'scuba', feet = o.feet ?? (gear === 'scuba' ? 'fins' : 'boots'), hat = o.hat !== undefined ? o.hat : K.hat;
  const C = (c) => (silhouette ? (silColor || ink) : c);
  // detail: light = direction toward the key light in screen space (e.g. [0.5,-0.85]) -> cel shadow + rim on every part
  const LT = o.light && !silhouette ? (() => { const l = [o.light[0] * facing, o.light[1]], c = Math.cos(-R), sn = Math.sin(-R); return [l[0] * c - l[1] * sn, l[0] * sn + l[1] * c]; })() : null;
  const RIM = o.rim || '#dfeaf2';
  if (o.groundY != null && !silhouette) contactShadow(g, x, o.groundY + 2, 120 * s, 0.45 * a);
  g.save(); g.translate(x, y); g.rotate(R); g.scale(facing * s, s); g.globalAlpha *= a;
  // far limbs
  const limbs = (L, w, col, out, far) => (!out && LT ? limbShade(g, [L[0], L[1], L[2]], w, { base: col, rim: far ? null : alpha(RIM, 0.7), light: LT }) : cap(g, [L[0], L[1], L[2]], w + (out ? 2 * ow : 0), col));
  limbs(J.aF, WID.arm, ink, true); limbs(J.lF, WID.leg, ink, true); limbs(J.aF, WID.arm, C(K.suitFar), false, true); limbs(J.lF, WID.leg, C(K.suitFar), false, true);
  if (feet === 'fins') finShape(g, J.lF[2], J.lF[3], SEG.fin, C(K.finFar), ink, ow); else boot(g, J.lF[2], J.lF[3], C(K.finFar), ink, ow);
  // tank on the back (scuba) or backpack (pack / explorer)
  const up = J.up, back = rot(up, -Math.PI / 2); const t0 = add(add(J.hip, up, 16), back, 17), t1 = add(add(J.neck, up, 4), back, 17);
  if (gear === 'scuba') { cap(g, [t0, t1], 22 + 2 * ow, ink); cap(g, [t0, t1], 22, C(K.tank)); if (!silhouette) { cap(g, [add(t0, up, 10), add(t0, up, 16)], 22, K.tankBand); cap(g, [add(t0, back, -5), add(t1, back, -5)], 4, alpha('#ffffff', 0.45)); }
    circle(g, ...add(t1, up, 8), 6, C(K.tankBand)); }
  else if (gear === 'pack' || o.backpack) { const p0 = add(add(J.hip, up, 22), back, 14), p1 = add(add(J.neck, up, -4), back, 14); cap(g, [p0, p1], 26 + 2 * ow, ink); cap(g, [p0, p1], 26, C(shade(K.suit, -0.15))); }
  // torso + head + near limbs: outline pass then fill pass
  const side = rot(up, Math.PI / 2);
  const torsoPath = (gg) => { const sh = add(J.neck, up, -6), wa = add(J.hip, up, 22), hp = J.hip; const P = [add(sh, side, 19), add(wa, side, 14), add(hp, side, 16), add(hp, side, -16), add(wa, side, -14), add(sh, side, -19)];
    gg.moveTo(...add(P[0], up, 2)); gg.quadraticCurveTo(...add(add(sh, up, 10), side, 4), ...add(P[5], up, 2)); gg.lineTo(...P[4]); gg.quadraticCurveTo(...add(hp, side, -19), ...P[3]); gg.quadraticCurveTo(...add(hp, up, -8), ...P[2]); gg.quadraticCurveTo(...add(hp, side, 19), ...P[1]); gg.closePath(); };
  if (panels) { g.save(); g.beginPath(); torsoPath(g); g.strokeStyle = ink; g.lineWidth = ow * 2; g.lineJoin = 'round'; g.stroke(); g.restore(); } else cap(g, [J.hip, J.neck], WID.torso + 2 * ow, ink);
  circle(g, ...J.head, SEG.head + ow, ink); limbs(J.lN, WID.leg, ink, true); limbs(J.aN, WID.arm, ink, true);
  if (panels) shadeShape(g, torsoPath, { base: C(K.suit), rim: LT ? alpha(RIM, 0.7) : null, light: LT || [0.4, -0.9], shadowW: 9, rimW: 2.5 });
  else if (LT) limbShade(g, [J.hip, J.neck], WID.torso, { base: C(K.suit), rim: alpha(RIM, 0.7), light: LT }); else cap(g, [J.hip, J.neck], WID.torso, C(K.suit));
  limbs(J.lN, WID.leg, C(K.suit));
  if (panels) { // jointed-panel seams: hip, knee, waist (paper cut-out puppet look)
    const seam = (p, d, w) => { const n = rot(d, Math.PI / 2); g.strokeStyle = alpha(ink, 0.55); g.lineWidth = Math.max(1.2, ow * 0.45); g.beginPath(); g.moveTo(...add(p, n, w / 2)); g.quadraticCurveTo(...add(p, d, 3), ...add(p, n, -w / 2)); g.stroke(); };
    const dl = (L) => { const d = [L[1][0] - L[0][0], L[1][1] - L[0][1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; };
    seam(J.lN[1], dl([J.lN[1], J.lN[2]]), WID.leg); seam(add(J.hip, up, 22), up, 26);
  }
  if (!silhouette) { cap(g, [add(J.hip, back, -9), add(J.neck, back, -9)], 3, alpha(K.trim, 0.9)); cap(g, [J.lN[0], J.lN[1]], 3, alpha(K.trim, 0.8)); }
  if (LT) shadeShape(g, (gg) => { gg.moveTo(J.head[0] + SEG.head, J.head[1]); gg.arc(...J.head, SEG.head, 0, TAU); }, { base: C(K.hood), rim: alpha(RIM, 0.7), light: LT, shadowW: 8, rimW: 2.5 }); else circle(g, ...J.head, SEG.head, C(K.hood));
  if (!silhouette && gear !== 'scuba') { // open face + hat (land outfits)
    const hd = J.headDir, fwd = rot(hd, Math.PI / 2), fc = add(J.head, fwd, 6);
    g.save(); g.beginPath(); g.arc(...J.head, SEG.head - 1, 0, TAU); g.clip(); circle(g, ...add(fc, fwd, 4), 15, K.skin); g.restore();
    const eye = add(add(J.head, fwd, 11), hd, 3); const op = o.light ? blink(t, 3.1, o.seed || 0) : 1; g.save(); g.translate(...eye); g.scale(1, Math.max(0.15, op)); circle(g, 0, 0, 2.6, ink); g.restore(); cap(g, [add(add(eye, hd, 6), fwd, -4), add(add(eye, hd, 6), fwd, 3)], 2, alpha(ink, 0.8));
    cap(g, [add(add(J.head, fwd, 12), hd, -7), add(add(J.head, fwd, 16), hd, -6)], 2, alpha(ink, 0.7));
    if (panels) circle(g, ...add(add(J.head, fwd, 9), hd, -4), 4.2, alpha('#e07a6a', 0.45));
    drawHat(g, hat, J.head, hd, fwd, K, ink, ow);
  }
  if (!silhouette && gear === 'scuba') { // face, mask, regulator (facing +x)
    const hd = J.headDir, fwd = rot(hd, Math.PI / 2), fc = add(J.head, fwd, 8);
    g.save(); g.beginPath(); g.arc(...J.head, SEG.head - 1, 0, TAU); g.clip(); circle(g, ...add(fc, fwd, 6), 13, K.skin); g.restore();
    if (panels) circle(g, ...add(add(J.head, fwd, 8), hd, -6), 4, alpha('#e07a6a', 0.45));
    const mc = add(add(J.head, fwd, 13), hd, 3); g.save(); g.translate(...mc); g.rotate(Math.atan2(hd[1], hd[0]) + Math.PI / 2);
    rr(g, -6, -9, 14, 16, 4); g.fillStyle = ink; g.fill(); rr(g, -3, -6.5, 10, 11, 3); g.fillStyle = K.glass; g.fill(); g.fillStyle = alpha('#ffffff', 0.7); g.fillRect(1, -5, 2.5, 4); g.restore();
    g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.arc(...J.head, SEG.head - 2, Math.atan2(fwd[1], fwd[0]) + 0.9, Math.atan2(fwd[1], fwd[0]) + 2.4); g.stroke();
    const rg = add(add(J.head, fwd, 15), hd, -9); circle(g, ...rg, 4.5, ink); cap(g, [rg, add(rg, back, -10), add(t1, up, 6)], 2.5, alpha(ink, 0.9));
  }
  if (feet === 'fins') finShape(g, J.lN[2], J.lN[3], SEG.fin, C(K.fin), ink, ow); else boot(g, J.lN[2], J.lN[3], C(K.fin), ink, ow);
  limbs(J.aN, WID.arm, C(K.suit)); circle(g, ...J.aN[2], 7, C(K.suit));
  if (panels) { const d1 = [J.aN[1][0] - J.aN[0][0], J.aN[1][1] - J.aN[0][1]], l1 = Math.hypot(...d1) || 1, u1 = [d1[0] / l1, d1[1] / l1], n1 = rot(u1, Math.PI / 2);
    const bandC = add(J.aN[0], u1, l1 * 0.55); g.strokeStyle = C(K.trim); g.lineWidth = 5; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...add(bandC, n1, WID.arm / 2 - 1)); g.lineTo(...add(bandC, n1, -WID.arm / 2 + 1)); g.stroke(); g.lineCap = 'round';   // orange arm band
    const d2 = [J.aN[2][0] - J.aN[1][0], J.aN[2][1] - J.aN[1][1]], l2 = Math.hypot(...d2) || 1, u2 = [d2[0] / l2, d2[1] / l2], n2 = rot(u2, Math.PI / 2);
    g.strokeStyle = alpha(ink, 0.55); g.lineWidth = Math.max(1.2, ow * 0.45); g.beginPath(); g.moveTo(...add(J.aN[1], n2, WID.arm / 2)); g.quadraticCurveTo(...add(J.aN[1], u2, 3), ...add(J.aN[1], n2, -WID.arm / 2)); g.stroke(); }   // elbow seam
  g.restore();
  // torch beam origin (world coords) for flashlight(): hand of the near arm
  const hand = J.aN[2], hw = [hand[0] * facing * s, hand[1] * s], c = Math.cos(R), sn = Math.sin(R);
  return { hand: [x + hw[0] * c - hw[1] * sn, y + hw[0] * sn + hw[1] * c], handDir: Math.atan2(J.aN[3][1], J.aN[3][0] * facing) + R, head: [x + J.head[0] * facing * s, y + J.head[1] * s] };
}

// seen from above, floating on the back (spread-eagle "starfish"); breathing + slow drift of the limbs
export function diverTop(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 2, s = 1, rot: R = 0, spread = 1, a = 1, outline = 3 } = o; const K = { ...KIT, ...(o.kit || {}) }; const ink = S().ink, ow = outline / s;
  const sw = Math.sin(t * 0.9) * 0.08;
  g.save(); g.translate(x, y); g.rotate(R); g.scale(s, s); g.globalAlpha *= a;
  const hip = [0, 30], neck = [0, -40], head = [0, -66];
  const arm = (side) => { const a1 = (1.15 + sw) * spread * side; const e = add(neck, rot([0, 1], -a1 - side * 0.9), 36); return [add(neck, [side * 12, 6]), e, add(e, rot([0, 1], -a1 - side * 1.6), 32)]; };
  const leg = (side) => { const a1 = (0.32 - sw * 0.5) * spread * side; const k = add(hip, rot([0, 1], a1), 44), an = add(k, rot([0, 1], a1 * 1.15), 42); return [add(hip, [side * 8, 0]), k, an, rot([0, 1], a1 * 1.2)]; };
  const AL = arm(-1), AR = arm(1), LL = leg(-1), LR = leg(1);
  [AL, AR].forEach(A => cap(g, A, WID.arm + 2 * ow, ink)); [LL, LR].forEach(L => cap(g, L.slice(0, 3), WID.leg + 2 * ow, ink));
  cap(g, [hip, neck], 44 + 2 * ow, ink); circle(g, ...head, 21 + ow, ink);
  [LL, LR].forEach(L => finShape(g, L[2], L[3], 44, K.fin, ink, ow));
  [AL, AR].forEach(A => cap(g, A, WID.arm, K.suit)); [LL, LR].forEach(L => cap(g, L.slice(0, 3), WID.leg, K.suit));
  cap(g, [hip, neck], 44, K.suit); cap(g, [[-14, -32], [-10, 22]], 3, K.trim); cap(g, [[14, -32], [10, 22]], 3, K.trim);
  rr(g, -16, -20, 32, 30, 8); g.fillStyle = shade(K.suit, -0.25); g.fill();
  circle(g, ...head, 21, K.hood); circle(g, head[0], head[1] + 3, 14, K.skin);
  rr(g, -13, head[1] - 6, 26, 13, 5); g.fillStyle = ink; g.fill(); rr(g, -10, head[1] - 4, 20, 9, 4); g.fillStyle = K.glass; g.fill(); g.fillStyle = alpha('#fff', 0.7); g.fillRect(-7, head[1] - 3, 3, 4);
  circle(g, head[0], head[1] + 12, 4, ink);
  g.restore();
}

// over-the-shoulder bust from behind (head + shoulders + tank), anchor = base of the neck. look: -1..1 turns the head
export function diverBack(g, t, o = {}) {
  const { x = E.W / 2, y = E.H * 0.8, s = 1, look = 0, a = 1, outline = 4 } = o; const K = { ...KIT, ...(o.kit || {}) }; const ink = S().ink, ow = outline / s;
  const bob = Math.sin(t * 1.4) * 4;
  g.save(); g.translate(x, y + bob); g.scale(s, s); g.globalAlpha *= a; g.lineJoin = 'round';
  // shoulders / BCD
  g.beginPath(); g.moveTo(-260, 160); g.bezierCurveTo(-250, 20, -150, -10, 0, -12); g.bezierCurveTo(150, -10, 250, 20, 260, 160); g.closePath(); g.fillStyle = K.suit; g.fill(); g.strokeStyle = ink; g.lineWidth = ow; g.stroke();
  // tank
  rr(g, -46, -40, 92, 220, 40); g.fillStyle = K.tank; g.fill(); g.strokeStyle = ink; g.stroke();
  g.fillStyle = K.tankBand; g.fillRect(-46, 40, 92, 22); g.fillStyle = alpha('#fff', 0.45); g.fillRect(-30, -20, 9, 160);
  rr(g, -14, -70, 28, 34, 6); g.fillStyle = shade(K.tank, -0.3); g.fill(); g.strokeStyle = ink; g.stroke();
  // head (back of the hood/hair) with mask strap
  const hx = look * 18; g.beginPath(); g.ellipse(hx, -150, 92, 100, look * 0.08, 0, TAU); g.fillStyle = K.hair; g.fill(); g.strokeStyle = ink; g.lineWidth = ow; g.stroke();
  g.fillStyle = shade(K.hair, -0.18); g.beginPath(); g.ellipse(hx - 20, -175, 50, 55, 0.3, 0, TAU); g.fill();
  g.fillStyle = ink; g.beginPath(); g.ellipse(hx, -150, 94, 15, look * 0.08, 0, TAU); g.fill();
  rr(g, hx - 14, -164, 28, 28, 5); g.fillStyle = '#3a4246'; g.fill();
  g.restore();
}

// small standing figure on an orange base for size comparisons ("YOU"); h = figure height in units
export function humanScale(g, o = {}) {
  const { x = 300, y = E.H * 0.7, h = 180, label = 'YOU', a = 1, color = null, labelSize = 22 } = o; const s = h / 210;
  diver(g, 0, { x, y: y - 82 * s, s, pose: POSES.stand, a, silhouette: !!color, silColor: color, kit: o.kit });
  g.save(); g.globalAlpha *= a; rr(g, x - 26 * s * 1.6, y - 4, 52 * s * 1.6, 10, 4); g.fillStyle = S().ui.you || KIT.trim; g.fill(); g.restore();
  if (label) text(g, label, x, y + 34, { size: labelSize, font: FONTS.info, weight: 700, color: alpha(S().ui.cream, 0.9 * a), spacing: 3 });
}
// walk / run cycle for land worlds (legs + opposite arm swing). Move x by ~90·s units/s (walk) or ~260·s (run).
export function walk(t, { speed = 1.0, run = false } = {}) {
  const ph = t * speed * TAU * (run ? 1.5 : 1), A = run ? 0.75 : 0.45;
  const p = JSON.parse(JSON.stringify(POSES.stand)); p.torso = run ? 0.18 : 0.04;
  p.lN = [Math.sin(ph) * A, 0.15 + Math.max(0, Math.sin(ph - 1.2)) * A * 1.2]; p.lF = [Math.sin(ph + Math.PI) * A, 0.15 + Math.max(0, Math.sin(ph + Math.PI - 1.2)) * A * 1.2];
  p.aN = [Math.sin(ph + Math.PI) * A * 0.8, 0.3 + (run ? 0.9 : 0.2)]; p.aF = [Math.sin(ph) * A * 0.8, 0.3 + (run ? 0.9 : 0.2)]; p.fN = 0; p.fF = 0;
  return { pose: p, bob: -Math.abs(Math.sin(ph)) * (run ? 10 : 4) };
}
