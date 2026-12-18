// Shared shot helpers for the Smilodon video.
import { E, ease, prog, text, rr, alpha, circle, lerp } from '/engine/core.js';
import { INK } from '/project/scenes/cats.js';
export const push = (t, info, k = 0.05) => 1 + k * ease.inOut(t / info.dur);
// place cats so the jaw hinge lands at (hx, hy)
export const adultHead = (hx, hy, s) => ({ x: hx - 250 * s, y: hy + 330 * s, s });
export const cubHead = (hx, hy, s) => ({ x: hx - 180 * s, y: hy + 230 * s, s, b: 1 });
export const zoomAt = (g, z, cx = E.W / 2, cy = E.H / 2) => { g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); };
export function ringAt(g, t, x, y, rx, ry, at, col = '#e4473a') { const k = ease.out(prog(t, at, at + 0.4)); if (k <= 0) return; g.save(); g.strokeStyle = col; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, -1.6, -1.6 + Math.PI * 2 * k); g.stroke(); g.restore(); }
export function arrow(g, t, x0, y0, x1, y1, at, col = '#e4473a', w = 10) { const k = ease.out(prog(t, at, at + 0.35)); if (k <= 0) return; const xe = lerp(x0, x1, k), ye = lerp(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0);
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke(); g.translate(xe, ye); g.rotate(a); g.beginPath(); g.moveTo(10, 0); g.lineTo(-26, -20); g.lineTo(-26, 20); g.closePath(); g.fill(); g.restore(); }
export function counter(g, t, to, at, dur, x, y, size = 130, suffix = '', col = '#ffd23a', from = 0) { if (t < at) return; const n = Math.round(lerp(from, to, ease.out(prog(t, at, at + dur))));
  text(g, n.toLocaleString('en-US') + suffix, x, y, { size, color: col, stroke: size * 0.18, strokeColor: INK }); }
export function darkCard(g, col = '#1e1410') { g.fillStyle = col; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); }
// "CLOSE CALL #n" stamp with the ladder row (coyotes, tar, freeway)
export function callStamp(g, t, n, at = 0.2) {
  const k = ease.out(prog(t, at, at + 0.2)); if (k <= 0) return;
  g.save(); g.translate(E.W / 2, E.H * 0.42); g.rotate(-0.08); const sc = 1.6 - 0.6 * k; g.scale(sc, sc); g.globalAlpha = k;
  rr(g, -420, -90, 840, 180, 20); g.fillStyle = alpha('#f6ecd6', 0.92); g.fill(); g.lineWidth = 14; g.strokeStyle = '#d9553e'; g.stroke();
  text(g, `CLOSE CALL #${n}`, 0, 4, { size: 104, color: '#d9553e' }); g.restore();
  const names = ['COYOTES', 'TAR', 'FREEWAY'];
  for (let i = 0; i < 3; i++) { const kk = ease.out(prog(t, at + 0.4 + i * 0.1, at + 0.6 + i * 0.1)); if (kk <= 0) continue; const bx = E.W / 2 + (i - 1) * 320, by = E.H * 0.78;
    g.save(); g.globalAlpha = kk; rr(g, bx - 140, by - 50, 280, 100, 14); g.fillStyle = i < n ? '#f6ecd6' : alpha('#f6ecd6', 0.35); g.fill(); g.lineWidth = 5; g.strokeStyle = i < n ? '#d9553e' : alpha('#d9553e', 0.4); g.stroke();
    text(g, i < n ? names[i] + ' ✓' : '?', bx, by + 2, { size: 40, color: i < n ? '#d9553e' : alpha('#d9553e', 0.5) }); g.restore(); }
}
// pop-in icon helper: draws fn(g) scaled in at time at
export function popIn(g, t, at, x, y, fn, s = 1) { const k = ease.out(prog(t, at, at + 0.25)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(s * (0.6 + 0.4 * k), s * (0.6 + 0.4 * k)); g.globalAlpha *= k; fn(g); g.restore(); }
// bar for charts (vertical), grows at `at`
export function bar(g, t, x, base, w, h, at, col, label, val) { const k = ease.inOut(prog(t, at, at + 0.8)), hh = h * k;
  rr(g, x - w / 2, base - hh, w, Math.max(hh, 1), 10); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  text(g, label, x, base + 50, { size: 44, color: INK }); if (k > 0.95 && val) text(g, val, x, base - hh - 40, { size: 56, color: col, stroke: 10, strokeColor: INK }); }
// simple stamp ("NOT PROVEN", "WRONG")
export function stamp(g, t, str, x, y, at, size = 110, col = '#d9553e', rot = -0.1) { const k = ease.out(prog(t, at, at + 0.18)); if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); const sc = 1.7 - 0.7 * k; g.scale(sc, sc); g.globalAlpha = k;
  g.font = `700 ${size}px "Fredoka"`; const w = g.measureText(str).width + size * 0.8; rr(g, -w / 2, -size * 0.75, w, size * 1.5, 18); g.lineWidth = 12; g.strokeStyle = col; g.stroke(); text(g, str, 0, 4, { size, color: col }); g.restore(); }
// human face close-up with mouth (o.open 0..1)
export function face(g, t, x, y, s = 1, open = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, 0, 200, 0, Math.PI * 2); g.fillStyle = '#f7f3ea'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  [-70, 70].forEach(ex => { circle(g, ex, -40, 40, '#fff'); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); circle(g, ex, -36, 18, '#1a120c'); });
  g.beginPath(); g.ellipse(0, 90, 60, 10 + 70 * open, 0, 0, Math.PI * 2); g.fillStyle = '#7a2a2a'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.restore(); }
// protractor arc showing an angle (deg) opening from direction a0
export function angleArc(g, t, x, y, r, deg, a0, at, label, col = '#e4473a') { const k = ease.inOut(prog(t, at, at + 0.8)); if (k <= 0) return; const a1 = a0 + deg * Math.PI / 180 * k;
  g.save(); g.fillStyle = alpha(col, 0.25); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0, a1); g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); g.restore();
  if (k > 0.95) { const am = (a0 + a1) / 2; text(g, label, x + Math.cos(am) * (r + 90), y + Math.sin(am) * (r + 90), { size: 80, color: col, stroke: 14, strokeColor: INK }); } }
