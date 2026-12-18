// Cast for "What If a Carnotaurus Was Born Today?": Carnotaurus (adult + hatchling), culpeo fox, Patagonian steppe set.
import { E, layer, rng, mix, alpha, shade, circle, linGrad, radGrad, glow, lerp } from '/engine/core.js';
import { contactShadow, blink } from '/engine/detail.js';

const TAU = Math.PI * 2;
export const INK = '#2a1a12';
export const PAL = {
  back: '#3d3c33', body: '#6f6b55', belly: '#d8caa2', bump: '#4a4438', horn: '#ece0c2', head: '#a63a2a', stripe: '#2a2a24',
  scute: '#9a937a', leg: '#625e4a', legFar: '#45422f', eye: '#ff8a1e',
};

// stroke + fill the current path in the cut-out style
function ink(g, fill, w = 5) { g.fillStyle = fill; g.fill(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = INK; g.stroke(); }

// tapered limb segment with ink outline
function bone(g, a, b, w1, w2, col, iw = 4.5) {
  const w = w1 + w2; g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = w + iw * 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
}
const LEG = (b) => ({ L1: lerp(150, 105, b), L2: lerp(145, 100, b), L3: lerp(85, 58, b), W: lerp(1.5, 1.15, b) });
export function legHeight(b) { const L1 = lerp(165, 100, b), L2 = lerp(160, 95, b), L3 = lerp(92, 55, b); return L1 * Math.cos(0.45) + L2 * Math.cos(0.55) + L3 * Math.cos(0.25) + 12; }
// leg: hip → knee → ankle → ball of foot → toes (theropod, walks on its toes). ph = walk phase, walking = 0/1
function leg(g, ph, col, b, walking) {
  const { L1, L2, L3, W } = LEG(b);
  const sw = walking ? Math.sin(ph) * 0.42 : 0, lift = walking ? Math.max(0, Math.cos(ph)) : 0;
  const a1 = 0.45 + sw, a2 = -0.55 - lift * 0.5 + sw * 0.4, a3 = 0.25 + lift * 0.6;
  const hip = [0, 0], knee = [hip[0] + Math.sin(a1) * L1, hip[1] + Math.cos(a1) * L1];
  const ank = [knee[0] + Math.sin(a2) * L2, knee[1] + Math.cos(a2) * L2];
  const ball = [ank[0] + Math.sin(a3) * L3, ank[1] + Math.cos(a3) * L3];
  bone(g, ank, ball, 11 * W, 9 * W, col);
  // toes
  g.beginPath(); g.moveTo(ball[0] - 10, ball[1] - 6); g.lineTo(ball[0] + 40 * W, ball[1] + 2); g.lineTo(ball[0] + 36 * W, ball[1] + 10); g.lineTo(ball[0] - 14, ball[1] + 9); g.closePath(); ink(g, col, 4);
  bone(g, knee, ank, 16 * W, 11 * W, col);
  // thigh: the big drumstick muscle
  const mx = knee[0] * 0.45, my = knee[1] * 0.45, ang = Math.atan2(knee[1], knee[0]);
  g.save(); g.translate(mx, my); g.rotate(ang); g.beginPath(); g.ellipse(-L1 * 0.05, 0, L1 * 0.58, 30 * W, 0, 0, TAU); ink(g, col, 5);
  g.beginPath(); g.ellipse(-L1 * 0.1, -14 * W, L1 * 0.35, 12 * W, 0, 0, TAU); g.fillStyle = alpha('#ffffff', 0.08); g.fill(); g.restore();
}

// Carnotaurus v4: heavy chest, thick neck, deep boxy skull with thick brow horns, muscular theropod legs,
// rows of conical osteoderms, scale texture and shading. Reference look: flat panels, thick brown ink.
export function carno(g, t, o = {}) {
  const { x = E.W / 2, y = E.H * 0.8, s = 1, baby = 0, walk = 0, facing = 1, mouth = 0, look = 0, sil = null } = o;
  const b = baby, IW = 7;
  const ph = t * walk * TAU, bob = walk ? Math.abs(Math.sin(ph)) * 7 : Math.sin(t * 1.6) * 2.5;
  const legLen = legHeight(b) + 40;
  const C = sil ? { back: sil, body: sil, belly: sil, horn: sil, leg: sil, legFar: sil, head: sil, scute: sil, stripe: sil } : PAL;
  const inkC = sil || INK;
  const fillInk = (fill, w = IW) => { g.fillStyle = fill; g.fill(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = inkC; g.stroke(); };
  g.save(); g.translate(x, y); g.scale(facing * s, s);
  if (!sil) contactShadow(g, 0, 6, b ? 420 : 780, 0.32, '#3a2a18');
  g.translate(0, -legLen - bob);
  const tl = lerp(1, 0.62, b), tw = Math.sin(t * 1.3) * 6;
  // far leg
  g.save(); g.translate(-34, 20); legR(g, ph + Math.PI, C.legFar, b, walk, inkC, true); g.restore();
  // body: deep chest, thick tail base, short thick neck
  const P = new Path2D();
  P.moveTo(-620 * tl, -84 + tw); P.quadraticCurveTo(-470 * tl, -104 + tw * 0.6, -280 * tl, -128);
  P.quadraticCurveTo(-130, -150, 20, -146); P.quadraticCurveTo(140, -142, 200, -150);
  P.quadraticCurveTo(250, -164, 290, -186); P.lineTo(330, -160);
  P.quadraticCurveTo(346, -96, 300, -30); P.quadraticCurveTo(240, 60, 110, 66);
  P.quadraticCurveTo(0, 72, -80, 38); P.quadraticCurveTo(-170, 0, -280 * tl, -36);
  P.quadraticCurveTo(-460 * tl, -64 + tw * 0.6, -620 * tl, -74 + tw); P.closePath();
  g.fillStyle = C.body; g.fill(P);
  if (!sil) {
    g.save(); g.clip(P);
    const R = rng(11);
    // darker back and countershaded belly
    g.fillStyle = C.back; g.beginPath(); g.moveTo(-660, -80 + tw); g.quadraticCurveTo(-300, -108, -40, -112); g.quadraticCurveTo(170, -112, 360, -150); g.lineTo(360, -240); g.lineTo(-660, -240); g.closePath(); g.fill();
    g.fillStyle = C.belly; g.beginPath(); g.moveTo(-230, 10); g.quadraticCurveTo(40, 54, 190, 26); g.quadraticCurveTo(280, -10, 320, -100); g.lineTo(360, -100); g.lineTo(360, 120); g.lineTo(-230, 120); g.closePath(); g.fill();
    g.fillStyle = alpha('#000000', 0.16); g.beginPath(); g.ellipse(50, 78, 300, 40, 0, 0, TAU); g.fill();
    // red flush on throat and neck
    g.fillStyle = alpha(PAL.head, 0.85); g.beginPath(); g.moveTo(230, -190); g.lineTo(360, -190); g.lineTo(360, -60); g.quadraticCurveTo(290, -90, 230, -190); g.fill();
    // dark stripes across the back and tail
    g.fillStyle = C.stripe; for (let i = 0; i < 10; i++) { const sx = lerp(-540 * tl, 180, i / 9), top = -160; g.beginPath(); g.moveTo(sx - 18, top); g.lineTo(sx + 18, top); g.lineTo(sx + 8 - i, -102 + i); g.lineTo(sx - 14, -106 + i); g.closePath(); g.fill(); }
    // scale texture
    for (let i = 0; i < 260; i++) { const px = lerp(-600 * tl, 330, R()), py = lerp(-170, 70, R()); circle(g, px, py, 1.5 + R() * 2.2, alpha(R() < 0.5 ? '#000000' : '#ffffff', 0.09)); }
    // neck wrinkles
    g.strokeStyle = alpha(INK, 0.35); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(262 + i * 14, -120 + i * 6); g.quadraticCurveTo(276 + i * 14, -96 + i * 6, 268 + i * 14, -70 + i * 8); g.stroke(); }
    // rim light along the top
    g.strokeStyle = alpha('#ffffff', 0.13); g.lineWidth = 10; g.beginPath(); g.moveTo(-600 * tl, -78 + tw); g.quadraticCurveTo(-300, -140, 20, -140); g.quadraticCurveTo(160, -138, 280, -178); g.stroke();
    // three rows of conical osteoderms along the flank (big, then smaller)
    for (let r = 0; r < 3; r++) for (let i = 0; i < 16 - r * 3; i++) {
      const u = i / (15 - r * 3), bx = lerp(-420 * tl + r * 60, 230 - r * 40, u), by = lerp(-92, -124, u) + r * 28 + Math.sin(u * 6) * 3;
      const rr_ = lerp(11, 8, u) * lerp(1, 0.7, b) * [1, 0.78, 0.6][r];
      g.beginPath(); g.moveTo(bx - rr_ * 1.25, by + rr_ * 0.7); g.quadraticCurveTo(bx - rr_ * 0.2, by - rr_ * 1.9, bx + rr_ * 1.25, by + rr_ * 0.7); g.closePath();
      g.fillStyle = C.scute; g.fill(); g.lineWidth = 2.6; g.strokeStyle = alpha(INK, 0.8); g.stroke();
      g.beginPath(); g.moveTo(bx - rr_ * 0.5, by + rr_ * 0.2); g.quadraticCurveTo(bx - rr_ * 0.25, by - rr_ * 0.9, bx, by - rr_ * 0.9); g.lineWidth = 2; g.strokeStyle = alpha('#ffffff', 0.25); g.stroke();
    }
    g.restore();
  }
  g.lineWidth = IW; g.lineJoin = 'round'; g.strokeStyle = inkC; g.stroke(P);
  // tiny arm (Carnotaurus had stubby, near-useless arms)
  g.beginPath(); g.moveTo(250, 6); g.quadraticCurveTo(270, 18, 264, 32); g.lineTo(250, 28); g.quadraticCurveTo(244, 16, 238, 12); fillInk(C.legFar, 4);
  // near leg
  g.save(); g.translate(12, 20); legR(g, ph, C.leg, b, walk, inkC, false); g.restore();
  // head: deep, boxy, blunt snout, thick horns over the eyes
  const hs = lerp(1.2, 2.2, b);
  g.save(); g.translate(296, -164); g.scale(hs, hs); g.rotate(0.1 + look);
  const jaw = mouth * 0.42, sn = lerp(1, 0.74, b), hh = lerp(1, 0.3, b);
  const hz = lerp(1, 0.4, b), hornZ = () => { g.translate(18, -58); g.scale(hz, hz); g.translate(-18, 58); };
  // far horn (peeks out behind)
  g.save(); hornZ(); g.beginPath(); g.moveTo(10, -60); g.quadraticCurveTo(14, -74 - 12 * hh, 34, -82 - 20 * hh); g.quadraticCurveTo(50, -74 - 8 * hh, 46, -58); g.closePath(); fillInk(sil || shade(PAL.horn, -0.28), 5); g.restore();
  // lower jaw: long and shallow
  g.save(); g.translate(-4, 22); g.rotate(jaw);
  g.beginPath(); g.moveTo(-14, -8); g.quadraticCurveTo(50, 16, 114 * sn, 2); g.lineTo(116 * sn, 14); g.quadraticCurveTo(50, 40, -16, 16); g.closePath(); fillInk(C.head, 5);
  if (!sil) { for (let i = 0; i < 7; i++) { const tx = 26 + i * 12.5 * sn; g.beginPath(); g.moveTo(tx, 6 - i * 0.6); g.lineTo(tx + 5, -7 - i * 0.6); g.lineTo(tx + 10, 6 - i * 0.6); g.fillStyle = '#fff8e6'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke(); }
    g.beginPath(); g.moveTo(0, 12); g.quadraticCurveTo(50, 28, 104 * sn, 10); g.lineWidth = 2.5; g.strokeStyle = alpha(INK, 0.4); g.stroke(); }
  g.restore();
  if (mouth > 0.05 && !sil) { g.beginPath(); g.moveTo(4, 18); g.quadraticCurveTo(60, 26, 118 * sn, 16); g.lineTo(114 * sn, 30 + jaw * 60); g.quadraticCurveTo(60, 42 + jaw * 70, 2, 28); g.fillStyle = '#4a1010'; g.fill(); }
  // skull: tall, short, nearly square snout
  const SK = new Path2D(); SK.moveTo(-28, -30); SK.quadraticCurveTo(-18, -70, 30, -74); SK.quadraticCurveTo(90 * sn, -72, 118 * sn, -46);
  SK.quadraticCurveTo(134 * sn, -24, 130 * sn, 4); SK.quadraticCurveTo(128 * sn, 22, 116 * sn, 26); SK.lineTo(14, 30); SK.quadraticCurveTo(-26, 26, -28, -30); SK.closePath();
  g.fillStyle = C.head; g.fill(SK);
  if (!sil) { g.save(); g.clip(SK);
    g.fillStyle = shade(PAL.head, -0.32); g.beginPath(); g.moveTo(-40, -40); g.quadraticCurveTo(60, -54, 150, -36); g.lineTo(150, -100); g.lineTo(-40, -100); g.closePath(); g.fill();
    g.fillStyle = alpha('#000000', 0.2); g.beginPath(); g.moveTo(-40, 30); g.quadraticCurveTo(40, 10, 150, 18); g.lineTo(150, 40); g.lineTo(-40, 40); g.closePath(); g.fill();
    // antorbital opening and rough, bumpy skin
    g.beginPath(); g.ellipse(80 * sn, -18, 16 * sn, 10, -0.2, 0, TAU); g.fillStyle = alpha('#000000', 0.22); g.fill();
    const R = rng(5); for (let i = 0; i < 26; i++) circle(g, lerp(-10, 120 * sn, R()), lerp(-66, 10, R()), 2 + R() * 3, alpha('#000000', 0.15));
    g.restore(); }
  g.lineWidth = 6; g.strokeStyle = inkC; g.stroke(SK);
  if (!sil) {
    circle(g, 120 * sn, -30, 5, INK); // nostril
    for (let i = 0; i < 8; i++) { const tx = 18 + i * 12.5 * sn; g.beginPath(); g.moveTo(tx, 28 - i * 0.5); g.lineTo(tx + 6, 44 - i * 0.6); g.lineTo(tx + 12, 28 - i * 0.5); g.fillStyle = '#fff8e6'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); }
  }
  // near horn: thick cone above the eye, flaring up and back
  g.save(); hornZ();
  g.beginPath(); g.moveTo(-10, -58); g.quadraticCurveTo(-30, -74 - 10 * hh, -44, -86 - 22 * hh); g.quadraticCurveTo(-10, -98 - 18 * hh, 22, -82 - 8 * hh); g.quadraticCurveTo(44, -72, 44, -60); g.closePath(); fillInk(C.horn, 6);
  if (!sil) {
    g.beginPath(); g.moveTo(-44, -86 - 22 * hh); g.lineTo(-30, -86 - 14 * hh); g.lineTo(-26, -90 - 20 * hh); g.closePath(); g.fillStyle = '#3a2a20'; g.fill();
    g.strokeStyle = alpha(INK, 0.45); g.lineWidth = 2.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-6 + i * 12, -62 - i * 2); g.quadraticCurveTo(-10 + i * 10, -76 - 6 * hh, -22 + i * 10, -84 - 10 * hh); g.stroke(); }
    g.beginPath(); g.moveTo(14, -70); g.quadraticCurveTo(28, -78, 40, -64); g.lineWidth = 4; g.strokeStyle = alpha('#ffffff', 0.35); g.stroke();
  }
  g.restore();
  if (!sil) {
    // narrow, mean eye under a heavy brow ridge
    const op = blink(t, 3.4, 2), er = lerp(8, 12, b);
    g.save(); g.translate(40, -36); g.scale(1, Math.max(0.08, op));
    const ex = lerp(1.3, 1.05, b), ey = lerp(0.8, 1.05, b), pw = lerp(0.22, 0.5, b), py = lerp(0.75, 0.55, b);
    g.beginPath(); g.ellipse(0, 0, er * ex + 3, er * ey + 3, -0.1, 0, TAU); g.fillStyle = INK; g.fill();
    g.beginPath(); g.ellipse(0, 0, er * ex, er * ey, -0.1, 0, TAU); g.fillStyle = b > 0.5 ? '#ffc928' : PAL.eye; g.fill();
    g.beginPath(); g.ellipse(2, 0, er * pw, er * py, 0, 0, TAU); g.fillStyle = '#120804'; g.fill(); circle(g, -2, -er * 0.35, er * lerp(0.18, 0.28, b), '#fff');
    g.restore();
    if (b < 0.5) { g.beginPath(); g.moveTo(16, -56); g.lineTo(44, -46); g.lineTo(68, -54); g.lineTo(64, -42); g.lineTo(42, -34); g.lineTo(16, -46); g.closePath(); g.fillStyle = INK; g.fill(); } else { g.beginPath(); g.moveTo(24, -56); g.quadraticCurveTo(42, -62, 58, -52); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  }
  g.restore();
  g.restore();
}
// muscular theropod leg: big drumstick thigh, calf bulge, long metatarsus, three clawed toes
function legR(g, ph, col, b, walking, inkC = INK, far = false) {
  const L1 = lerp(165, 100, b), L2 = lerp(160, 95, b), L3 = lerp(92, 55, b), W = lerp(1.45, 1.25, b);
  const sw = walking ? Math.sin(ph) * 0.42 : 0, lift = walking ? Math.max(0, Math.cos(ph)) : 0;
  const a1 = 0.45 + sw, a2 = -0.55 - lift * 0.5 + sw * 0.4, a3 = 0.25 + lift * 0.6;
  const knee = [Math.sin(a1) * L1, Math.cos(a1) * L1], ank = [knee[0] + Math.sin(a2) * L2, knee[1] + Math.cos(a2) * L2], ball = [ank[0] + Math.sin(a3) * L3, ank[1] + Math.cos(a3) * L3];
  const det = inkC === INK;
  const out = (w = 6) => { g.fillStyle = col; g.fill(); g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = inkC; g.stroke(); };
  // segment shape in its own frame: p→q, widths w0 (top) → w1 (bottom), with a bulge on the back side
  const limb = (p, q, w0, w1, bulge) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]));
    g.beginPath(); g.moveTo(-w0 * 0.3, -w0); g.quadraticCurveTo(L * 0.4, -w0 - bulge, L + w1 * 0.3, -w1);
    g.quadraticCurveTo(L + w1 * 1.1, 0, L + w1 * 0.3, w1); g.quadraticCurveTo(L * 0.5, w0 * 0.9, -w0 * 0.3, w0);
    g.quadraticCurveTo(-w0 * 1.2, 0, -w0 * 0.3, -w0); out(6);
    if (det) { g.beginPath(); g.moveTo(L * 0.1, -w0 * 0.55); g.quadraticCurveTo(L * 0.45, -w0 * 0.75 - bulge * 0.6, L * 0.85, -w1 * 0.5); g.lineWidth = 4; g.strokeStyle = alpha('#ffffff', 0.12); g.stroke(); }
    g.restore();
  };
  // toes: far toe, middle toe, inner toe, each with a dark claw
  const toe = (dx, len, dy, ang) => {
    g.save(); g.translate(ball[0] + dx, ball[1] + dy); g.rotate(ang);
    g.beginPath(); g.moveTo(-8, -9 * W); g.quadraticCurveTo(len * 0.5, -10 * W, len, -4 * W); g.lineTo(len, 6 * W); g.quadraticCurveTo(len * 0.5, 9 * W, -8, 9 * W); g.closePath(); out(5);
    g.beginPath(); g.moveTo(len - 2, -5 * W); g.quadraticCurveTo(len + 18 * W, -4 * W, len + 22 * W, 8 * W); g.lineTo(len - 2, 6 * W); g.closePath(); g.fillStyle = inkC === INK ? '#3a2a20' : inkC; g.fill(); g.lineWidth = 3; g.strokeStyle = inkC; g.stroke();
    g.restore();
  };
  toe(-6, 30 * W, 2, -0.25);
  limb(ank, ball, 13 * W, 10 * W, 1);
  toe(0, 42 * W, 6, 0.05);
  toe(4, 34 * W, 9, 0.28);
  limb(knee, ank, 24 * W, 13 * W, 9 * W);
  // thigh: a big drumstick rising into the hip; the top edge is not inked so it blends into the body
  const [kx, ky] = knee, TW = W / 1.45;
  const T = new Path2D(); T.moveTo(-110 * TW, -50 * TW); T.quadraticCurveTo(-10, -120 * TW, 96 * TW, -60 * TW);
  T.bezierCurveTo(kx + 62 * TW, ky - 118, kx + 34 * TW, ky - 40, kx + 26 * TW, ky - 2); T.quadraticCurveTo(kx + 16, ky + 30 * TW, kx - 20, ky + 20);
  T.bezierCurveTo(-10 * TW, ky + 6, -126 * TW, 46 * TW, -110 * TW, -50 * TW); T.closePath();
  g.fillStyle = col; g.fill(T);
  if (det) { g.save(); g.clip(T);
    g.fillStyle = alpha('#000000', 0.2); g.beginPath(); g.ellipse(kx * 0.2, ky + 10, 140, 50, -0.5, 0, TAU); g.fill();
    g.fillStyle = alpha('#ffffff', far ? 0.05 : 0.11); g.beginPath(); g.ellipse(20, -46 * TW, 70, 18, 0.5, 0, TAU); g.fill();
    g.restore();
    g.beginPath(); g.moveTo(-20, 10); g.quadraticCurveTo(kx * 0.5, ky * 0.4 + 20, kx - 10, ky - 6); g.lineWidth = 3; g.strokeStyle = alpha(INK, 0.35); g.stroke(); }
  g.beginPath(); g.moveTo(96 * TW, -60 * TW); g.bezierCurveTo(kx + 62 * TW, ky - 118, kx + 34 * TW, ky - 40, kx + 26 * TW, ky - 2); g.quadraticCurveTo(kx + 16, ky + 30 * TW, kx - 20, ky + 20);
  g.bezierCurveTo(-10 * TW, ky + 6, -126 * TW, 46 * TW, -110 * TW, -50 * TW); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = inkC; g.stroke();
}

// egg shell halves for the hatching beat
export function eggShell(g, x, y, s = 1, crack = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  contactShadow(g, 0, 4, 170, 0.35, '#3a2a18');
  g.beginPath(); g.moveTo(-62, -40); for (let i = 0; i <= 8; i++) g.lineTo(-62 + i * 15.5, -40 + (i % 2 ? -14 : 6) * crack);
  g.quadraticCurveTo(70, 10, 40, 4); g.quadraticCurveTo(0, 14, -40, 4); g.quadraticCurveTo(-70, -10, -62, -40); g.closePath(); ink(g, '#efe6d2', 4);
  [[-30, -14], [12, -22], [34, -8]].forEach(([a, c]) => circle(g, a, c, 5, '#cbbd9e'));
  g.restore();
  // loose top piece
  g.save(); g.translate(x + 120 * s, y - 6 * s); g.rotate(0.5); g.scale(s, s);
  g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(0, -56, 40, 0); for (let i = 0; i <= 5; i++) g.lineTo(40 - i * 16, i % 2 ? 10 : 0); g.closePath(); ink(g, '#efe6d2', 4);
  g.restore();
}

// culpeo fox, sitting, watching. o: x, y ground, s, facing (-1 = looks left)
export function fox(g, t, o = {}) {
  const { x, y, s = 1, facing = -1, notch = false, tilt = 0 } = o;
  g.save(); g.translate(x, y); g.scale(facing * s, s);
  contactShadow(g, 0, 4, 200, 0.3, '#3a2a18');
  const fur = '#b8743e', grey = '#8a8378', cream = '#f1e3c6';
  // tail
  g.beginPath(); g.moveTo(-40, -10); g.quadraticCurveTo(-120, -10 + Math.sin(t * 2) * 6, -110, -60); g.quadraticCurveTo(-80, -30, -30, -34); g.closePath(); ink(g, grey, 4);
  g.beginPath(); g.moveTo(-104, -40); g.quadraticCurveTo(-118, -50, -110, -60); g.quadraticCurveTo(-98, -52, -96, -44); g.closePath(); ink(g, '#2a2420', 3);
  // body sitting
  g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(-60, -80, -10, -110); g.quadraticCurveTo(34, -120, 40, -70); g.quadraticCurveTo(46, -20, 30, 0); g.closePath(); ink(g, grey, 4);
  g.beginPath(); g.moveTo(14, -96); g.quadraticCurveTo(40, -60, 26, -6); g.lineTo(8, -6); g.quadraticCurveTo(14, -50, 0, -92); g.closePath(); g.fillStyle = cream; g.fill();
  // front legs
  g.beginPath(); g.moveTo(10, -40); g.lineTo(14, 0); g.lineTo(28, 0); g.lineTo(26, -44); g.closePath(); ink(g, fur, 3.5);
  // head
  g.save(); g.translate(10, -118); g.rotate(tilt + Math.sin(t * 0.9) * 0.04);
  g.beginPath(); g.moveTo(-26, 4); g.quadraticCurveTo(-24, -30, 6, -30); g.quadraticCurveTo(30, -26, 62, -2); g.quadraticCurveTo(30, 16, 0, 16); g.quadraticCurveTo(-22, 16, -26, 4); g.closePath(); ink(g, fur, 4);
  g.beginPath(); g.moveTo(20, 6); g.quadraticCurveTo(44, 8, 60, -1); g.quadraticCurveTo(40, 16, 18, 14); g.closePath(); g.fillStyle = cream; g.fill();
  circle(g, 62, -2, 5, '#1a1410');
  // ears (one notched later in the story)
  const ear = (ex, h, n) => { g.beginPath(); g.moveTo(ex - 12, -22); g.lineTo(ex - 4, -22 - h); if (n) { g.lineTo(ex + 2, -22 - h * 0.62); g.lineTo(ex + 6, -22 - h * 0.78); } g.lineTo(ex + 12, -22); g.closePath(); ink(g, fur, 3.5); };
  ear(-14, 34, false); ear(4, 38, notch);
  const op = blink(t, 2.7, 5); g.save(); g.translate(24, -10); g.scale(1, op); circle(g, 0, 0, 5, '#1a1410'); circle(g, -1.5, -1.5, 1.6, '#fff'); g.restore();
  g.restore();
  g.restore();
}

// Patagonian steppe: pale sky with long wind clouds, flat-topped mesas, dry grass, round grey-green shrubs
export function steppe(g, t, cam = {}, o = {}) {
  const GY = o.GY ?? E.H * 0.8;
  layer(g, cam, 0.05, g => {
    g.fillStyle = linGrad(g, 0, -E.H * 0.2, 0, GY, ['#7fb0d6', '#b9d4e6', '#efe4cf']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    glow(g, E.W * 0.78, E.H * 0.18, 260, '#fff3d0', 0.5);
    g.fillStyle = alpha('#ffffff', 0.75);
    [[0.1, 0.16, 520], [0.55, 0.1, 680], [0.3, 0.28, 420], [0.85, 0.3, 360]].forEach(([u, v, w], i) => {
      const cx = E.W * u + t * (14 + i * 4); g.beginPath(); g.ellipse(cx, E.H * v, w / 2, 16, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(cx + w * 0.12, E.H * v - 12, w / 3.2, 14, 0, 0, TAU); g.fill();
    });
  });
  const mesa = (x0, w, h, col) => { g.beginPath(); g.moveTo(x0 - 60, GY); g.lineTo(x0, GY - h); g.lineTo(x0 + w, GY - h - 6); g.lineTo(x0 + w + 70, GY); g.closePath(); g.fillStyle = col; g.fill(); g.fillStyle = alpha('#ffffff', 0.1); g.fillRect(x0, GY - h, w, 8); };
  layer(g, cam, 0.15, g => { [[-200, 900, 300], [800, 1100, 250], [1800, 700, 320]].forEach(([a, w, h]) => mesa(a, w, h - 60, '#a99bb5')); });
  layer(g, cam, 0.3, g => { [[100, 600, 150], [1000, 700, 120]].forEach(([a, w, h]) => mesa(a, w, h, '#8d7f98')); g.fillStyle = alpha('#efe4cf', 0.35); g.fillRect(-E.W, GY - 70, E.W * 3, 70); });
  layer(g, cam, 0.6, g => {
    g.fillStyle = '#cdb98a'; g.fillRect(-E.W, GY - 40, E.W * 3, E.H);
    const R = rng(11); for (let i = 0; i < 26; i++) { const sx = -300 + R() * 2600, sy = GY - 30 + R() * 20, r = 18 + R() * 22; g.beginPath(); g.ellipse(sx, sy, r * 1.3, r, 0, Math.PI, TAU); g.closePath(); g.fillStyle = '#8f9a6e'; g.fill(); circle(g, sx - r * 0.3, sy - r * 0.45, r * 0.35, '#a8b283'); }
  });
  layer(g, cam, 1, g => {
    g.fillStyle = linGrad(g, 0, GY - 20, 0, E.H, ['#d8c393', '#c4a874']); g.fillRect(-E.W, GY - 20, E.W * 3, E.H);
    const R = rng(4); g.strokeStyle = '#a88f5c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < 220; i++) { const gx = -200 + R() * 2400, gy = GY - 10 + R() * (E.H - GY), h = 14 + R() * 26, sw = Math.sin(t * 2.2 + gx * 0.01) * 7; g.moveTo(gx, gy); g.quadraticCurveTo(gx + sw * 0.5, gy - h * 0.6, gx + sw, gy - h); }
    g.stroke();
    const R2 = rng(21); for (let i = 0; i < 5; i++) { const sx = R2() * E.W * 1.2, sy = GY + 30 + R2() * 60, r = 34 + R2() * 30; g.beginPath(); g.ellipse(sx, sy, r * 1.3, r, 0, Math.PI, TAU); g.closePath(); ink(g, '#7d8a5e', 4); g.beginPath(); g.ellipse(sx - r * 0.3, sy - r * 0.45, r * 0.5, r * 0.3, 0, 0, TAU); g.fillStyle = '#97a274'; g.fill(); }
  });
  // wind dust
  layer(g, cam, 1.1, g => { const R = rng(9); for (let i = 0; i < 40; i++) { const px = ((R() * E.W * 1.4 + t * (140 + R() * 80)) % (E.W * 1.4)) - E.W * 0.2, py = E.H * (0.4 + R() * 0.55); g.strokeStyle = alpha('#fff8e8', 0.35); g.lineWidth = 1.5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 24, py - 2); g.stroke(); } });
  return { GY };
}

// ---------- extra cast (reference look: flat fills, thick brown ink) ----------
const inkP = (g, fill, w = 6) => { g.fillStyle = fill; g.fill(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };

// stick-figure human: white round head, big eyes, hat. o: pose 'stand'|'hammer'|'walk'|'point', hat 'farmer'|'hiker'|null, look -1/1
export function human(g, t, o = {}) {
  const { x, y, s = 1, pose = 'stand', hat = 'farmer', look = 1, walk = 0 } = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  contactShadow(g, 0, 2, 120, 0.3, '#3a2a18');
  const ph = t * walk * TAU, sw = walk ? Math.sin(ph) * 0.45 : 0;
  const W_ = 9, hipY = -95, neckY = -175;
  const limb = (pts) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = W_ + 8; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(p => g.lineTo(...p)); g.stroke(); g.strokeStyle = '#f7f3ea'; g.lineWidth = W_; g.stroke(); };
  limb([[0, hipY], [Math.sin(sw) * 40, -4]]); limb([[0, hipY], [-Math.sin(sw) * 40, -4]]);
  // body
  g.beginPath(); g.moveTo(-18, neckY + 6); g.quadraticCurveTo(-24, hipY + 10, -14, hipY + 8); g.lineTo(14, hipY + 8); g.quadraticCurveTo(24, hipY + 10, 18, neckY + 6); g.closePath(); inkP(g, '#f7f3ea', 6);
  // arms
  if (pose === 'hammer') { const k = Math.abs(Math.sin(t * 5)); limb([[8, neckY + 20], [46 * look, neckY + 10 - 50 * k]]); g.save(); g.translate(46 * look, neckY + 10 - 50 * k); g.rotate(-0.4 + k * 0.9); g.fillStyle = '#7a5a3a'; g.fillRect(-4, -6, 8, 40); g.fillStyle = '#4a4a50'; g.fillRect(-14, -14, 28, 12); g.restore(); limb([[-8, neckY + 20], [-30 * look, hipY + 10]]); }
  else if (pose === 'point') { limb([[8, neckY + 20], [70 * look, neckY - 10]]); limb([[-8, neckY + 20], [-24 * look, hipY + 10]]); }
  else { limb([[8, neckY + 20], [28 + Math.sin(-sw) * 20, hipY + 8]]); limb([[-8, neckY + 20], [-28 + Math.sin(sw) * 20, hipY + 8]]); }
  // head
  g.save(); g.translate(0, neckY - 40);
  g.beginPath(); g.arc(0, 0, 40, 0, TAU); inkP(g, '#f7f3ea', 6);
  const op = blink(t, 3.6, 1); [-14, 14].forEach(ex => { g.save(); g.translate(ex + look * 6, -2); g.scale(1, Math.max(0.1, op)); circle(g, 0, 0, 10, '#fff'); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); circle(g, look * 3, 1, 5, '#1a120c'); g.restore(); });
  if (hat === 'farmer') { g.beginPath(); g.ellipse(0, -26, 62, 12, 0, 0, TAU); inkP(g, '#c9a46a', 5); g.beginPath(); g.moveTo(-32, -28); g.quadraticCurveTo(-30, -66, 0, -66); g.quadraticCurveTo(30, -66, 32, -28); g.closePath(); inkP(g, '#c9a46a', 5); g.fillStyle = '#7a4a2a'; g.fillRect(-31, -40, 62, 9); }
  if (hat === 'hiker') { g.beginPath(); g.moveTo(-38, -16); g.quadraticCurveTo(-36, -56, 0, -56); g.quadraticCurveTo(36, -56, 38, -16); g.closePath(); inkP(g, '#d34a3a', 5); g.beginPath(); g.ellipse(look * 30, -16, 30, 7, 0, 0, TAU); inkP(g, '#d34a3a', 4); }
  g.restore();
  g.restore();
}

// fence: posts + wire across the frame
export function fence(g, t, o = {}) {
  const { x0 = -100, x1 = E.W + 100, y, gap = 220, h = 120, sag = 8 } = o;
  for (let w = 0; w < 3; w++) { g.beginPath(); for (let x = x0; x <= x1; x += 20) { const k = ((x - x0) % gap) / gap; g.lineTo(x, y - h * (0.35 + w * 0.25) + Math.sin(k * Math.PI) * sag + Math.sin(t * 3 + x * 0.01) * 1.5); } g.lineWidth = 3; g.strokeStyle = '#5a4a3a'; g.stroke(); }
  for (let x = x0; x <= x1; x += gap) { g.beginPath(); g.moveTo(x - 7, y + 6); g.lineTo(x - 6, y - h); g.lineTo(x + 6, y - h - 4); g.lineTo(x + 7, y + 6); g.closePath(); inkP(g, '#8a6a48', 4); }
}

// sheep: woolly cloud + dark face
export function sheep(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, seed = 0 } = o; const chew = Math.sin(t * 6 + seed) * 2;
  g.save(); g.translate(x, y); g.scale(facing * s, s); contactShadow(g, 0, 2, 150, 0.3, '#3a2a18');
  [[-30, 0], [30, 0], [-28, 0], [26, 0]].forEach(([lx], i) => { g.beginPath(); g.roundRect(lx - 6 + (i > 1 ? 10 : 0), -40, 12, 42, 5); inkP(g, i > 1 ? '#3a2e28' : '#2a201c', 3); });
  g.beginPath(); [[-40, -60, 26], [-14, -74, 28], [14, -72, 28], [40, -58, 24], [26, -42, 24], [-26, -42, 24], [0, -46, 26]].forEach(([cx, cy, r]) => { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, TAU); }); inkP(g, '#f4efe4', 5);
  g.fillStyle = '#f4efe4'; g.beginPath(); g.ellipse(0, -58, 52, 26, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(58, -66 + chew, 18, 24, 0.3, 0, TAU); inkP(g, '#2a201c', 4);
  g.beginPath(); g.ellipse(44, -82, 12, 6, -0.6, 0, TAU); inkP(g, '#2a201c', 3);
  circle(g, 62, -72 + chew, 4, '#fff'); circle(g, 63, -72 + chew, 2, '#000');
  g.restore();
}

// guanaco: tan llama-like, cream belly, long neck. o.graze 0..1 lowers the head
export function guanaco(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, graze = 0, walk = 0, seed = 0 } = o;
  const tan = '#c98b4e', cream = '#f2e2c4';
  g.save(); g.translate(x, y); g.scale(facing * s, s); contactShadow(g, 0, 2, 200, 0.3, '#3a2a18');
  const ph = t * walk * TAU;
  [[-56, 0], [-40, Math.PI], [44, Math.PI], [60, 0]].forEach(([lx, o2]) => { const a = walk ? Math.sin(ph + o2) * 0.35 : 0; g.save(); g.translate(lx, -120); g.rotate(a); g.beginPath(); g.roundRect(-7, 0, 14, 122, 6); inkP(g, tan, 4); g.restore(); });
  g.beginPath(); g.ellipse(0, -140, 86, 44, 0, 0, TAU); inkP(g, tan, 6);
  g.save(); g.beginPath(); g.ellipse(0, -140, 86, 44, 0, 0, TAU); g.clip(); g.fillStyle = cream; g.fillRect(-90, -124, 180, 40); g.restore(); g.beginPath(); g.ellipse(0, -140, 86, 44, 0, 0, TAU); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(-84, -150); g.quadraticCurveTo(-110, -150, -104, -120); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#8a5a30'; g.stroke();
  const na = lerp(-0.15, 2.25, graze) + Math.sin(t * 2 + seed) * 0.03;
  g.save(); g.translate(62, -160); g.rotate(na);
  g.beginPath(); g.moveTo(-14, 10); g.lineTo(-10, -110); g.lineTo(14, -112); g.lineTo(18, 10); g.closePath(); inkP(g, tan, 5);
  g.save(); g.translate(2, -122); g.beginPath(); g.ellipse(14, 0, 34, 20, 0.15, 0, TAU); inkP(g, tan, 5);
  g.beginPath(); g.ellipse(32, 6, 16, 11, 0.2, 0, TAU); g.fillStyle = '#5a4030'; g.fill();
  [[-8, -24], [6, -26]].forEach(([ex, ey]) => { g.beginPath(); g.ellipse(ex, ey, 6, 14, -0.2, 0, TAU); inkP(g, tan, 3); });
  circle(g, 12, -4, 5, '#1a120c'); circle(g, 11, -6, 1.6, '#fff'); g.restore();
  g.restore();
  g.restore();
}

// fox trotting (side view). notch flag notches one ear.
export function foxTrot(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, speed = 2.2, notch = false } = o;
  const fur = '#b8743e', grey = '#8a8378', cream = '#f1e3c6', ph = t * speed * TAU;
  g.save(); g.translate(x, y); g.scale(facing * s, s); contactShadow(g, 0, 2, 220, 0.3, '#3a2a18');
  const bob = Math.abs(Math.sin(ph)) * 5; g.translate(0, -bob);
  [[-50, 0], [-36, Math.PI], [40, Math.PI], [54, 0]].forEach(([lx, o2]) => { g.save(); g.translate(lx, -62); g.rotate(Math.sin(ph + o2) * 0.5); g.beginPath(); g.roundRect(-6, 0, 12, 64, 5); inkP(g, fur, 3.5); circle(g, 0, 62, 6, '#2a2420'); g.restore(); });
  g.beginPath(); g.moveTo(-70, -84); g.quadraticCurveTo(-150, -96 + Math.sin(ph) * 6, -168, -70); g.quadraticCurveTo(-130, -64, -70, -66); g.closePath(); inkP(g, grey, 4);
  g.beginPath(); g.moveTo(-166, -72); g.quadraticCurveTo(-176, -80, -168, -88); g.quadraticCurveTo(-150, -86, -152, -74); g.closePath(); inkP(g, '#2a2420', 3);
  g.beginPath(); g.ellipse(0, -84, 78, 30, 0, 0, TAU); inkP(g, grey, 5);
  g.beginPath(); g.ellipse(30, -70, 44, 12, 0, 0, Math.PI); g.fillStyle = cream; g.fill();
  g.save(); g.translate(78, -104);
  g.beginPath(); g.moveTo(-26, 10); g.quadraticCurveTo(-24, -24, 6, -24); g.quadraticCurveTo(30, -20, 64, 4); g.quadraticCurveTo(30, 20, 0, 18); g.quadraticCurveTo(-22, 18, -26, 10); g.closePath(); inkP(g, fur, 4.5);
  g.beginPath(); g.moveTo(20, 10); g.quadraticCurveTo(44, 12, 62, 5); g.quadraticCurveTo(40, 20, 18, 18); g.closePath(); g.fillStyle = cream; g.fill();
  circle(g, 64, 4, 5.5, '#1a1410');
  const ear = (ex, h, n) => { g.beginPath(); g.moveTo(ex - 12, -18); g.lineTo(ex - 4, -18 - h); if (n) { g.lineTo(ex + 1, -18 - h * 0.6); g.lineTo(ex + 6, -18 - h * 0.8); } g.lineTo(ex + 12, -18); g.closePath(); inkP(g, fur, 4); };
  ear(-16, 32, false); ear(2, 36, notch);
  const op = blink(t, 2.7, 5); g.save(); g.translate(24, -4); g.scale(1, Math.max(0.1, op)); circle(g, 0, 0, 5.5, '#1a1410'); circle(g, -1.5, -1.5, 1.8, '#fff'); g.restore();
  g.restore();
  g.restore();
}

// South America map with a pin (reference: flat map, blue sea, pin + place label)
const SA = [[0.30,0],[0.45,0.02],[0.60,0.06],[0.68,0.10],[0.80,0.18],[0.98,0.30],[1,0.34],[0.92,0.45],[0.85,0.55],[0.78,0.60],[0.68,0.66],[0.60,0.72],[0.53,0.75],[0.50,0.79],[0.47,0.82],[0.43,0.86],[0.41,0.92],[0.37,0.98],[0.33,1],[0.30,0.96],[0.28,0.85],[0.26,0.70],[0.24,0.55],[0.22,0.40],[0.12,0.30],[0.02,0.22],[0.06,0.14],[0.15,0.08],[0.22,0.03]];
export function mapSA(g, t, o = {}) {
  const { h = 900, pin = 1, z = 1, focus = 0 } = o; const w = h * 0.62; const fx = (0.40 - 0.5) * w, fy = (0.845 - 0.5) * h; const cx = (o.cx ?? E.W / 2) - fx * z * focus, cy = (o.cy ?? E.H / 2) - fy * z * focus;
  g.fillStyle = '#4f8fbf'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  g.strokeStyle = alpha('#ffffff', 0.12); g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); for (let x = -200; x < E.W + 200; x += 30) g.lineTo(x, i * 130 + 40 + Math.sin(x * 0.01 + t + i) * 6); g.stroke(); }
  g.save(); g.translate(cx, cy); g.scale(z, z);
  g.beginPath(); SA.forEach(([u, v], i) => { const px = (u - 0.5) * w, py = (v - 0.5) * h; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); inkP(g, '#e8d29c', 7);
  g.save(); g.clip(); g.fillStyle = '#a9b878'; g.beginPath(); g.ellipse(w * 0.05, -h * 0.18, w * 0.42, h * 0.22, 0, 0, TAU); g.fill(); g.restore();
  // Argentina highlight
  g.save(); g.beginPath(); SA.forEach(([u, v], i) => { const px = (u - 0.5) * w, py = (v - 0.5) * h; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); g.clip();
  g.beginPath(); g.moveTo(-0.24 * w, 0.06 * h); g.lineTo(0.08 * w, 0.06 * h); g.lineTo(0.06 * w, 0.24 * h); g.lineTo(-0.02 * w, 0.27 * h); g.lineTo(-0.1 * w, 0.52 * h); g.lineTo(-0.3 * w, 0.52 * h); g.closePath(); g.fillStyle = '#f0b868'; g.fill(); g.lineWidth = 3; g.setLineDash([10, 8]); g.strokeStyle = alpha(INK, 0.6); g.stroke(); g.setLineDash([]); g.restore();
  // pin at Chubut
  const px = (0.40 - 0.5) * w, py = (0.845 - 0.5) * h, k = ease_out(pin);
  if (pin > 0) { g.save(); g.translate(px, py - (1 - k) * 80); g.globalAlpha = Math.min(1, pin * 2);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, -40, -34, -70, 0, -76); g.bezierCurveTo(34, -70, 30, -40, 0, 0); inkP(g, '#e0453a', 6); circle(g, 0, -50, 10, '#fff'); g.restore(); }
  g.restore();
  return { pinX: cx + px * z, pinY: cy + py * z };
}
const ease_out = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);

// side-view car / pickup silhouettes for size boards
export function car(g, x, y, len, o = {}) {
  const { col = '#5b8fb9', pickup = false } = o; const h = len * 0.32;
  g.save(); g.translate(x, y);
  g.beginPath(); g.moveTo(0, -h * 0.25); g.lineTo(0, -h * 0.6); g.lineTo(len * (pickup ? 0.08 : 0.18), -h * 0.62);
  if (pickup) { g.lineTo(len * 0.3, -h); g.lineTo(len * 0.52, -h); g.lineTo(len * 0.56, -h * 0.62); g.lineTo(len, -h * 0.62); }
  else { g.lineTo(len * 0.32, -h); g.lineTo(len * 0.68, -h); g.lineTo(len * 0.84, -h * 0.6); g.lineTo(len, -h * 0.52); }
  g.lineTo(len, -h * 0.25); g.closePath(); inkP(g, col, 5);
  [0.2, 0.8].forEach(u => { circle(g, len * u, -h * 0.22, h * 0.2, INK); circle(g, len * u, -h * 0.22, h * 0.09, '#cfcfcf'); });
  g.restore();
}

// night sky with stars; returns nothing
export function nightSky(g, t, o = {}) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0b1430', '#1a2450', '#2c2f5e']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  const R = rng(3); for (let i = 0; i < 160; i++) { const sx = R() * E.W, sy = R() * E.H * 0.8, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); circle(g, sx, sy, 1 + R() * 1.6, alpha('#ffffff', 0.4 + 0.5 * tw)); }
}
