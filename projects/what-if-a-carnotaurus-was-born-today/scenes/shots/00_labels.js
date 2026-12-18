// Text kinds from the reference study: claim (yellow), tag (cream box, red text), danger (red), sfx word (white), ticker.
import { E, ease, prog, text, rr, alpha } from '/engine/core.js';
const INK = '#2a1a12';
const pop = (t, at, d = 0.22) => ease.out(prog(t, at, at + d));
export function claim(g, t, str, x, y, at = 0.5, size = 84) { const k = pop(t, at); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); text(g, str, 0, 0, { size, color: '#ffd23a', stroke: size * 0.2, strokeColor: INK, alpha: k }); g.restore(); }
export function danger(g, t, str, x, y, at = 0.5, size = 76) { const k = pop(t, at); if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(-0.04); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); text(g, str, 0, 0, { size, color: '#e4473a', stroke: size * 0.2, strokeColor: INK, alpha: k }); g.restore(); }
export function sfxWord(g, t, str, x, y, at = 0.3, size = 96, rot = -0.08) { const k = pop(t, at, 0.15); if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); const sc = k < 1 ? 0.5 + 0.7 * k : 1 + 0.03 * Math.sin(t * 20); g.scale(sc, sc); text(g, str, 0, 0, { size, color: '#ffffff', stroke: size * 0.22, strokeColor: '#111', alpha: k }); g.restore(); }
export function tag(g, t, str, x, y, at = 0.5, size = 44, rot = -0.03) {
  const k = pop(t, at); if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha *= k;
  g.font = `700 ${size}px "Fredoka"`; const w = g.measureText(str).width + size * 1.1, h = size * 1.5;
  rr(g, -w / 2, -h / 2, w, h, 10); g.fillStyle = '#f6ecd6'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#d9553e'; g.stroke();
  text(g, str, 0, 2, { size, color: '#d9553e' }); g.restore();
}
export function redX(g, t, x, y, r, at = 0.5) { const k = pop(t, at, 0.25); if (k <= 0) return; g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineWidth = 16; g.strokeStyle = '#e0453a';
  g.beginPath(); g.moveTo(-r, -r); g.lineTo(-r + 2 * r * Math.min(1, k * 2), -r + 2 * r * Math.min(1, k * 2)); g.stroke();
  if (k > 0.5) { const k2 = (k - 0.5) * 2; g.beginPath(); g.moveTo(r, -r); g.lineTo(r - 2 * r * k2, -r + 2 * r * k2); g.stroke(); } g.restore(); }
// cream size board with faint grid (reference "chart board")
export function creamBoard(g) { g.fillStyle = '#f7eedc'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.strokeStyle = alpha('#c9b89a', 0.35); g.lineWidth = 2; for (let x = 0; x < E.W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, E.H); g.stroke(); } for (let y = 0; y < E.H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(E.W, y); g.stroke(); } }
export function dimLine(g, t, x0, x1, y, label, at = 0.5, col = '#e0453a') { const k = ease.inOut(prog(t, at, at + 0.6)); if (k <= 0) return; const xe = x0 + (x1 - x0) * k; g.save(); g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y); g.lineTo(xe, y); g.stroke(); [x0, xe].forEach(xx => { g.beginPath(); g.moveTo(xx, y - 18); g.lineTo(xx, y + 18); g.stroke(); });
  if (k >= 1) text(g, label, (x0 + x1) / 2, y - 44, { size: 58, color: col, stroke: 10, strokeColor: '#f7eedc' }); g.restore(); }
