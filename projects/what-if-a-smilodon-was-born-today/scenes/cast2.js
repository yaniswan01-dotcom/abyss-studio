// Extra cast for the full video, same cut-out look (flat fills, thick brown ink).
import { E, layer, rng, alpha, shade, circle, linGrad, glow, lerp, text, rr, ease, prog } from '/engine/core.js';
import { contactShadow, blink } from '/engine/detail.js';
import { INK, carno } from '/project/scenes/cast.js';
const TAU = Math.PI * 2;
const inkP = (g, fill, w = 6) => { g.fillStyle = fill; g.fill(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
const eye = (g, t, x, y, r, col = '#1a120c', seed = 1) => { const op = blink(t, 3.1, seed); g.save(); g.translate(x, y); g.scale(1, Math.max(0.1, op)); circle(g, 0, 0, r, col); circle(g, -r * 0.3, -r * 0.3, r * 0.32, '#fff'); g.restore(); };

// T. rex: big head, heavy body, two-finger arms. pushups 0/1 pumps the arms
export function trex(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, sil = null, pushups = 0, mouth = 0 } = o;
  const C = sil || '#7c6a4a', dark = sil || '#5a4a32', belly = sil || '#d6c094', ink = sil || INK;
  const o2 = (fill, w = 7) => { g.fillStyle = fill; g.fill(); g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = ink; g.stroke(); };
  g.save(); g.translate(x, y); g.scale(facing * s, s); if (!sil) contactShadow(g, 0, 4, 760, 0.3, '#3a2a18');
  const bob = Math.sin(t * 1.5) * 3; g.translate(0, -330 - bob);
  // far leg
  g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(-120, 120, -40, 200); g.lineTo(-70, 320); g.lineTo(0, 330); g.lineTo(-10, 300); g.lineTo(20, 190); g.quadraticCurveTo(40, 60, -60, 0); o2(dark);
  // body + tail
  g.beginPath(); g.moveTo(-620, -40); g.quadraticCurveTo(-300, -150, 0, -150); g.quadraticCurveTo(170, -150, 240, -190); g.lineTo(300, -150);
  g.quadraticCurveTo(300, -40, 200, 40); g.quadraticCurveTo(60, 110, -80, 70); g.quadraticCurveTo(-300, 10, -620, -30); g.closePath(); o2(C);
  if (!sil) { g.save(); g.clip(); g.fillStyle = belly; g.beginPath(); g.ellipse(120, 70, 220, 70, -0.2, 0, TAU); g.fill(); g.fillStyle = alpha('#000', 0.15); for (let i = 0; i < 8; i++) { g.fillRect(-500 + i * 90, -160, 24, 60); } g.restore(); g.beginPath(); g.moveTo(-620, -40); g.quadraticCurveTo(-300, -150, 0, -150); g.quadraticCurveTo(170, -150, 240, -190); g.lineTo(300, -150); g.quadraticCurveTo(300, -40, 200, 40); g.quadraticCurveTo(60, 110, -80, 70); g.quadraticCurveTo(-300, 10, -620, -30); g.closePath(); g.lineWidth = 7; g.strokeStyle = ink; g.stroke(); }
  // tiny arm (two fingers)
  const pa = pushups ? Math.sin(t * 8) * 0.6 : 0;
  g.save(); g.translate(230, 0); g.rotate(0.5 + pa); g.beginPath(); g.moveTo(-8, 0); g.lineTo(-6, 46); g.lineTo(10, 48); g.lineTo(10, 0); g.closePath(); o2(dark, 5); g.beginPath(); g.moveTo(-4, 46); g.lineTo(-8, 60); g.moveTo(8, 48); g.lineTo(6, 62); g.lineWidth = 5; g.strokeStyle = ink; g.stroke(); g.restore();
  // near leg
  g.beginPath(); g.moveTo(-30, -20); g.quadraticCurveTo(-110, 110, 0, 200); g.lineTo(-30, 320); g.lineTo(60, 330); g.lineTo(46, 300); g.lineTo(60, 190); g.quadraticCurveTo(90, 50, -30, -20); o2(C);
  // head: big and long
  g.save(); g.translate(270, -190);
  g.save(); g.translate(0, 40); g.rotate(mouth * 0.4); g.beginPath(); g.moveTo(-20, 0); g.lineTo(230, 10); g.lineTo(220, 40); g.lineTo(-10, 50); g.closePath(); o2(C, 6); g.restore();
  g.beginPath(); g.moveTo(-40, 30); g.quadraticCurveTo(-30, -60, 60, -64); g.lineTo(220, -30); g.quadraticCurveTo(250, -10, 240, 30); g.lineTo(-30, 50); g.closePath(); o2(C, 7);
  if (!sil) { for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(10 + i * 24, 34); g.lineTo(18 + i * 24, 52); g.lineTo(26 + i * 24, 34); g.fillStyle = '#fff8e6'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); } eye(g, t, 60, -26, 9, '#1a120c', 4); g.beginPath(); g.moveTo(40, -46); g.lineTo(84, -36); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); circle(g, 226, -12, 5, INK); }
  g.restore();
  g.restore();
}

// puma: tawny cat. pose 'crouch' | 'stand' | 'leap' | 'flinch'. scar flag draws the nose scratch
export function puma(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, pose = 'stand', scar = false, walk = 0 } = o;
  const fur = '#c79a5e', cream = '#f3e4c4', dark = '#8a6238';
  g.save(); g.translate(x, y); g.scale(facing * s, s); contactShadow(g, 0, 2, 280, 0.3, '#3a2a18');
  const cr = pose === 'crouch' ? 40 : 0, lp = pose === 'leap' ? 1 : 0, ph = t * walk * TAU;
  g.translate(0, cr * 0.5); g.rotate(lp * -0.35 + (pose === 'flinch' ? 0.12 : 0));
  // legs
  [[-70, 0], [-50, Math.PI], [60, Math.PI], [80, 0]].forEach(([lx, o2], i) => { g.save(); g.translate(lx, -90 + cr); g.rotate((walk ? Math.sin(ph + o2) * 0.4 : 0) + lp * (i < 2 ? 0.9 : -0.9)); g.beginPath(); g.roundRect(-10, 0, 20, 90 - cr, 8); inkP(g, i % 2 ? dark : fur, 4); g.restore(); });
  // tail
  g.beginPath(); g.moveTo(-100, -110 + cr); g.quadraticCurveTo(-190, -100 + cr + Math.sin(t * 2) * 10, -200, -40 + cr); g.lineWidth = 24; g.strokeStyle = INK; g.stroke(); g.lineWidth = 14; g.strokeStyle = fur; g.stroke(); circle(g, -200, -40 + cr, 10, '#3a2a1c');
  // body
  const BP = new Path2D(); BP.moveTo(-120, -110 + cr); BP.quadraticCurveTo(-110, -170 + cr, -30, -164 + cr); BP.quadraticCurveTo(80, -176 + cr, 130, -150 + cr); BP.quadraticCurveTo(150, -100 + cr, 100, -84 + cr); BP.quadraticCurveTo(0, -70 + cr, -90, -82 + cr); BP.quadraticCurveTo(-126, -88 + cr, -120, -110 + cr); BP.closePath();
  g.fillStyle = fur; g.fill(BP); g.save(); g.clip(BP); g.fillStyle = cream; g.fillRect(-130, -96 + cr, 280, 40); g.restore(); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(BP);
  // head
  g.save(); g.translate(124, -150 + cr * 1.2); g.rotate(pose === 'flinch' ? -0.25 : 0); g.scale(1.35, 1.35);
  [[-18, -30], [12, -32]].forEach(([ex, ey]) => { g.beginPath(); g.ellipse(ex, ey, 13, 15, 0, 0, TAU); inkP(g, fur, 4); circle(g, ex, ey + 2, 6, '#5a3a24'); });
  g.beginPath(); g.ellipse(0, 0, 44, 36, 0, 0, TAU); inkP(g, fur, 5);
  g.beginPath(); g.ellipse(26, 14, 26, 18, 0, 0, TAU); g.fillStyle = cream; g.fill(); circle(g, 46, 4, 6, '#3a2020'); g.strokeStyle = alpha('#3a2a1c', 0.8); g.lineWidth = 4; g.beginPath(); g.moveTo(18, 2); g.quadraticCurveTo(14, 16, 20, 28); g.stroke(); g.lineWidth = 1.5; [[0, -4], [6, 0]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(40, 14 + dy); g.lineTo(76 + dx, 8 + dy * 2); g.stroke(); });
  const k = pose === 'flinch' ? 0.25 : 1; g.save(); g.translate(14, -8); g.scale(1, k * Math.max(0.1, blink(t, 2.9, 7))); g.beginPath(); g.ellipse(0, 0, 9, 7, 0, 0, TAU); g.fillStyle = '#d8b030'; g.fill(); g.beginPath(); g.ellipse(1, 0, 2.5, 6, 0, 0, TAU); g.fillStyle = '#111'; g.fill(); g.restore();
  if (scar) { g.strokeStyle = '#b02a2a'; g.lineWidth = 4; [0, 8].forEach(d => { g.beginPath(); g.moveTo(20 + d, -14); g.lineTo(42 + d, 14); g.stroke(); }); }
  if (pose === 'leap' || pose === 'crouch') { g.beginPath(); g.moveTo(30, 22); g.lineTo(36, 34); g.lineTo(44, 22); g.fillStyle = '#fff'; g.fill(); }
  g.restore();
  g.restore();
}

// Andean condor: fly (soaring, wings out) or perch. bent: one feather bent
export function condor(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, pose = 'fly', bent = false, flap = 0 } = o;
  const black = '#22201e', white = '#f2efe6', head = '#c8735a';
  g.save(); g.translate(x, y); g.scale(facing * s, s);
  if (pose === 'fly') {
    const w = Math.sin(t * (flap ? 9 : 1.4)) * (flap ? 0.35 : 0.06);
    [-1, 1].forEach(side => { g.save(); g.scale(1, 1); g.rotate(side * w); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(side * 160, -30, side * 330, -10);
      for (let i = 0; i < 6; i++) { const fx = side * (330 - i * 22), fy = -10 + i * 6; g.lineTo(fx + side * 18, fy + 26); g.lineTo(fx, fy + 8); }
      g.quadraticCurveTo(side * 120, 50, 0, 30); g.closePath(); inkP(g, black, 5);
      g.beginPath(); g.moveTo(side * 60, 14); g.quadraticCurveTo(side * 160, 0, side * 260, 8); g.lineWidth = 10; g.strokeStyle = alpha(white, 0.85); g.stroke();
      if (bent && side === 1) { g.beginPath(); g.moveTo(side * 300, 14); g.lineTo(side * 350, 50); g.lineTo(side * 336, 60); g.closePath(); inkP(g, black, 4); }
      g.restore(); });
    g.beginPath(); g.ellipse(0, 10, 60, 26, 0, 0, TAU); inkP(g, black, 5);
    g.beginPath(); g.ellipse(48, 0, 22, 14, 0, 0, TAU); inkP(g, white, 4);
    g.beginPath(); g.ellipse(76, -4, 18, 13, 0, 0, TAU); inkP(g, head, 4); g.beginPath(); g.moveTo(90, -8); g.quadraticCurveTo(104, -4, 96, 8); g.lineTo(88, 2); g.closePath(); inkP(g, '#e8dcc0', 3); circle(g, 78, -8, 3, '#111');
  } else {
    contactShadow(g, 0, 2, 180, 0.3, '#3a2a18');
    g.beginPath(); g.moveTo(-10, -20); g.lineTo(-14, 0); g.moveTo(14, -20); g.lineTo(18, 0); g.lineWidth = 8; g.strokeStyle = '#6a6460'; g.stroke();
    g.beginPath(); g.moveTo(-70, -60); g.quadraticCurveTo(-60, -150, 10, -150); g.quadraticCurveTo(60, -140, 50, -70); g.quadraticCurveTo(40, -20, 0, -18); g.quadraticCurveTo(-60, -20, -110, -10); g.closePath(); inkP(g, black, 5);
    g.beginPath(); g.moveTo(-40, -110); g.quadraticCurveTo(0, -120, 30, -90); g.lineWidth = 10; g.strokeStyle = alpha(white, 0.8); g.stroke();
    if (bent) { g.beginPath(); g.moveTo(-100, -14); g.lineTo(-150, -50); g.lineTo(-140, -60); g.closePath(); inkP(g, black, 4); }
    g.beginPath(); g.ellipse(26, -150, 34, 16, 0, 0, TAU); inkP(g, white, 4);
    g.save(); g.translate(40, -190); g.beginPath(); g.moveTo(-10, 30); g.lineTo(-4, 0); g.lineTo(12, 0); g.lineTo(14, 30); g.closePath(); inkP(g, head, 4); g.beginPath(); g.ellipse(6, -6, 22, 16, 0, 0, TAU); inkP(g, head, 4); g.beginPath(); g.moveTo(24, -10); g.quadraticCurveTo(42, -4, 32, 10); g.lineTo(22, 4); g.closePath(); inkP(g, '#e8dcc0', 3); eye(g, t, 8, -10, 4, '#111', 3); g.restore();
  }
  g.restore();
}

// rhea: big grey flightless bird, running
export function rhea(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, run = 1 } = o; const ph = t * run * 3 * TAU;
  g.save(); g.translate(x, y); g.scale(facing * s, s); contactShadow(g, 0, 2, 180, 0.3, '#3a2a18');
  [0, Math.PI].forEach(o2 => { const a = Math.sin(ph + o2) * 0.6; g.save(); g.translate(0, -120); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 120); g.lineTo(26, 122); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#a89a80'; g.stroke(); g.restore(); });
  g.beginPath(); g.ellipse(0, -150, 80, 50, -0.1, 0, TAU); inkP(g, '#9a958a', 6);
  g.beginPath(); g.moveTo(-60, -170); g.quadraticCurveTo(-110, -140, -86, -110); g.quadraticCurveTo(-60, -120, -40, -130); g.closePath(); inkP(g, '#7e796e', 4);
  g.beginPath(); g.moveTo(50, -170); g.quadraticCurveTo(70, -230, 70, -290); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#9a958a'; g.stroke();
  g.beginPath(); g.ellipse(80, -296, 20, 14, 0, 0, TAU); inkP(g, '#9a958a', 4); g.beginPath(); g.moveTo(96, -298); g.lineTo(120, -292); g.lineTo(96, -286); g.closePath(); inkP(g, '#d8c8a0', 3); eye(g, t, 84, -300, 4);
  g.restore();
}

// hare (mara-like): hops
export function hare(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, hop = 1 } = o; const h = hop ? Math.abs(Math.sin(t * 5)) * 50 : 0;
  g.save(); g.translate(x, y); g.scale(facing * s, s); contactShadow(g, 0, 2, 140 - h, 0.3, '#3a2a18'); g.translate(0, -h);
  g.beginPath(); g.ellipse(-50, -10, 40, 14, 0, 0, TAU); inkP(g, '#a88a66', 4);
  g.beginPath(); g.ellipse(0, -50, 64, 40, -0.15, 0, TAU); inkP(g, '#b89a72', 5);
  circle(g, -60, -60, 16, '#f4ead8'); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.save(); g.translate(56, -82); [[-10, -0.3], [8, 0.1]].forEach(([ex, a]) => { g.save(); g.translate(ex, -20); g.rotate(a); g.beginPath(); g.ellipse(0, -36, 12, 40, 0, 0, TAU); inkP(g, '#b89a72', 4); g.restore(); });
  g.beginPath(); g.ellipse(0, 0, 32, 26, 0, 0, TAU); inkP(g, '#b89a72', 5); eye(g, t, 10, -4, 6); circle(g, 30, 4, 4, '#4a2a2a'); g.restore();
  g.restore();
}

// beetle and lizard (baby carno's menu)
export function beetle(g, t, o = {}) { const { x, y, s = 1, facing = 1 } = o; g.save(); g.translate(x, y); g.scale(facing * s, s);
  for (let i = 0; i < 3; i++) { const a = Math.sin(t * 14 + i * 2) * 0.3; g.beginPath(); g.moveTo(-14 + i * 14, -10); g.lineTo(-20 + i * 14 + a * 10, 6); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.ellipse(0, -20, 30, 18, 0, 0, TAU); inkP(g, '#3c5a46', 4); g.beginPath(); g.moveTo(0, -38); g.lineTo(0, -4); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(32, -18, 10, 0, TAU); inkP(g, '#22302a', 3); g.restore(); }
export function lizard(g, t, o = {}) { const { x, y, s = 1, facing = 1 } = o; const w = Math.sin(t * 10) * 0.2; g.save(); g.translate(x, y); g.scale(facing * s, s);
  g.beginPath(); g.moveTo(-110, -8); g.quadraticCurveTo(-60, -14 + w * 30, -20, -14); g.quadraticCurveTo(20, -22, 50, -14); g.quadraticCurveTo(70, -8, 50, -2); g.quadraticCurveTo(0, 2, -110, -6); g.closePath(); inkP(g, '#8a9a4e', 4);
  [[-20, 1], [24, -1]].forEach(([lx, d]) => { g.beginPath(); g.moveTo(lx, -8); g.lineTo(lx - 10 + w * 20 * d, 4); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }); eye(g, t, 40, -14, 3.5); g.restore(); }

// bull head (side) for the horn comparison
export function bull(g, t, o = {}) { const { x, y, s = 1, facing = 1 } = o; g.save(); g.translate(x, y); g.scale(facing * s, s);
  g.beginPath(); g.moveTo(-60, -40); g.quadraticCurveTo(-90, -110, -40, -140); g.quadraticCurveTo(-14, -120, -30, -60); g.closePath(); inkP(g, '#efe4cc', 5);
  g.beginPath(); g.moveTo(-90, 60); g.quadraticCurveTo(-110, -60, -40, -70); g.quadraticCurveTo(40, -72, 90, -10); g.quadraticCurveTo(110, 30, 80, 60); g.quadraticCurveTo(0, 90, -90, 60); g.closePath(); inkP(g, '#5a3a2a', 6);
  g.beginPath(); g.ellipse(80, 30, 30, 26, 0, 0, TAU); inkP(g, '#c99a86', 4); circle(g, 92, 28, 5, INK); eye(g, t, 10, -30, 8); g.restore(); }

// freight train side view, x = nose
export function train(g, t, o = {}) { const { x, y, s = 1, cars = 4 } = o; g.save(); g.translate(x, y); g.scale(s, s);
  for (let c = 0; c < cars; c++) { const cx = -320 - c * 330; g.beginPath(); g.roundRect(cx, -170, 300, 140, 8); inkP(g, ['#b5523e', '#5b7e9c', '#c9a046', '#6e8a5a'][c % 4], 6); [60, 240].forEach(u => { circle(g, cx + u, -26, 26, INK); circle(g, cx + u, -26, 10, '#aaa'); }); }
  g.beginPath(); g.moveTo(-300, -30); g.lineTo(-300, -200); g.lineTo(-120, -200); g.lineTo(-120, -260); g.lineTo(-40, -260); g.lineTo(-40, -150); g.lineTo(10, -110); g.lineTo(10, -30); g.closePath(); inkP(g, '#3a4250', 6);
  g.fillStyle = '#ffd86a'; g.fillRect(-100, -240, 40, 40); circle(g, 0, -80, 12, '#ffe9a0'); [-260, -160, -60].forEach(u => { circle(g, u, -26, 28, INK); circle(g, u, -26, 10, '#aaa'); });
  g.restore(); }

// round shrub (bush) with thorns
export function bush(g, t, o = {}) { const { x, y, s = 1, shake: sh = 0 } = o; g.save(); g.translate(x + Math.sin(t * 40) * sh * 8, y); g.scale(s, s);
  g.beginPath(); [[-80, -50, 60], [-20, -90, 70], [60, -60, 64], [0, -40, 70]].forEach(([cx, cy, r]) => { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, TAU); }); inkP(g, '#6f7d52', 6);
  const R = rng(3); g.strokeStyle = '#3a3220'; g.lineWidth = 3; for (let i = 0; i < 18; i++) { const a = R() * TAU, r = 60 + R() * 30, bx = Math.cos(a) * r - 10, by = -60 + Math.sin(a) * r * 0.8; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * 14, by + Math.sin(a) * 14); g.stroke(); }
  g.restore(); }

// pile of warm rocks
export function rocks(g, t, o = {}) { const { x, y, s = 1, warm = 0 } = o; g.save(); g.translate(x, y); g.scale(s, s);
  if (warm) glow(g, 0, -60, 260, '#ffb060', 0.35 * warm);
  [[-150, -40, 110, 70, '#8a7c6c'], [120, -40, 120, 66, '#7e7062'], [-20, -90, 130, 90, '#968878'], [60, -150, 80, 54, '#a39484'], [-110, -130, 70, 50, '#8c7e6e']].forEach(([cx, cy, rx, ry, c]) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); inkP(g, c, 6); g.beginPath(); g.ellipse(cx - rx * 0.3, cy - ry * 0.4, rx * 0.4, ry * 0.18, -0.2, 0, TAU); g.fillStyle = alpha('#fff', 0.15); g.fill(); });
  g.restore(); }

// whole egg (speckled) that can shake
export function egg(g, t, o = {}) { const { x, y, s = 1, shake: sh = 0, crack = 0 } = o; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 30) * 0.06 * sh); g.scale(s, s);
  g.beginPath(); g.ellipse(0, -80, 62, 82, 0, 0, TAU); inkP(g, '#efe6d2', 6); [[-20, -110], [18, -60], [24, -120], [-26, -50]].forEach(([a, b]) => circle(g, a, b, 6, '#cbbd9e'));
  if (crack > 0) { g.beginPath(); g.moveTo(-60, -90); const n = Math.ceil(8 * crack); for (let i = 1; i <= n; i++) g.lineTo(-60 + i * 15, -90 + (i % 2 ? -14 : 8)); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  g.restore(); }

// skeleton: carno silhouette in bone colour with dark rib/vertebra marks (museum / fossil)
export function skeleton(g, t, o = {}) {
  const { x, y, s = 1, col = '#efe6d2' } = o;
  carno(g, 0, { x, y, s, sil: col });
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = alpha(INK, 0.7); g.lineWidth = 6;
  const ly = -(Math.cos(0.45) * 165 + Math.cos(0.55) * 160 + Math.cos(0.25) * 92 + 52);
  for (let i = 0; i < 22; i++) { const vx = -560 + i * 36; g.beginPath(); g.moveTo(vx, ly - 120 + Math.abs(i - 15) * 0.5 - (i > 12 ? 20 : 0)); g.lineTo(vx, ly - 96 - (i > 12 ? 20 : 0)); g.stroke(); }
  for (let i = 0; i < 8; i++) { const rx = -40 + i * 30; g.beginPath(); g.moveTo(rx, ly - 120); g.quadraticCurveTo(rx + 20, ly - 40, rx + 6, ly + 30); g.stroke(); }
  g.restore();
}

// people icon (for crowds)
export function person(g, x, y, s = 1, col = '#f7f3ea') { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.arc(0, -64, 18, 0, TAU); inkP(g, col, 4); g.beginPath(); g.roundRect(-20, -44, 40, 44, 14); inkP(g, col, 4); g.restore(); }

// camera icon with flash
export function camera(g, t, x, y, s = 1, flashAt = -1) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.roundRect(-70, -44, 140, 88, 14); inkP(g, '#3a3a40', 5); g.beginPath(); g.roundRect(-30, -60, 60, 20, 6); inkP(g, '#3a3a40', 4); circle(g, 0, 0, 30, INK); circle(g, 0, 0, 22, '#5b8fb9'); circle(g, -6, -6, 7, '#cde');
  if (flashAt >= 0) { const k = 1 - Math.min(1, Math.abs(t - flashAt) / 0.15); if (k > 0) glow(g, 0, 0, 200, '#ffffff', k); } g.restore(); }

// "FACE #n" stamp with the score row (fox, condor, puma)
export function faceStamp(g, t, n, at = 0.3) {
  const k = ease.out(prog(t, at, at + 0.2)); if (k <= 0) return;
  g.save(); g.translate(E.W / 2, E.H * 0.46); g.rotate(-0.08); const sc = 1.6 - 0.6 * k; g.scale(sc, sc); g.globalAlpha = k;
  rr(g, -330, -90, 660, 180, 20); g.lineWidth = 14; g.strokeStyle = '#d9553e'; g.stroke();
  text(g, `FACE #${n}`, 0, 4, { size: 120, color: '#d9553e' }); g.restore();
  const names = ['FOX', 'CONDOR', 'PUMA'];
  for (let i = 0; i < 3; i++) { const kk = ease.out(prog(t, at + 0.4 + i * 0.1, at + 0.6 + i * 0.1)); if (kk <= 0) continue; const bx = E.W / 2 + (i - 1) * 300, by = E.H * 0.8;
    g.save(); g.globalAlpha = kk; rr(g, bx - 120, by - 50, 240, 100, 14); g.fillStyle = i < n ? '#f6ecd6' : alpha('#f6ecd6', 0.35); g.fill(); g.lineWidth = 5; g.strokeStyle = i < n ? '#d9553e' : alpha('#d9553e', 0.4); g.stroke();
    text(g, i < n ? names[i] + ' ✓' : '?', bx, by + 2, { size: 40, color: i < n ? '#d9553e' : alpha('#d9553e', 0.5) }); g.restore(); }
}

// lush Cretaceous set
export function cretaceous(g, t, cam = {}) {
  const GY = E.H * 0.74;
  layer(g, cam, 0.05, g => { g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#f7c46a', '#ffe6a8']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); glow(g, E.W * 0.7, E.H * 0.25, 300, '#fff4c0', 0.9); circle(g, E.W * 0.7, E.H * 0.25, 80, '#fff1b0'); });
  layer(g, cam, 0.3, g => { g.fillStyle = '#7aa05a'; g.beginPath(); g.moveTo(-E.W, GY); for (let x = -E.W; x < E.W * 2; x += 120) g.lineTo(x, GY - 120 - Math.sin(x * 0.004) * 80); g.lineTo(E.W * 2, GY); g.fill(); });
  layer(g, cam, 0.7, g => { [[0.1, 1], [0.35, 0.8], [0.85, 1.1]].forEach(([u, sc]) => { const px = E.W * u; g.beginPath(); g.moveTo(px - 8, GY); g.lineTo(px - 4, GY - 280 * sc); g.lineTo(px + 4, GY - 280 * sc); g.lineTo(px + 8, GY); inkP(g, '#7a5a3a', 4);
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.5 + Math.sin(t + i) * 0.04; g.save(); g.translate(px, GY - 280 * sc); g.rotate(a); g.beginPath(); g.ellipse(80 * sc, 0, 90 * sc, 18 * sc, 0, 0, TAU); inkP(g, '#4f8a3a', 4); g.restore(); } }); });
  layer(g, cam, 1, g => { g.fillStyle = '#5e9a46'; g.fillRect(-E.W, GY, E.W * 3, E.H); g.fillStyle = '#4a7e38'; g.fillRect(-E.W, GY, E.W * 3, 14); });
  return { GY };
}

// snowy, windy version of the steppe overlay: snowfall + cold tint
export function snow(g, t, n = 160, wind = 260) { veilCold(g); const R = rng(17); for (let i = 0; i < n; i++) { const px = ((R() * E.W * 1.5 + t * wind * (0.6 + R())) % (E.W * 1.5)) - E.W * 0.25, py = ((R() * E.H + t * (80 + R() * 80)) % E.H); circle(g, px, py, 2 + R() * 4, alpha('#ffffff', 0.85)); } }
function veilCold(g) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#b8c8e0'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore(); }
export function snowGround(g, GY) { g.fillStyle = alpha('#f4f8ff', 0.85); g.beginPath(); g.moveTo(-200, GY); for (let x = -200; x < E.W + 200; x += 80) g.lineTo(x, GY - 10 + Math.sin(x * 0.02) * 8); g.lineTo(E.W + 200, E.H + 10); g.lineTo(-200, E.H + 10); g.fill(); }

// option card (survival test)
export function optionCard(g, t, n, word, at = 0.2) { const k = ease.out(prog(t, at, at + 0.25)); if (k <= 0) return;
  g.save(); g.translate(E.W * 0.5, E.H * 0.13 - (1 - k) * 60); g.globalAlpha = k; rr(g, -330, -60, 660, 120, 16); g.fillStyle = '#2a1a12'; g.fill();
  text(g, `OPTION ${n}:`, -130, 2, { size: 48, color: '#f6ecd6' }); text(g, word, 140, 2, { size: 64, color: '#ffd23a' }); g.restore(); }
