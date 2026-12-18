// engine/stage.js — scene-staging helpers: continuous scenes, a perspective ground plane, ground-sitting poses,
// horror type, a blood-red grade and small wildlife.
//
//   CONTINUOUS SCENES (no teleporting between the shots of one scene)
//     regAbs(id, fn)            register a shot (and its b/c/d parts) with ABSOLUTE time: fn(g, T, t, info)
//     camAt(T, keys)            eased camera between keyframes [[T, z, cx, cy], …] (cx, cy = world point at screen centre, 0..1)
//     lerpPose(a, b, k)         blend two diver poses (no pose pops)
//   GROUND / POSES / FX
//     groundPlane(g, T, cam, { GY, M })   perspective ground strips + path; returns atY(y, fn) to place props at the right depth
//     SEATED / SEATED_SCARED / SEATED_HY  diver poses for sitting ON the ground (hips at ground - SEATED_HY * s)
//     scaryText(g, t, str, x, y, a0, o)   jittery horror lettering with drips (Chiller, falls back to Impact); centred, straight
//     redGrade(g, t, k)                    blood-red screen grade with a pulsing vignette
//     butterfly(), perchBird(), flower(), skyBirds()   small wildlife for detailed surroundings
import { E, registerShot, layer, ease, prog, clamp, lerp, alpha, seg, circle, rr, text, glow, linGrad, radGrad, mix, shade, rng } from './core.js';
import * as W from './worlds.js';

const TAU = Math.PI * 2;

// ---- continuous scenes
export const lerpPose = (a, b, k) => { const o = {}; for (const key of Object.keys(a)) { const va = a[key], vb = b[key] ?? va; o[key] = Array.isArray(va) ? va.map((v, i) => lerp(v, vb[i], k)) : typeof va === 'number' ? lerp(va, vb, k) : va; } return o; };
export function regAbs(id, fn) { ['', 'b', 'c', 'd'].forEach((suf) => registerShot(id + suf, { draw(g, t, info) { const off = info.shot.params?.off || 0; const inf = { ...info, dur: info.dur + off, shot: { ...info.shot, start: info.shot.start - off } }; fn(g, inf.shot.start + t + off, t + off, inf); } })); }
export function camAt(T, K) { let i = 0; while (i < K.length - 2 && T >= K[i + 1][0]) i++; const [t0, z0, x0, y0] = K[i], [t1, z1, x1, y1] = K[i + 1], u = ease.inOut(clamp((T - t0) / Math.max(0.01, t1 - t0)));
  return { z: lerp(z0, z1, u), x: lerp(x0, x1, u) * E.W - E.W / 2 + Math.sin(T * 0.45) * 10, y: lerp(y0, y1, u) * E.H - E.H / 2 + Math.sin(T * 0.33) * 6 }; }

// ---- sitting ON the ground (diver rig): thighs up, shins down to the floor, hips at ground level. Place with y = ground - SEATED_HY * s
export const SEATED_HY = 22;
export const SEATED = { torso: -0.12, head: 0.05, aN: [0.95, 0.55], aF: [0.8, 0.6], lN: [2.05, 1.8], lF: [1.9, 1.65], fN: -0.2, fF: -0.2 };
export const SEATED_SCARED = { ...SEATED, torso: -0.32, head: 0.15, aN: [1.9, 1.2], aF: [1.7, 1.3] };

// ---- perspective ground plane: strips at the depth that matches their screen height (characters stand at depth 1 at GY+20),
// so the floor recedes in true perspective when the camera pushes or pans. M: { ground, fog, mud, leafDark, moss }.
export function groundPlane(g, T, cam, o = {}) { const GY = o.GY ?? E.H * 0.8, M = { ground: '#3b3022', fog: '#e4ecdc', mud: '#5a4630', leafDark: '#1c3c24', moss: '#7a9a3c', ...(o.M || {}) }, path = o.path !== false;
  const dAt = (y) => clamp(1 + (y - (GY + 20)) * 0.0052, 0.62, 1.75), atY = (y, fn) => layer(g, cam, dAt(y), fn);
  const NS = 26, y0 = GY - 52, y1 = E.H * 1.35;
  for (let i = 0; i < NS; i++) { const u = i / NS, y = lerp(y0, y1, u * u), d = dAt(y), haze = clamp(1 - (y - y0) / 220); layer(g, cam, d, (g) => { g.fillStyle = mix(mix(M.ground, M.fog, 0.35 * haze), shade(M.ground, -0.35), clamp((y - GY) / 300)); g.fillRect(-E.W * 1.5, y, E.W * 4, E.H * 2);
    const R = rng(200 + i), pwAt = (yy) => lerp(E.W * 0.06, E.W * 0.9, (yy - y0) / (E.H * 0.6)), cx = E.W * 0.55, yb = y + E.H * 2; if (path) { g.fillStyle = alpha(M.mud, 0.85); g.beginPath(); g.moveTo(cx - pwAt(y) / 2, y); g.lineTo(cx + pwAt(y) / 2, y); g.lineTo(cx + pwAt(yb) / 2, yb); g.lineTo(cx - pwAt(yb) / 2, yb); g.closePath(); g.fill(); }
    const n = 3 + Math.round(u * 6); for (let k = 0; k < n; k++) { g.fillStyle = alpha(k % 3 ? M.leafDark : '#2a2016', 0.55); g.beginPath(); g.ellipse(-E.W * 0.2 + R() * E.W * 1.4, y + R() * 18, (5 + R() * 9) * d, 2.5 * d, R(), 0, TAU); g.fill(); }
    if (i % 3 === 1) { const mx = -E.W * 0.1 + R() * E.W * 1.2, mw = (50 + R() * 40) * d; g.fillStyle = radGrad(g, mx, y + 10, 2, mw, [[0, alpha(M.moss, 0.35)], [1, alpha(M.moss, 0)]]); g.beginPath(); g.ellipse(mx, y + 10, mw, mw * 0.18, 0, 0, TAU); g.fill(); } }); }
  return { dAt, atY }; }

// ---- horror type: jittery lettering with a dark halo and growing blood drips (centred, straight; auto-fits maxW)
export const SCARY_FONT = 'Chiller';
export function scaryText(g, t, str, x, y, a0, o = {}) { const { size = 110, color = '#ff2a22', drip = true, jitter = 1, dur = null, rot = 0 } = o; const k = ease.out(prog(t, a0, a0 + 0.35)); if (k <= 0) return;
  const fade = dur ? 1 - prog(t, a0 + dur, a0 + dur + 0.3) : 1, sc = lerp(1.5, 1, ease.outBack(prog(t, a0, a0 + 0.35))), jx = Math.sin(t * 47) * 2.2 * jitter, jy = Math.cos(t * 39) * 1.6 * jitter;
  g.save(); g.translate(x + jx, y + jy); g.rotate(rot); g.scale(sc, sc); g.globalAlpha *= clamp(k * 1.4) * fade;
  g.font = `400 ${size}px "${SCARY_FONT}", "Impact", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = '4px'; const fw = g.measureText(str).width, mw = o.maxW ?? E.W * 0.78; if (fw > mw) g.scale(mw / fw, mw / fw);
  g.shadowColor = 'rgba(0,0,0,0.95)'; g.shadowBlur = 28; g.lineWidth = size * 0.09; g.strokeStyle = '#0a0000'; g.strokeText(str, 0, 0); g.shadowBlur = 0;
  g.shadowColor = 'rgba(255,30,20,0.55)'; g.shadowBlur = 22; g.fillStyle = color; g.fillText(str, 0, 0); g.shadowBlur = 0;
  if (drip) { const w = g.measureText(str).width, n = Math.max(3, Math.round(str.length / 2.5)); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, dx = -w / 2 + u * w + Math.sin(i * 7.3) * 12, L = size * (0.25 + 0.5 * Math.abs(Math.sin(i * 3.1))) * ease.out(clamp((t - a0 - 0.3 - i * 0.07) / 1.6));
      if (L > 1) { g.fillStyle = color; g.beginPath(); g.moveTo(dx - 4, size * 0.28); g.lineTo(dx + 4, size * 0.28); g.lineTo(dx + 2.5, size * 0.28 + L); g.arc(dx, size * 0.28 + L, 4.5, 0, Math.PI * 2); g.fill(); } } }
  g.restore(); }
// blood-red screen grade with a pulsing vignette and a slow flicker
export function redGrade(g, t, k = 1) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(255,70,60,${0.55 * k})`; g.fillRect(0, 0, E.W, E.H); g.globalCompositeOperation = 'source-over';
  const p = 0.5 + 0.5 * Math.sin(t * 5), v = g.createRadialGradient(E.W / 2, E.H / 2, E.H * 0.25, E.W / 2, E.H / 2, E.W * 0.7); v.addColorStop(0, 'rgba(60,0,0,0)'); v.addColorStop(1, `rgba(40,0,0,${(0.65 + 0.2 * p) * k})`); g.fillStyle = v; g.fillRect(0, 0, E.W, E.H);
  if (Math.sin(t * 13.7) > 0.93) { g.fillStyle = `rgba(255,40,30,${0.12 * k})`; g.fillRect(0, 0, E.W, E.H); } g.restore(); }


// ---- small wildlife for detailed surroundings
const TAUB = TAU;
export function butterfly(g, t, x, y, s = 1, o = {}) { const f = Math.abs(Math.sin(t * (o.rest ? 3 : 14) + (o.seed || 0))) * (o.rest ? 0.5 : 1), c1 = o.c1 || '#ff8a1a', c2 = o.c2 || '#1a1a1a'; g.save(); g.translate(x, y); g.scale(s, s);
  [-1, 1].forEach(d => { g.save(); g.scale(d * (0.25 + 0.75 * (1 - f)), 1); g.fillStyle = c1; g.beginPath(); g.ellipse(14, -10, 16, 13, -0.5, 0, TAUB); g.fill(); g.beginPath(); g.ellipse(10, 9, 10, 9, 0.5, 0, TAUB); g.fill(); g.strokeStyle = c2; g.lineWidth = 2.5; g.beginPath(); g.ellipse(14, -10, 16, 13, -0.5, 0, TAUB); g.stroke(); circle(g, 20, -14, 3, '#fff'); g.restore(); });
  g.fillStyle = c2; g.beginPath(); g.ellipse(0, 0, 3, 13, 0, 0, TAUB); g.fill(); g.strokeStyle = c2; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -12); g.lineTo(-6, -24); g.moveTo(0, -12); g.lineTo(6, -24); g.stroke(); g.restore(); }
export function flower(g, x, y, s, c) { seg(g, [[x, y], [x + 4 * s, y - 60 * s]], 4 * s, '#3a6a2a'); W.leaf(g, x, y - 20 * s, 30 * s, 8 * s, -0.6, '#4a8a3a'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAUB; circle(g, x + 4 * s + Math.cos(a) * 11 * s, y - 60 * s + Math.sin(a) * 11 * s, 8 * s, c); } circle(g, x + 4 * s, y - 60 * s, 6 * s, '#ffd84a'); }
export function perchBird(g, t, x, y, s = 1) { const hop = Math.max(0, Math.sin(t * 1.7)) > 0.97 ? -6 : 0, look = Math.sin(t * 0.9) > 0 ? 1 : -1; g.save(); g.translate(x, y + hop); g.scale(look * s, s); g.fillStyle = '#c8452f'; g.beginPath(); g.ellipse(0, -14, 16, 12, -0.2, 0, TAUB); g.fill(); g.fillStyle = '#3a2a22'; g.beginPath(); g.ellipse(-6, -12, 14, 7, 0.3, 0, TAUB); g.fill(); g.beginPath(); g.moveTo(-14, -10); g.lineTo(-30, -2); g.lineTo(-14, -4); g.fill(); circle(g, 12, -24, 9, '#c8452f'); circle(g, 15, -26, 2.2, '#000'); g.fillStyle = '#f0b030'; g.beginPath(); g.moveTo(20, -24); g.lineTo(28, -22); g.lineTo(20, -20); g.fill(); seg(g, [[-2, -3], [-2, 2]], 2, '#3a2a22'); seg(g, [[4, -3], [4, 2]], 2, '#3a2a22'); g.restore(); }
export function skyBirds(g, t) { for (let i = 0; i < 6; i++) { const p = ((t * 0.045 + i * 0.13) % 1.3) - 0.15; W.bird(g, t + i, { x: lerp(-E.W * 0.1, E.W * 1.1, p) + i * 30, y: E.H * (0.2 + (i % 3) * 0.06) + Math.sin(t + i) * 10, s: 0.3 + (i % 2) * 0.08, color: 'rgba(40,50,46,.75)', seed: i, speed: 2.8 }); } }
