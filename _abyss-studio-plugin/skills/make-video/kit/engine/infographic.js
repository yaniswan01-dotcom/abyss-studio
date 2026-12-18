// engine/infographic.js — Abyss Studio documentary overlays. Typography: Montserrat caps, wide tracking.
// White = labels, gold = the key number / era, coral = alarming values, orange = "YOU". Everything animates in
// on the spoken word (pass `at` = local seconds, e.g. atWord(info, 'twelve')).
import { E, S, V, mood, layer, clamp, lerp, ease, prog, rng, noise, alpha, mix, shade, linGrad, radGrad, glow, circle, seg, rr, text, measure, wordTime, getShot, FONTS } from './core.js';

const TAU = Math.PI * 2;
const F = () => FONTS.info;
const ui = () => S().ui;
// local time (seconds into this shot) when `word` is spoken, or the fallback
export function atWord(info, word, fallback = 0.3) { const w = wordTime(word, info.shot.start - 0.05); return w == null || w > info.shot.end ? fallback : Math.max(0, w - info.shot.start); }
const inK = (t, at, d = 0.45) => ease.out(prog(t, at, at + d));
const outK = (t, dur, d = 0.35) => (dur ? 1 - prog(t, dur - d, dur) : 1);

// spaced caps label
export function caps(g, str, x, y, o = {}) {
  const { size = V(24, 30), color = ui().cream, align = 'center', spacing = 4, a = 1, weight = 700, glowA = 0 } = o;
  text(g, str.toUpperCase(), x, y, { size, font: F(), weight, color, align, spacing, alpha: a, glow: glowA ? 14 : 0, glowColor: alpha(color, glowA) });
}
// black rounded pill label ("SAME WEIGHT")
export function pill(g, str, x, y, o = {}) {
  const { size = V(20, 26), a = 1, color = ui().cream, bg = ui().pill || 'rgba(8,10,14,.9)' } = o; if (a <= 0) return;
  const w = measure(g, str.toUpperCase(), size, F(), 700) + str.length * 3 + size * 1.4, h = size * 1.7;
  g.save(); g.globalAlpha *= a; rr(g, x - w / 2, y - h / 2, w, h, h * 0.25); g.fillStyle = bg; g.fill(); g.restore();
  caps(g, str, x, y + 1, { size, color, a, spacing: 3 });
}
// dark navy grid board (all charts, size comparisons, timelines, maps)
export function gridBoard(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'info'); const step = o.step ?? 64;
  layer(g, cam, 0.2, g => {
    g.fillStyle = radGrad(g, E.W * 0.5, E.H * 0.42, 60, E.W * 0.85, [M.sky[0], M.sky[1], M.sky[2]]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    g.strokeStyle = M.grid; g.lineWidth = 1; g.beginPath();
    for (let x = -E.W; x <= E.W * 2; x += step) { g.moveTo(x, -E.H); g.lineTo(x, E.H * 2); }
    for (let y = -E.H; y <= E.H * 2; y += step) { g.moveTo(-E.W, y); g.lineTo(E.W * 2, y); } g.stroke();
  });
  if (o.snow !== false) { const R = rng(17); layer(g, cam, 0.5, g => { for (let i = 0; i < 40; i++) { const x = ((R() * E.W * 1.4 + t * 6 * (0.5 + R())) % (E.W * 1.4)) - E.W * 0.2, y = R() * E.H; circle(g, x, y, 1 + R() * 1.6, alpha(M.particle, 0.25)); } }); }
  return { M };
}
// "66 MILLION YEARS AGO" era / chapter title: letters fade in left→right, subtitle + hairline
export function eraTitle(g, t, o = {}) {
  const { str = '66 MILLION YEARS AGO', sub = null, x = E.W / 2, y = E.H * V(0.16, 0.2), size = V(46, 52), at = 0.1, dur = null, color = ui().cream, gold = false } = o;
  const k = inK(t, at, 0.9) * outK(t, dur, 0.5); if (k <= 0) return;
  const s = str.toUpperCase(), total = measure(g, s, size, F(), 800) + s.length * 6; let xx = x - total / 2;
  for (let i = 0; i < s.length; i++) { const ch = s[i], w = measure(g, ch, size, F(), 800) + 6, a = clamp(k * (s.length + 4) / 4 - i / 4) * outK(t, dur, 0.5);
    text(g, ch, xx + w / 2, y, { size, font: F(), weight: 800, color: gold ? ui().gold : color, alpha: a, glow: 10, glowColor: 'rgba(0,0,0,.6)' }); xx += w; }
  if (sub) { const a2 = inK(t, at + 0.5, 0.6) * outK(t, dur, 0.5); g.fillStyle = alpha(color, 0.5 * a2); g.fillRect(x - total * 0.18, y + size * 0.72, total * 0.36, 2); caps(g, sub, x, y + size * 1.25, { size: size * 0.38, a: a2 * 0.85, spacing: 5 }); }
}
// stat next to an object: "-1.5 °C" (+ small caption line)
export function stat(g, t, o = {}) {
  const { str = '-1.5 °C', sub = null, x = E.W * 0.6, y = E.H * 0.4, size = V(64, 72), at = 0.2, dur = null, color = ui().cream, align = 'left' } = o;
  const k = inK(t, at, 0.4) * outK(t, dur); if (k <= 0) return; const dy = (1 - k) * 14;
  if (o.plate) { const w = Math.max(measure(g, str, size, F(), 800) + str.length * 2, sub ? measure(g, sub.toUpperCase(), size * 0.26, F(), 700) + sub.length * 3 : 0) + size * 0.8, h = size * (sub ? 1.75 : 1.3), x0 = align === 'left' ? x - size * 0.4 : align === 'right' ? x - w + size * 0.4 : x - w / 2;
    g.save(); g.globalAlpha *= k * 0.85; rr(g, x0, y - size * 0.65 + dy, w, h, size * 0.18); g.fillStyle = ui().pill || 'rgba(8,10,14,.9)'; g.fill(); g.restore(); }
  text(g, str, x, y + dy, { size, font: F(), weight: 800, color, align, alpha: k, spacing: 2 });
  if (sub) caps(g, sub, x, y + size * 0.82 + dy, { size: size * 0.26, align, a: k * 0.8, spacing: 3 });
}
// big centred number / phrase on the dark board ("1776", "~9 IN 10 HAVE ONE"); count = [from, to] animates digits
export function bigStat(g, t, o = {}) {
  const { str = null, count = null, fmt = (v) => String(Math.round(v)), x = E.W / 2, y = E.H / 2, size = V(120, 120), at = 0.1, dur = null, countDur = 1.2, color = ui().cream, sub = null, glowColor = null } = o;
  const k = inK(t, at, 0.5) * outK(t, dur); if (k <= 0) return; const s = 0.92 + 0.08 * ease.outBack(prog(t, at, at + 0.5));
  const val = count ? fmt(lerp(count[0], count[1], ease.out(prog(t, at, at + countDur)))) : str;
  g.save(); g.translate(x, y); g.scale(s, s); text(g, val, 0, 0, { size, font: F(), weight: 800, color, alpha: k, spacing: 4, glow: glowColor ? 30 : 0, glowColor: glowColor || undefined }); g.restore();
  if (sub) caps(g, sub, x, y + size * 0.75, { size: size * 0.2, a: k * 0.8 });
}
// measurement line that draws outward from the centre, with end ticks and a label ("~4 M")
export function measureLine(g, t, o = {}) {
  const { x1 = 600, x2 = 1300, y = 700, label = null, at = 0.2, d = 0.6, color = ui().gold, tick = 14, above = true, size = V(22, 28), w = 3, dur = null } = o;
  const k = ease.inOut(prog(t, at, at + d)) * outK(t, dur); if (k <= 0) return; const cx = (x1 + x2) / 2, hw = (x2 - x1) / 2 * k;
  g.save(); g.shadowColor = alpha(color, 0.6); g.shadowBlur = 8; seg(g, [[cx - hw, y], [cx + hw, y]], w, color);
  if (k > 0.98) { seg(g, [[x1, y - tick], [x1, y + tick]], w, color); seg(g, [[x2, y - tick], [x2, y + tick]], w, color); } g.restore();
  if (label) caps(g, label, cx, y + (above ? -size * 1.2 : size * 1.4), { size, color, a: clamp((k - 0.6) / 0.4), weight: 800 });
}
// horizontal bar chart ("BITE FORCE"): bars grow one after another, values count up
export function barChart(g, t, o = {}) {
  const { title = 'BITE FORCE', sub = null, bars = [], x = E.W * V(0.3, 0.12), y = E.H * V(0.42, 0.4), w = E.W * V(0.36, 0.6), barH = V(44, 56), gap = V(54, 70), at = 0.2, stagger = 0.5, dur = null, labelW = V(40, 0) } = o;
  const max = o.max ?? Math.max(...bars.map(b => b.value)); const ka = inK(t, at, 0.4) * outK(t, dur); if (ka <= 0) return;
  caps(g, title, E.W / 2, y - V(170, 200), { size: V(40, 46), weight: 800, a: ka, spacing: 5 }); if (sub) caps(g, sub, E.W / 2, y - V(120, 145), { size: V(15, 20), a: ka * 0.7 });
  seg(g, [[x, y - gap * 0.5], [x, y + bars.length * (barH + gap) - gap * 0.4]], 2, alpha(ui().cream, 0.35 * ka));
  bars.forEach((b, i) => {
    const bt = b.at ?? at + 0.35 + i * stagger, k = ease.out(prog(t, bt, bt + 0.9)) * outK(t, dur), yy = y + i * (barH + gap), col = b.color || (i === 0 ? ui().accent : ui().blueprint);
    caps(g, b.label, x - 24 - labelW, yy + barH / 2, { size: V(19, 22), align: 'right', a: ka, weight: 800 });
    const bw = Math.max(6, (b.value / max) * w * k);
    g.save(); g.shadowColor = alpha(col, 0.8); g.shadowBlur = 22; rr(g, x, yy, bw, barH, 5); g.fillStyle = linGrad(g, 0, yy, 0, yy + barH, [shade(col, 0.2), col]); g.fill(); g.restore();
    g.strokeStyle = alpha('#ffffff', 0.4); g.lineWidth = 1.5; rr(g, x, yy, bw, barH, 5); g.stroke();
    if (b.text && k > 0.05) caps(g, typeof b.text === 'function' ? b.text(k) : b.text, x + bw + 22, yy + barH / 2, { size: V(22, 26), align: 'left', color: col, a: clamp(k * 2), weight: 800 });
  });
}
// geological / history timeline with ticks, a marker that slides, and a gold label ("360 MILLION YEARS AGO")
export function timeline(g, t, o = {}) {
  const { ticks = ['4 BILLION', '3 BILLION', '2 BILLION', '1 BILLION', 'NOW'], x1 = E.W * 0.2, x2 = E.W * 0.84, y = E.H * 0.38, from = 0, to = 0.92, at = 0.2, d = 1.4, label = null, pin = null, dur = null } = o;
  const ka = inK(t, at, 0.4) * outK(t, dur); if (ka <= 0) return;
  seg(g, [[x1, y], [x2, y]], 3, alpha(ui().cream, 0.85 * ka));
  ticks.forEach((tk, i) => { const xx = lerp(x1, x2, i / (ticks.length - 1)); seg(g, [[xx, y - 9], [xx, y + 9]], 2, alpha(ui().cream, 0.8 * ka)); caps(g, tk, xx, y + 36, { size: V(14, 18), a: ka * 0.75, spacing: 2 }); });
  if (pin != null) { const px = lerp(x1, x2, pin); seg(g, [[px, y], [px, y - 34]], 2, alpha(ui().cream, ka)); circle(g, px, y - 40, 8, alpha(ui().cream, ka)); }
  const m = lerp(from, to, ease.inOut(prog(t, at + 0.3, at + 0.3 + d))), mx = lerp(x1, x2, m);
  g.fillStyle = alpha(ui().gold, ka); g.beginPath(); g.moveTo(mx, y - 12); g.lineTo(mx - 10, y - 30); g.lineTo(mx + 10, y - 30); g.closePath(); g.fill(); glow(g, mx, y - 20, 40, ui().gold, 0.3 * ka);
  if (label) caps(g, label, E.W / 2, y + V(150, 180), { size: V(44, 50), color: ui().gold, weight: 800, a: inK(t, at + 0.3 + d * 0.6, 0.5) * ka, spacing: 3 });
}
// pinned polaroid of a frozen moment. snap(g) draws the full-frame scene (it is rendered offscreen once per frame).
// k: 0 = full frame (the live shot), 1 = settled polaroid. Use freezeK(t, at) for the standard 0.7 s shrink.
const _snapPool = {};
export function polaroid(g, t, o = {}) {
  const { snap, caption = '', k = 1, x = E.W / 2, y = E.H * 0.47, w = E.W * V(0.42, 0.72), rotEnd = -0.06, pinColor = ui().stamp || '#e2453c' } = o;
  const kk = ease.inOut(clamp(k)); const fw = lerp(E.W, w, kk), fh = fw * (E.H / E.W), pad = lerp(0, fw * 0.045, kk), bottom = lerp(0, fw * 0.17, kk);
  const cx = lerp(E.W / 2, x, kk), cy = lerp(E.H / 2, y, kk), r = lerp(0, rotEnd, kk);
  const id = `${Math.round(E.W * E.PX)}x${Math.round(E.H * E.PX)}`; let c = _snapPool[id]; if (!c) { c = _snapPool[id] = document.createElement('canvas'); c.width = Math.round(E.W * E.PX); c.height = Math.round(E.H * E.PX); }
  const x2 = c.getContext('2d'); x2.setTransform(E.PX, 0, 0, E.PX, 0, 0); x2.fillStyle = '#000'; x2.fillRect(0, 0, E.W, E.H); snap(x2);
  g.save(); g.translate(cx, cy); g.rotate(r);
  if (kk > 0.01) { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40 * kk; g.shadowOffsetY = 14 * kk; g.fillStyle = '#f4f1ea'; g.fillRect(-fw / 2 - pad, -fh / 2 - pad, fw + pad * 2, fh + pad + bottom); g.shadowColor = 'transparent'; }
  g.drawImage(c, -fw / 2, -fh / 2, fw, fh);
  if (kk > 0.01) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.strokeRect(-fw / 2, -fh / 2, fw, fh);
    if (caption) text(g, caption.toUpperCase(), 0, fh / 2 + bottom * 0.55, { size: Math.max(12, fw * 0.028), font: F(), weight: 800, color: alpha('#2a2a2a', kk), spacing: 3 });
    const pk = clamp((k - 0.85) / 0.15); if (pk > 0) { circle(g, 0, -fh / 2 - pad * 0.4, 9 * pk, pinColor); circle(g, -2, -fh / 2 - pad * 0.4 - 2, 3 * pk, alpha('#ffffff', 0.7)); } }
  g.restore();
}
export const freezeK = (t, at = 0, d = 0.7) => prog(t, at, at + d);
// snapshot of another shot at its local time lt (default: its last frame) → use as polaroid({ snap: snapOf('s008') })
export function snapOf(id, lt = null) {
  return (gg) => { const sh = E.shots.find(s => s.id === id), def = getShot(id); if (!sh || !def || def.kind === '3d') return; const dur = sh.end - sh.start, tt = lt ?? dur - 1 / E.fps;
    def.draw(gg, tt, { ...(sh.params || {}), shot: sh, dur, globalT: sh.start + tt, p: tt / dur, line: sh.line }); };
}
// red "NEVER VERIFIED" stamp that slams in
export function stamp(g, t, o = {}) {
  const { str = 'NEVER VERIFIED', x = E.W * 0.7, y = E.H * 0.3, rot = -0.08, size = V(34, 40), at = 0.3, dur = null, color = ui().stamp || '#e2453c' } = o;
  const k = prog(t, at, at + 0.25); if (k <= 0) return; const s = lerp(1.8, 1, ease.out(k)), a = clamp(k * 1.5) * outK(t, dur);
  const w = measure(g, str, size, F(), 800) + str.length * 4 + size * 1.2, h = size * 1.6;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha *= a; g.strokeStyle = color; g.lineWidth = 4; g.strokeRect(-w / 2, -h / 2, w, h); g.restore();
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); text(g, str.toUpperCase(), 0, 2, { size, font: F(), weight: 800, color, spacing: 4, alpha: a }); g.restore();
}
// dashed outline box (unverified / hypothetical size, highlight region)
export function dashedBox(g, t, o = {}) {
  const { x = 1000, y = 400, w = 600, h = 200, at = 0, color = ui().stamp || '#e2453c', a = 0.9, dash = [10, 8] } = o; const k = inK(t, at, 0.4); if (k <= 0) return;
  g.save(); g.setLineDash(dash); g.lineDashOffset = -t * 20; g.strokeStyle = alpha(color, a * k); g.lineWidth = 2.5; g.strokeRect(x, y, w, h); g.restore();
}
// map pin / "YOU ARE HERE" marker with pulse
export function mapPin(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 2, label = 'YOU ARE HERE', at = 0.2, color = ui().cream } = o; const k = inK(t, at, 0.35); if (k <= 0) return;
  const p = (t * 0.8) % 1; g.strokeStyle = alpha(color, (1 - p) * 0.7 * k); g.lineWidth = 2; g.beginPath(); g.arc(x, y, 8 + p * 40, 0, TAU); g.stroke();
  circle(g, x, y, 9 * k, alpha('#000', 0.6)); circle(g, x, y, 6 * k, color);
  if (label) caps(g, label, x, y - 26, { size: V(16, 22), a: k, weight: 800 });
}
// concentric sensing rings (electric field, sonar, heartbeat, echolocation)
export function sonar(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 2, rings = 4, maxR = 260, period = 2.4, color = ui().blueprint, label = null, at = 0, static: st = true } = o; const k = inK(t, at, 0.5); if (k <= 0) return;
  g.save(); g.lineWidth = 2;
  if (st) for (let i = 1; i <= rings; i++) { g.strokeStyle = alpha(color, 0.25 * k); g.beginPath(); g.arc(x, y, maxR * i / rings, 0, TAU); g.stroke(); }
  for (let i = 0; i < 2; i++) { const p = ((t / period) + i / 2) % 1; g.strokeStyle = alpha(color, 0.8 * (1 - p) * k); g.beginPath(); g.arc(x, y, maxR * p, 0, TAU); g.stroke(); }
  g.restore(); glow(g, x, y, 40, color, 0.6 * k); circle(g, x, y, 6, alpha(color, k));
  if (label) caps(g, label, x, y - maxR - 30, { size: V(16, 22), a: k * 0.9, weight: 800 });
}
// photo / footage still with slow Ken Burns + tiny credit line bottom-left. img = await loadImage('/project/input/images/x.jpg')
export function photo(g, t, img, o = {}) {
  const { dur = 4, z = [1.0, 1.08], pan = [[0, 0], [-30, -10]], credit = null, a = 1, fit = 'cover' } = o; if (!img || !img.width) return;
  const k = ease.inOut(clamp(t / dur)), zz = lerp(z[0], z[1], k), px = lerp(pan[0][0], pan[1][0], k), py = lerp(pan[0][1], pan[1][1], k);
  const sc = (fit === 'cover' ? Math.max(E.W / img.width, E.H / img.height) : Math.min(E.W / img.width, E.H / img.height)) * zz;
  g.save(); g.globalAlpha *= a; g.drawImage(img, E.W / 2 - img.width * sc / 2 + px, E.H / 2 - img.height * sc / 2 + py, img.width * sc, img.height * sc); g.restore();
  if (credit) text(g, credit, V(28, 30), E.H - V(26, 120), { size: V(13, 18), font: F(), weight: 600, color: alpha('#ffffff', 0.55 * a), align: 'left' });
}
export function loadImage(url) { return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => { console.log('ERROR image missing', url); res(null); }; im.src = url; }); }
// thin line-drawing reference objects for size comparisons (bus, car, person, house)
export function refObject(g, kind, x, y, w, o = {}) {
  const { color = ui().gold, a = 1, lw = 2.5, k = 1 } = o; if (k <= 0) return; g.save(); g.globalAlpha *= a * clamp(k * 1.5); g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = 'round'; g.shadowColor = alpha(color, 0.5); g.shadowBlur = 6;
  const h = kind === 'bus' ? w * 0.27 : kind === 'car' ? w * 0.32 : w;
  if (kind === 'bus') { rr(g, x, y - h, w, h * 0.86, h * 0.1); g.stroke(); for (let i = 0; i < 7; i++) g.strokeRect(x + w * 0.04 + i * w * 0.13, y - h * 0.9, w * 0.1, h * 0.32); g.strokeRect(x + w * 0.92, y - h * 0.9, w * 0.05, h * 0.62); [0.2, 0.78].forEach(u => { g.beginPath(); g.arc(x + w * u, y - h * 0.14, h * 0.13, 0, TAU); g.stroke(); }); }
  else if (kind === 'car') { g.beginPath(); g.moveTo(x, y - h * 0.3); g.lineTo(x + w * 0.05, y - h * 0.55); g.lineTo(x + w * 0.28, y - h * 0.6); g.lineTo(x + w * 0.4, y - h); g.lineTo(x + w * 0.72, y - h); g.lineTo(x + w * 0.85, y - h * 0.6); g.lineTo(x + w, y - h * 0.5); g.lineTo(x + w, y - h * 0.25); g.lineTo(x, y - h * 0.25); g.closePath(); g.stroke(); [0.2, 0.8].forEach(u => { g.beginPath(); g.arc(x + w * u, y - h * 0.22, h * 0.2, 0, TAU); g.stroke(); }); }
  else if (kind === 'house') { g.strokeRect(x, y - w * 0.6, w, w * 0.6); g.beginPath(); g.moveTo(x - w * 0.05, y - w * 0.6); g.lineTo(x + w / 2, y - w); g.lineTo(x + w * 1.05, y - w * 0.6); g.stroke(); g.strokeRect(x + w * 0.42, y - w * 0.3, w * 0.16, w * 0.3); }
  g.restore(); return h;
}
// curved callout arrow (the thumbnail-style red/white arrow) from (x1,y1) to (x2,y2)
export function arrow(g, t, o = {}) {
  const { x1 = 400, y1 = 300, x2 = 600, y2 = 500, bend = 0.25, color = ui().cream, w = 5, at = 0, d = 0.4 } = o; const k = ease.out(prog(t, at, at + d)); if (k <= 0) return;
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend; const N = 24, pts = [];
  for (let i = 0; i <= N * k; i++) { const u = i / N; pts.push([(1 - u) ** 2 * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * my + u * u * y2]); }
  if (pts.length < 2) return; seg(g, pts, w, color); const [ax, ay] = pts[pts.length - 1], [bx, by] = pts[pts.length - 2], ang = Math.atan2(ay - by, ax - bx);
  g.fillStyle = color; g.beginPath(); g.moveTo(ax + Math.cos(ang) * 10, ay + Math.sin(ang) * 10); g.lineTo(ax + Math.cos(ang + 2.5) * 24, ay + Math.sin(ang + 2.5) * 24); g.lineTo(ax + Math.cos(ang - 2.5) * 24, ay + Math.sin(ang - 2.5) * 24); g.closePath(); g.fill();
}
// lens "porthole" inset (dashed ring showing what is inside something, e.g. fish in a stomach)
export function porthole(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 2, rx = 160, ry = 70, draw = null, at = 0, color = ui().cream } = o; const k = inK(t, at, 0.4); if (k <= 0) return;
  g.save(); g.beginPath(); g.ellipse(x, y, rx * k, ry * k, 0, 0, TAU); g.fillStyle = 'rgba(4,10,16,.82)'; g.fill(); g.clip(); if (draw) draw(g, k); g.restore();
  g.save(); g.setLineDash([6, 6]); g.strokeStyle = alpha(color, 0.85 * k); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, rx * k, ry * k, 0, 0, TAU); g.stroke(); g.restore();
}

// flowing dashed sense trails (smell / sound / electric field) — see detail.js
export { senseTrail } from './detail.js';
