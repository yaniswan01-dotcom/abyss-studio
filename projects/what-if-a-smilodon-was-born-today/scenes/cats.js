// Cast for "What If a Smilodon Was Born Today?": one cat rig (Smilodon adult/cub, lion, tiger, puma, house cat),
// coyote, mule deer and small animals. Reference look: flat fills, thick brown ink, side view facing right.
import { E, rng, alpha, shade, circle, lerp, glow } from '/engine/core.js';
import { contactShadow, blink } from '/engine/detail.js';
export const INK = '#2a1a12';
const TAU = Math.PI * 2;
export const ink = (g, fill, w = 6, col = INK) => { g.fillStyle = fill; g.fill(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
function bone(g, a, b, w, col, iw = 5, inkc = INK) { g.lineCap = 'round'; g.strokeStyle = inkc; g.lineWidth = w + iw * 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }

const SP = {
  smilo: { fur: '#c48a4a', back: '#9c6634', belly: '#f0dcb4', spot: '#7a4e28', tail: 0.35, legW: 1.25, fang: 1, ruff: 1 },
  cub: { fur: '#d6a266', back: '#b07a44', belly: '#f6e6c6', spot: '#5e3c1e', tail: 0.45, legW: 1.05, fang: 0, ruff: 0 },
  lion: { fur: '#d2a25c', back: '#b8843e', belly: '#f2deb4', spot: null, tail: 1, legW: 1, fang: 0.18, mane: '#7a4a22' },
  tiger: { fur: '#e2852e', back: '#c86a1e', belly: '#fbf1dc', spot: null, stripe: '#1e1410', tail: 1, legW: 1, fang: 0.2 },
  puma: { fur: '#c79a5e', back: '#a87c44', belly: '#f3e4c4', spot: null, tail: 1.05, legW: 0.9, fang: 0.14 },
  house: { fur: '#9a9aa0', back: '#6e6e76', belly: '#e8e8ec', spot: null, stripe: '#55555c', tail: 1, legW: 0.9, fang: 0.08 },
};

// cat: o.sp species, b 0 adult..1 cub (only for smilo), pose 'stand'|'walk'|'crouch'|'pounce'|'sit'|'puff', walk speed,
// mouth 0..1 gape, fangs 'sabre'|'milk'|'double', grow 0..1 (adult sabre length in 'double'), look head tilt, sil colour,
// collar (radio collar), hurt (limp), hiss
export function cat(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, sp = 'smilo', b = 0, pose = 'stand', walk = 1, mouth = 0, look = 0, sil = null, collar = false, grow = 1, seed = 1, scar = false } = o;
  let { fangs } = o; const cub = sp === 'smilo' && b > 0.5;
  const P = { ...SP[sp === 'smilo' && b > 0.5 ? 'cub' : sp] }; if (!fangs) fangs = sp === 'smilo' ? (cub ? 'milk' : 'sabre') : 'small';
  const fur = sil || P.fur, back = sil || P.back, belly = sil || P.belly, inkc = sil ? sil : INK;
  const o2 = (fill, w = 6) => ink(g, fill, w, inkc);
  g.save(); g.translate(x, y); g.scale(facing * s, s);
  if (!sil) contactShadow(g, 0, 4, 560, 0.3, '#3a2a18');
  const L = cub ? 150 : (sp === 'house' ? 150 : 230);
  const cr = pose === 'crouch' ? 0.4 : pose === 'pounce' ? 0.15 : pose === 'sit' ? 0 : pose === 'puff' ? -0.08 : 0;
  const walking = pose === 'walk' || pose === 'run', ph = t * (pose === 'run' ? 3.2 : 1.3) * walk * TAU;
  const bob = walking ? Math.abs(Math.sin(ph)) * 6 : Math.sin(t * 1.6 + seed) * 2;
  const by = -L * (1 - cr) - bob, sit = pose === 'sit';
  const small = cub || sp === 'house'; const shX = small ? 110 : 150, hipX = small ? -120 : -170;
  const shY = by - (sp === 'smilo' && !cub ? 70 : 40), hipY = by - (sit ? -L * 0.55 : 40);
  const legY = (k) => k * (1 - cr);
  const LW = P.legW * (small ? 34 : 44);
  // legs: far pair darker, near pair normal. a = swing angle
  const hind = (ph0, col, near) => { const a = walking ? Math.sin(ph + ph0) * 0.45 : 0, lift = walking ? Math.max(0, Math.cos(ph + ph0)) * 18 : 0;
    if (sit) { g.beginPath(); g.ellipse(hipX + 30, hipY - 20, L * 0.5, L * 0.38, 0, 0, TAU); o2(col, 6); g.beginPath(); g.ellipse(hipX + 110, -12, 70, 18, 0, 0, TAU); o2(col, 5); return; }
    const hip = [hipX, hipY + 10], knee = [hipX + 40 + Math.sin(a) * 60, hipY + legY(L * 0.45)], hock = [hipX - 30 + Math.sin(a) * 70, -legY(L * 0.3) - lift], paw = [hipX + Math.sin(a) * 80, -lift * 0.3];
    bone(g, hock, paw, LW * 0.6, col, 5, inkc); bone(g, knee, hock, LW * 0.7, col, 5, inkc);
    g.save(); g.translate((hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2); g.rotate(Math.atan2(knee[1] - hip[1], knee[0] - hip[0])); g.beginPath(); g.ellipse(0, 0, L * 0.36, LW * 1.25, 0, 0, TAU); o2(col, 5); g.restore();
    g.beginPath(); g.ellipse(paw[0] + 14, paw[1] - 8, LW * 0.75, LW * 0.42, 0, 0, TAU); o2(col, 5); };
  const fore = (ph0, col) => { const a = walking ? Math.sin(ph + ph0 + Math.PI) * 0.45 : (pose === 'pounce' ? -0.9 : 0), lift = walking ? Math.max(0, Math.cos(ph + ph0 + Math.PI)) * 18 : 0;
    const sh = [shX, shY + 30], el = [shX - 10 + Math.sin(a) * 50, shY + legY(L * 0.55) + 20], paw = [shX + 20 + Math.sin(a) * 110, (pose === 'pounce' ? -L * 0.5 : 0) - lift];
    bone(g, sh, el, LW * 1.15, col, 5, inkc); bone(g, el, paw, LW * 0.95, col, 5, inkc);
    g.beginPath(); g.ellipse(paw[0] + 16, paw[1] - 10, LW * 0.85, LW * 0.48, 0, 0, TAU); o2(col, 5);
    if (!sil && (pose === 'pounce' || pose === 'puff')) { g.strokeStyle = INK; g.lineWidth = 4; [-1, 0, 1].forEach(i => { g.beginPath(); g.moveTo(paw[0] + 30, paw[1] - 6 + i * 10); g.quadraticCurveTo(paw[0] + 48, paw[1] + i * 10, paw[0] + 40, paw[1] + 8 + i * 10); g.stroke(); }); } };
  const farC = sil || shade(P.fur, -0.22);
  hind(Math.PI, farC); fore(Math.PI, farC);
  // tail
  const tl = P.tail * (cub ? 120 : 220), tw = Math.sin(t * 2 + seed) * 0.15;
  g.save(); g.translate(hipX - 30, hipY - 10); g.rotate(0.9 + tw - (sp === 'smilo' ? 0.4 : 0));
  g.beginPath(); g.moveTo(0, -LW * 0.4); g.quadraticCurveTo(-tl * 0.6, tl * 0.1, -tl, tl * 0.25); g.quadraticCurveTo(-tl * 0.6, tl * 0.25 + LW * 0.5, 0, LW * 0.4); g.closePath(); o2(fur, 5);
  if (!sil && P.tail > 0.8) { g.beginPath(); g.ellipse(-tl, tl * 0.25, LW * 0.45, LW * 0.35, 0, 0, TAU); o2(sp === 'lion' ? P.mane : shade(P.fur, -0.4), 4); }
  g.restore();
  // body
  const body = () => { g.beginPath(); g.moveTo(hipX - 60, hipY - 10);
    g.bezierCurveTo(hipX - 50, hipY - 90, shX - 120, shY - 70, shX + 10, shY - 60);
    g.quadraticCurveTo(shX + 90, shY - 50, shX + 80, shY + 40);
    g.quadraticCurveTo(shX + 60, by + 90, shX - 40, by + 80);
    g.quadraticCurveTo(-20, by + 70, hipX + 20, hipY + 70); g.quadraticCurveTo(hipX - 60, hipY + 60, hipX - 60, hipY - 10); g.closePath(); };
  body(); o2(fur, 7);
  if (!sil) { g.save(); body(); g.clip();
    g.fillStyle = back; g.beginPath(); g.ellipse((hipX + shX) / 2, shY - 70, (shX - hipX) * 0.75, 50, 0.05, 0, TAU); g.fill();
    g.fillStyle = belly; g.beginPath(); g.ellipse((hipX + shX) / 2 + 30, by + 90, (shX - hipX) * 0.6, 60, 0, 0, TAU); g.fill();
    if (P.spot) { const R = rng(seed + 7); g.fillStyle = alpha(P.spot, cub ? 0.75 : 0.28); for (let i = 0; i < (cub ? 38 : 30); i++) { const sx = hipX - 40 + R() * (shX - hipX + 120), sy = shY - 60 + R() * (by + 60 - shY); g.beginPath(); g.ellipse(sx, sy, 7 + R() * 9, 5 + R() * 6, R(), 0, TAU); g.fill(); } }
    if (P.stripe) { g.strokeStyle = P.stripe; g.lineWidth = 12; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const sx = hipX - 30 + i * (shX - hipX + 40) / 9; g.beginPath(); g.moveTo(sx, shY - 70); g.quadraticCurveTo(sx + 14, shY - 10, sx - 4, shY + 30 + (i % 2) * 20); g.stroke(); } }
    g.fillStyle = alpha('#ffffff', 0.1); g.beginPath(); g.ellipse(shX - 40, shY - 30, 70, 30, -0.3, 0, TAU); g.fill();
    g.restore(); body(); g.lineWidth = 7; g.strokeStyle = inkc; g.stroke(); }
  // near legs
  hind(0, fur); fore(0, fur);
  // neck + head
  const hs = cub ? 1.45 : (sp === 'house' ? 1.0 : 1), hx = shX + (small ? 70 : 100), hy = shY - (small ? 40 : 30) + (pose === 'crouch' ? 50 : 0);
  g.beginPath(); g.moveTo(shX - 30, shY - 50); g.quadraticCurveTo(hx - 20, hy - 60 * hs, hx + 10, hy - 30 * hs); g.lineTo(hx + 20, hy + 40 * hs); g.quadraticCurveTo(shX + 60, shY + 60, shX + 20, shY + 40); g.closePath(); o2(fur, 6);
  if (P.mane && !sil) { g.beginPath(); const R = rng(3); for (let i = 0; i <= 16; i++) { const a = -2.2 + i * 0.3, r = 110 + (i % 2) * 26 + R() * 10; g.lineTo(hx + 10 + Math.cos(a) * r, hy + 10 + Math.sin(a) * r); } g.closePath(); o2(P.mane, 6); }
  if (collar && !sil) { g.save(); g.translate(hx - 10, hy + 10); g.rotate(0.35); g.beginPath(); g.roundRect(-14, -60, 28, 120, 8); o2('#2c2c30', 4); g.beginPath(); g.roundRect(-20, 40, 40, 34, 6); o2('#e0b04a', 4); g.restore(); }
  g.save(); g.translate(hx, hy); g.rotate(look + (pose === 'pounce' ? -0.15 : 0)); g.scale(hs, hs);
  head(g, t, { P, fur, inkc, sil, mouth: Math.max(mouth, pose === 'puff' ? 0.35 + 0.1 * Math.sin(t * 9) : 0), fangs, grow, cub, sp, seed, scar });
  g.restore();
  g.restore();
}

// head origin = jaw hinge. muzzle points +x.
function head(g, t, h) {
  const { P, fur, inkc, sil, mouth, fangs, grow, cub, sp, seed, scar } = h;
  const o2 = (fill, w = 5) => ink(g, fill, w, inkc);
  const ja = mouth * (sp === 'smilo' ? 1.75 : 0.9); // smilodon gape ~120° when mouth = 1
  // mouth interior
  if (mouth > 0.02 && !sil) { g.beginPath(); g.moveTo(0, 4); g.lineTo(140, 6); g.lineTo(Math.cos(ja) * 130, Math.sin(ja) * 130 + 10); g.closePath(); o2('#7a2a2a', 4); }
  // lower jaw (smilodon: chin flange)
  g.save(); g.translate(0, 10); g.rotate(ja);
  g.beginPath(); g.moveTo(-10, -6); g.lineTo(122, -4); g.quadraticCurveTo(130, 10, 116, 22); if (sp === 'smilo') g.lineTo(104, 30); g.quadraticCurveTo(40, 30, -14, 18); g.closePath(); o2(shade(fur, -0.12), 5);
  if (!sil) { g.fillStyle = P.belly; g.beginPath(); g.ellipse(60, 18, 50, 8, 0, 0, TAU); g.fill(); }
  if (fangs === 'small' && !sil) { g.beginPath(); g.moveTo(104, -4); g.lineTo(100, -26); g.lineTo(94, -4); g.closePath(); o2('#fff8e6', 3); }
  g.restore();
  // cranium + muzzle
  g.beginPath(); g.moveTo(-34, 14); g.quadraticCurveTo(-50, -60, 10, -84); g.quadraticCurveTo(70, -98, 104, -62); g.quadraticCurveTo(140, -48, 158, -28);
  g.quadraticCurveTo(170, -12, 156, 4); g.quadraticCurveTo(120, 14, 60, 10); g.quadraticCurveTo(10, 24, -34, 14); g.closePath(); o2(fur, 6);
  if (!sil) {
    g.fillStyle = P.belly; g.beginPath(); g.ellipse(124, -2, 34, 14, 0, 0, TAU); g.fill();
    g.fillStyle = alpha(P.back, 0.8); g.beginPath(); g.ellipse(30, -70, 50, 14, -0.15, 0, TAU); g.fill();
    if (P.stripe) { g.strokeStyle = P.stripe; g.lineWidth = 7; [[0, -72], [24, -80], [-14, -50]].forEach(([sx, sy]) => { g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 10, sy + 26); g.stroke(); }); }
    // nose, eye, whisker dots
    g.beginPath(); g.moveTo(152, -30); g.lineTo(168, -22); g.lineTo(158, -10); g.closePath(); o2('#3a2420', 3);
    const op = blink(t, 3.3, seed); g.save(); g.translate(92, -52); g.scale(1, Math.max(0.12, op)); g.beginPath(); g.ellipse(0, 0, cub ? 15 : 12, cub ? 13 : 9, 0, 0, TAU); o2(cub ? '#d8e4c0' : '#f2c040', 3); circle(g, 3, 0, cub ? 7 : 5, '#140c08'); circle(g, -2, -4, 3, '#fff'); g.restore();
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(72, -66); g.quadraticCurveTo(92, -74, 112, -64); g.stroke();
    [[126, -6], [136, -10], [132, 2]].forEach(([dx, dy]) => circle(g, dx, dy, 2.4, INK));
    if (scar) { g.strokeStyle = '#8a2a20'; g.lineWidth = 4; g.beginPath(); g.moveTo(120, -40); g.lineTo(140, -20); g.stroke(); }
  }
  // ear
  g.beginPath(); g.ellipse(-4, -84, 20, 26, -0.3, 0, TAU); o2(fur, 5); if (!sil) { g.beginPath(); g.ellipse(-2, -82, 9, 13, -0.3, 0, TAU); g.fillStyle = shade(fur, -0.35); g.fill(); }
  // ruff on cheek
  if (P.ruff && !sil) { g.beginPath(); g.moveTo(-30, -10); for (let i = 0; i < 5; i++) g.lineTo(-40 + i * 12, 22 + (i % 2) * 10); g.lineTo(30, 10); g.closePath(); g.fillStyle = P.belly; g.fill(); }
  // sabres (upper canines) drawn on top
  const sabre = (x0, len, w) => { g.beginPath(); g.moveTo(x0 - w, 2); g.quadraticCurveTo(x0 - w * 0.6, len * 0.6, x0 - w * 0.2, len); g.quadraticCurveTo(x0 + w * 1.1, len * 0.5, x0 + w, 2); g.closePath(); o2(sil || '#fff8e6', 4); if (!sil) { g.strokeStyle = alpha('#c8b89a', 0.9); g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + w * 0.5, 10); g.quadraticCurveTo(x0 + w * 0.4, len * 0.6, x0 - w * 0.1, len - 8); g.stroke(); } };
  if (fangs === 'sabre') sabre(112, 118, 14);
  if (fangs === 'milk' || fangs === 'double') sabre(124, 30, 6);
  if (fangs === 'double') sabre(106, 18 + 100 * grow, 12);
}

// coyote (grey-tan dog) trotting or standing; pose 'trot'|'stand'|'back' (backing off, ears flat)
export function coyote(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, pose = 'trot', seed = 0 } = o;
  const fur = '#a8916e', dark = '#6e5c46', cream = '#ece0c8', ph = t * 2.4 * TAU + seed;
  g.save(); g.translate(x, y); g.scale(facing * s, s); contactShadow(g, 0, 2, 230, 0.3, '#3a2a18');
  const mv = pose === 'trot'; const bob = mv ? Math.abs(Math.sin(ph)) * 5 : 0; g.translate(0, -bob);
  [[-52, 0], [-36, Math.PI], [42, Math.PI], [58, 0]].forEach(([lx, p0], i) => { g.save(); g.translate(lx, -70); g.rotate(mv ? Math.sin(ph + p0) * 0.5 : (pose === 'back' ? 0.25 : 0)); g.beginPath(); g.roundRect(-7, 0, 14, 72, 6); ink(g, i % 2 ? dark : fur, 4); g.restore(); });
  g.beginPath(); g.moveTo(-74, -90); g.quadraticCurveTo(-140, -70 + Math.sin(ph) * 5, -150, -36); g.quadraticCurveTo(-110, -50, -72, -70); g.closePath(); ink(g, dark, 4);
  g.beginPath(); g.ellipse(0, -94, 82, 32, 0, 0, TAU); ink(g, fur, 5);
  g.beginPath(); g.ellipse(26, -78, 46, 12, 0, 0, Math.PI); g.fillStyle = cream; g.fill();
  g.save(); g.translate(82, -114 + (pose === 'back' ? 16 : 0));
  g.beginPath(); g.moveTo(-28, 10); g.quadraticCurveTo(-26, -26, 6, -26); g.quadraticCurveTo(34, -20, 70, 6); g.quadraticCurveTo(34, 22, 0, 20); g.quadraticCurveTo(-24, 20, -28, 10); g.closePath(); ink(g, fur, 4.5);
  g.beginPath(); g.moveTo(22, 12); g.quadraticCurveTo(46, 14, 66, 7); g.quadraticCurveTo(44, 22, 20, 20); g.closePath(); g.fillStyle = cream; g.fill(); circle(g, 70, 5, 6, '#1a1410');
  const ea = pose === 'back' ? 0.9 : 0; [[-18, 34], [0, 38]].forEach(([ex, h]) => { g.save(); g.translate(ex, -18); g.rotate(-ea); g.beginPath(); g.moveTo(-12, 0); g.lineTo(-4, -h); g.lineTo(12, 0); g.closePath(); ink(g, fur, 4); g.restore(); });
  const op = blink(t, 2.5, 3 + seed); g.save(); g.translate(26, -6); g.scale(1, Math.max(0.1, op)); circle(g, 0, 0, 5, '#e8c040'); circle(g, 1, 0, 2.6, '#111'); g.restore();
  g.restore(); g.restore();
}

// mule deer: big ears, antlers (buck), black-tipped tail. graze 0..1, alert flag lifts head
export function deer(g, t, o = {}) {
  const { x, y, s = 1, facing = 1, graze = 0, walk = 0, buck = true, seed = 0, sil = null } = o;
  const tan = sil || '#a88462', cream = sil || '#efe2cc', inkc = sil || INK, o2 = (f, w = 5) => ink(g, f, w, inkc);
  g.save(); g.translate(x, y); g.scale(facing * s, s); if (!sil) contactShadow(g, 0, 2, 220, 0.3, '#3a2a18');
  const ph = t * walk * TAU;
  [[-60, 0], [-44, Math.PI], [46, Math.PI], [62, 0]].forEach(([lx, p0]) => { const a = walk ? Math.sin(ph + p0) * 0.35 : 0; g.save(); g.translate(lx, -140); g.rotate(a); g.beginPath(); g.moveTo(-8, 0); g.lineTo(-4, 138); g.lineTo(6, 138); g.lineTo(9, 0); g.closePath(); o2(tan, 4); g.restore(); });
  g.beginPath(); g.ellipse(0, -164, 94, 46, 0, 0, TAU); o2(tan, 6);
  if (!sil) { g.save(); g.beginPath(); g.ellipse(0, -164, 94, 46, 0, 0, TAU); g.clip(); g.fillStyle = cream; g.fillRect(-100, -140, 200, 40); g.restore(); g.beginPath(); g.ellipse(0, -164, 94, 46, 0, 0, TAU); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(-92, -170, 18, 24, 0, 0, TAU); g.fillStyle = cream; g.fill(); g.beginPath(); g.ellipse(-100, -152, 7, 14, 0.3, 0, TAU); g.fillStyle = '#1a120c'; g.fill(); }
  const na = lerp(-0.25, 2.2, graze) + Math.sin(t * 1.7 + seed) * 0.03;
  g.save(); g.translate(70, -186); g.rotate(na);
  g.beginPath(); g.moveTo(-18, 14); g.lineTo(-8, -86); g.lineTo(18, -90); g.lineTo(24, 14); g.closePath(); o2(tan, 5);
  g.save(); g.translate(6, -100); g.beginPath(); g.moveTo(-26, -10); g.quadraticCurveTo(10, -30, 60, 0); g.quadraticCurveTo(64, 16, 40, 16); g.quadraticCurveTo(0, 16, -26, 10); g.closePath(); o2(tan, 5);
  if (!sil) { circle(g, 60, 4, 6, '#1a120c'); circle(g, 16, -8, 5, '#1a120c'); circle(g, 15, -10, 1.6, '#fff'); }
  [[-20, -0.9], [-6, -0.4]].forEach(([ex, a]) => { g.save(); g.translate(ex, -14); g.rotate(a); g.beginPath(); g.ellipse(0, -26, 12, 30, 0, 0, TAU); o2(tan, 4); g.restore(); });
  if (buck) { g.strokeStyle = sil || '#e8dcc0'; g.lineWidth = 7; g.lineCap = 'round'; [[0, 1], [8, 0.8]].forEach(([ax, sc]) => { g.save(); g.translate(ax, -24); g.scale(sc, sc); const st = () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-10, -50, 20, -80); g.moveTo(-4, -34); g.lineTo(-30, -60); g.moveTo(10, -66); g.lineTo(-2, -96); g.moveTo(14, -72); g.lineTo(40, -94); }; g.strokeStyle = inkc; g.lineWidth = 12; st(); g.stroke(); g.strokeStyle = sil || '#e8dcc0'; g.lineWidth = 6; st(); g.stroke(); g.restore(); }); }
  g.restore(); g.restore(); g.restore();
}

// small stuff
export function rat(g, t, o = {}) { const { x, y, s = 1, facing = 1 } = o; g.save(); g.translate(x, y); g.scale(facing * s, s); const w = Math.sin(t * 12) * 3;
  g.beginPath(); g.moveTo(-40, -10); g.quadraticCurveTo(-90, -4 + w, -120, -20); g.lineWidth = 4; g.strokeStyle = '#c88a8a'; g.stroke();
  g.beginPath(); g.ellipse(0, -18, 44, 20, 0, 0, TAU); ink(g, '#8a8078', 4); g.beginPath(); g.moveTo(30, -30); g.quadraticCurveTo(60, -24, 66, -14); g.quadraticCurveTo(50, -4, 30, -6); g.closePath(); ink(g, '#8a8078', 4);
  circle(g, 64, -14, 4, '#d88'); circle(g, 42, -22, 4, '#111'); g.beginPath(); g.ellipse(24, -34, 9, 11, 0, 0, TAU); ink(g, '#c8a0a0', 3); g.restore(); }
export function pigeon(g, t, o = {}) { const { x, y, s = 1, facing = 1 } = o; const pk = Math.max(0, Math.sin(t * 6)) * 8; g.save(); g.translate(x, y); g.scale(facing * s, s);
  g.strokeStyle = '#d06a4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-6, -14); g.lineTo(-8, 0); g.moveTo(6, -14); g.lineTo(8, 0); g.stroke();
  g.beginPath(); g.ellipse(0, -30, 32, 20, -0.1, 0, TAU); ink(g, '#8a90a0', 4); g.beginPath(); g.moveTo(-26, -34); g.lineTo(-50, -26); g.lineTo(-24, -22); ink(g, '#5a6070', 3);
  g.beginPath(); g.arc(26, -50 + pk, 14, 0, TAU); ink(g, '#6a7484', 4); g.beginPath(); g.moveTo(38, -50 + pk); g.lineTo(48, -46 + pk); g.lineTo(38, -44 + pk); ink(g, '#e0c080', 2); circle(g, 28, -52 + pk, 3, '#e07030'); g.restore(); }
export function squirrel(g, t, o = {}) { const { x, y, s = 1, facing = 1, stuck = 0 } = o; g.save(); g.translate(x, y + stuck * 20); g.scale(facing * s, s); const w = Math.sin(t * 14) * 0.2 * (stuck ? 1 : 0.3);
  g.save(); g.rotate(w); g.beginPath(); g.moveTo(-20, -20); g.bezierCurveTo(-90, -40, -80, -130, -30, -120); g.bezierCurveTo(-60, -100, -50, -50, -10, -30); g.closePath(); ink(g, '#9a7a5a', 4); g.restore();
  g.beginPath(); g.ellipse(0, -34, 28, 34, 0.2, 0, TAU); ink(g, '#a88464', 4); g.beginPath(); g.arc(18, -72, 18, 0, TAU); ink(g, '#a88464', 4); g.beginPath(); g.ellipse(10, -90, 6, 9, 0, 0, TAU); ink(g, '#a88464', 3);
  circle(g, 24, -76, 4, '#111'); g.beginPath(); g.ellipse(8, -26, 12, 16, 0, 0, TAU); g.fillStyle = '#efe0c8'; g.fill(); g.restore(); }
export function koala(g, t, o = {}) { const { x, y, s = 1 } = o; g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.ellipse(0, -60, 50, 60, 0, 0, TAU); ink(g, '#9aa0a8', 5); [-50, 50].forEach(ex => { g.beginPath(); g.arc(ex, -140, 30, 0, TAU); ink(g, '#9aa0a8', 5); circle(g, ex, -140, 16, '#efe8f0'); });
  g.beginPath(); g.arc(0, -130, 52, 0, TAU); ink(g, '#9aa0a8', 5); g.beginPath(); g.ellipse(0, -122, 16, 22, 0, 0, TAU); ink(g, '#3a3a40', 3); circle(g, -22, -142, 6, '#111'); circle(g, 22, -142, 6, '#111'); g.restore(); }
export function tapir(g, t, o = {}) { const { x, y, s = 1, facing = 1, sil = null } = o; const c = sil || '#4a4a52', i2 = sil || INK; g.save(); g.translate(x, y); g.scale(facing * s, s);
  [[-60], [-40], [40], [60]].forEach(([lx]) => { g.beginPath(); g.roundRect(lx - 12, -90, 24, 92, 8); ink(g, c, 4, i2); });
  g.beginPath(); g.ellipse(0, -120, 110, 60, 0, 0, TAU); ink(g, c, 6, i2); if (!sil) { g.save(); g.beginPath(); g.ellipse(0, -120, 110, 60, 0, 0, TAU); g.clip(); g.fillStyle = '#e8e4dc'; g.fillRect(-60, -190, 90, 140); g.restore(); g.beginPath(); g.ellipse(0, -120, 110, 60, 0, 0, TAU); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.moveTo(90, -150); g.quadraticCurveTo(150, -160, 170, -120); g.quadraticCurveTo(190, -110, 186, -94); g.quadraticCurveTo(150, -90, 100, -96); g.closePath(); ink(g, c, 5, i2); if (!sil) circle(g, 130, -132, 5, '#111'); g.restore(); }
export function bison(g, t, o = {}) { const { x, y, s = 1, facing = 1, sil = null, sink = 0 } = o; const c = sil || '#5a3e28', i2 = sil || INK; g.save(); g.translate(x, y + sink); g.scale(facing * s, s);
  [[-70], [-50], [50], [72]].forEach(([lx]) => { g.beginPath(); g.roundRect(lx - 12, -100, 24, 102, 8); ink(g, c, 4, i2); });
  g.beginPath(); g.moveTo(-110, -90); g.quadraticCurveTo(-120, -170, -40, -170); g.quadraticCurveTo(40, -250, 110, -190); g.quadraticCurveTo(150, -150, 120, -80); g.quadraticCurveTo(0, -70, -110, -90); g.closePath(); ink(g, c, 6, i2);
  g.beginPath(); g.ellipse(130, -110, 40, 46, 0.3, 0, TAU); ink(g, sil || '#3a2818', 5, i2); if (!sil) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(120, -150); g.quadraticCurveTo(110, -180, 130, -186); g.stroke(); circle(g, 146, -122, 5, '#111'); } g.restore(); }
export function horse(g, t, o = {}) { const { x, y, s = 1, facing = 1, sil = null } = o; const c = sil || '#a0703e', i2 = sil || INK; g.save(); g.translate(x, y); g.scale(facing * s, s);
  [[-70], [-54], [54], [70]].forEach(([lx]) => { g.beginPath(); g.roundRect(lx - 9, -130, 18, 132, 6); ink(g, c, 4, i2); });
  g.beginPath(); g.ellipse(0, -160, 100, 46, 0, 0, TAU); ink(g, c, 6, i2); g.save(); g.translate(80, -180); g.rotate(0.6); g.beginPath(); g.roundRect(-20, -110, 44, 120, 14); ink(g, c, 5, i2); g.restore();
  g.beginPath(); g.ellipse(150, -270, 50, 22, 0.5, 0, TAU); ink(g, c, 5, i2); if (!sil) circle(g, 140, -282, 5, '#111'); g.beginPath(); g.moveTo(-96, -170); g.quadraticCurveTo(-140, -140, -130, -90); g.lineWidth = 14; g.strokeStyle = sil || '#4a2e18'; g.stroke(); g.restore(); }
// mammoth: o.statue paints it as the grey park statue
export function mammoth(g, t, o = {}) { const { x, y, s = 1, facing = 1, statue = false, sil = null, sink = 0 } = o; const c = sil || (statue ? '#7e7a72' : '#7a4e2e'), i2 = sil || INK, tusk = sil || '#f2e8d2'; g.save(); g.translate(x, y + sink); g.scale(facing * s, s);
  [[-90], [-60], [50], [86]].forEach(([lx]) => { g.beginPath(); g.roundRect(lx - 24, -150, 48, 152, 14); ink(g, c, 5, i2); });
  g.beginPath(); g.moveTo(-150, -120); g.quadraticCurveTo(-170, -260, -40, -290); g.quadraticCurveTo(80, -340, 140, -270); g.quadraticCurveTo(190, -200, 150, -110); g.quadraticCurveTo(0, -90, -150, -120); g.closePath(); ink(g, c, 7, i2);
  if (!sil && !statue) { g.strokeStyle = alpha('#3a2010', 0.5); g.lineWidth = 4; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(-130 + i * 20, -140); g.lineTo(-136 + i * 20, -100); g.stroke(); } }
  g.beginPath(); g.moveTo(150, -200); g.quadraticCurveTo(200, -150, 180, -60); g.quadraticCurveTo(178, -30, 196, -20); g.lineTo(170, -16); g.quadraticCurveTo(150, -80, 130, -150); g.closePath(); ink(g, c, 6, i2);
  g.beginPath(); g.moveTo(160, -160); g.quadraticCurveTo(260, -130, 250, -240); g.quadraticCurveTo(236, -170, 150, -180); g.closePath(); ink(g, tusk, 5, i2);
  if (!sil) { circle(g, 150, -236, 6, '#111'); g.beginPath(); g.ellipse(100, -230, 30, 44, 0.2, 0, TAU); ink(g, shade(c, -0.15), 4); }
  if (statue && !sil) { g.fillStyle = alpha('#ffffff', 0.15); g.beginPath(); g.ellipse(0, -260, 90, 18, -0.2, 0, TAU); g.fill(); }
  g.restore(); }
export function sloth(g, t, o = {}) { const { x, y, s = 1, sil = '#3a2a22' } = o; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = sil;
  g.beginPath(); g.ellipse(0, -180, 90, 160, 0.1, 0, TAU); g.fill(); g.beginPath(); g.arc(40, -350, 50, 0, TAU); g.fill(); g.fillRect(-60, -40, 40, 40); g.fillRect(30, -40, 40, 40); g.beginPath(); g.ellipse(-30, -10, 120, 24, 0, 0, TAU); g.fill(); g.lineWidth = 34; g.lineCap = 'round'; g.strokeStyle = sil; g.beginPath(); g.moveTo(40, -260); g.lineTo(130, -200); g.lineTo(150, -150); g.stroke(); g.lineWidth = 8; [0, 1, 2].forEach(i => { g.beginPath(); g.moveTo(150, -150); g.quadraticCurveTo(170 + i * 8, -120, 150 + i * 12, -100); g.stroke(); }); g.restore(); }
