// engine/hud2d.js — "real world" overlays and running HUDs (from the Carnotaurus/Allosaurus study):
// camera frames (trail cam, phone REC, LIVE news, night vision, BREAKING), age tag, score pill, choice menu, light-board label.
import { E, ease, prog, alpha, rr, text, veil, circle, seg } from './core.js';

const CARD = '#26262c', CREAM = '#f6f1e6', ORANGE = '#f2a33a';
const pop = (t, at, d = 0.25) => ease.out(prog(t, at, at + d));

// Draw over a finished shot. kind: 'trail' | 'night' | 'rec' | 'live' | 'breaking'. stamp: bottom text (time/date/cam).
export function camFrame(g, t, { kind = 'rec', stamp = '', label = '' } = {}) {
  const { W, H } = E, m = 44;
  if (kind === 'trail' || kind === 'night') { // grade the shot underneath: grey or green, grainy, dim
    g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.restore();
    if (kind === 'night') veil(g, '#2cff6a', 0.22, 'multiply'), veil(g, '#1f7a3a', 0.18, 'screen');
    for (let i = 0; i < 900; i++) { const x = (i * 7919 + Math.floor(t * 24) * 104729) % W, y = (i * 6271 + Math.floor(t * 24) * 7907) % H; g.fillStyle = alpha('#fff', 0.08); g.fillRect(x, y, 2, 2); }
    g.fillStyle = '#000'; g.fillRect(0, H - 64, W, 64);
    text(g, stamp || 'CAM 01   07/14   02:13 AM', m, H - 32, { size: 30, color: '#e8e8e8', font: 'DejaVu Sans Mono', weight: 700, align: 'left' });
    text(g, kind === 'night' ? 'IR ●' : 'TRAILCAM', W - m, H - 32, { size: 30, color: '#e8e8e8', font: 'DejaVu Sans Mono', weight: 700, align: 'right' });
    return;
  }
  // corner brackets
  g.save(); g.strokeStyle = alpha('#fff', 0.9); g.lineWidth = 6; const L = 70;
  [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => { g.beginPath(); g.moveTo(x, y + L * sy); g.lineTo(x, y); g.lineTo(x + L * sx, y); g.stroke(); }); g.restore();
  if (kind === 'rec') { if (Math.floor(t * 2) % 2 === 0) circle(g, m + 40, m + 44, 14, '#e33'); text(g, 'REC', m + 64, m + 44, { size: 34, color: '#fff', weight: 800, align: 'left' });
    const s = Math.floor(t); text(g, stamp || `00:00:${String(s).padStart(2, '0')}`, W - m - 20, m + 44, { size: 34, color: '#fff', font: 'DejaVu Sans Mono', weight: 700, align: 'right' }); }
  if (kind === 'live') { rr(g, m + 20, m + 22, 120, 48, 8); g.fillStyle = '#d92b2b'; g.fill(); text(g, 'LIVE', m + 80, m + 46, { size: 32, color: '#fff', weight: 900 }); if (stamp) text(g, stamp, W - m - 20, m + 46, { size: 30, color: '#fff', weight: 700, align: 'right' }); }
  if (kind === 'breaking' || label) { const k = pop(t, 0.2, 0.35), y = H - 170; g.save(); g.globalAlpha *= k;
    rr(g, 120, y, 300, 70, 6); g.fillStyle = '#d92b2b'; g.fill(); text(g, 'BREAKING', 270, y + 36, { size: 38, color: '#fff', weight: 900 });
    rr(g, 420, y, W - 540, 70, 6); g.fillStyle = '#fff'; g.fill(); text(g, label || stamp, 450, y + 36, { size: 40, color: '#111', weight: 900, align: 'left' }); g.restore(); }
}

// Running age/size tag, top-left. age: 'AGE 5', size: '≈6.8 m long'. fill (0..1) grows the bar.
export function ageTag(g, t, { age = 'AGE 1', size = '', fill = 0.3, at = 0, x = 60, y = 60 } = {}) {
  const k = pop(t, at); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(x, y);
  rr(g, 0, 0, 360, 112, 16); g.fillStyle = alpha(CARD, 0.92); g.fill();
  text(g, age, 24, 34, { size: 40, color: CREAM, weight: 900, align: 'left' }); if (size) text(g, size, 24, 70, { size: 24, color: alpha(CREAM, 0.75), weight: 700, align: 'left' });
  rr(g, 24, 88, 312, 10, 5); g.fillStyle = alpha(CREAM, 0.15); g.fill(); rr(g, 24, 88, Math.max(10, 312 * fill), 10, 5); g.fillStyle = ORANGE; g.fill(); g.restore();
}

// Two-sided scoreboard pill: scorePill(g, t, { left: 'PACK', right: 'LONER', a: 2, b: 1 }). big = centred title card version.
export function scorePill(g, t, { left = 'A', right = 'B', a = 0, b = 0, at = 0, big = false, x = E.W / 2, y = 70 } = {}) {
  const k = pop(t, at); if (k <= 0) return; const s = big ? 2 : 1; g.save(); g.globalAlpha *= k; g.translate(big ? E.W / 2 : x, big ? E.H / 2 : y); g.scale(s * (0.9 + 0.1 * k), s * (0.9 + 0.1 * k));
  rr(g, -230, -34, 460, 68, 34); g.fillStyle = alpha(CARD, 0.94); g.fill();
  text(g, left, -120, 2, { size: 32, color: '#8fdc7a', weight: 900 }); text(g, `${a} : ${b}`, 0, 2, { size: 34, color: CREAM, weight: 900 }); text(g, right, 120, 2, { size: 32, color: ORANGE, weight: 900 }); g.restore();
}

// Choice menu card ("ARGENTINA'S CHOICE"); pick = index highlighted in red from time pickAt.
export function choiceMenu(g, t, { title = 'YOUR CHOICE', options = ['ONE', 'TWO', 'THREE'], pick = -1, pickAt = 1.5, at = 0, x = E.W * 0.3, y = E.H * 0.3 } = {}) {
  const k = pop(t, at); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(x, y); const w = 760, h = 110 + options.length * 78;
  rr(g, 0, 0, w, h, 20); g.fillStyle = alpha(CARD, 0.94); g.fill(); text(g, title, 36, 54, { size: 34, color: ORANGE, weight: 900, align: 'left' });
  options.forEach((o, i) => { const yy = 96 + i * 78, on = i === pick && t >= pickAt; rr(g, 28, yy, w - 56, 62, 10); g.fillStyle = on ? '#d9363e' : alpha(CREAM, 0.06); g.fill();
    text(g, `${i + 1}. ${o}`, 54, yy + 32, { size: 30, color: on ? '#fff' : alpha(CREAM, 0.7), weight: 800, align: 'left' }); }); g.restore();
}

// Label for light "studio" boards: dot on the part, thin line, small dark tag. tag(g,t,[x,y] part,[x,y] label,'HORN')
export function leaderTag(g, t, at, to, str, start = 0) {
  const k = ease.out(prog(t, start, start + 0.4)); if (k <= 0) return; const ex = at[0] + (to[0] - at[0]) * k, ey = at[1] + (to[1] - at[1]) * k;
  circle(g, at[0], at[1], 6, '#e86a2a'); seg(g, [at, [ex, ey]], 2, alpha('#333', 0.8)); if (k < 0.9) return;
  g.save(); g.font = '900 40px Nunito'; const w = g.measureText(str).width + 44; g.restore(); rr(g, ex - w / 2, ey - 32, w, 64, 12); g.fillStyle = CARD; g.fill(); text(g, str, ex, ey, { size: 40, color: '#fff', weight: 900 });
}

// Tilted outline stamp that slams in: red for ✗, green for ✓, orange/white for punchlines. stampBox(g,t,'✗ ROAR',x,y,{color:'#e2352b'})
export function stampBox(g, t, str, x, y, { at = 0, color = '#e2352b', size = 54, rot = -0.07, fill = 'rgba(255,255,255,.55)' } = {}) {
  const k = prog(t, at, at + 0.18); if (k <= 0) return; const s = 1.5 - 0.5 * ease.out(k);
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha *= Math.min(1, k * 2);
  g.font = `900 ${size}px Nunito`; const w = g.measureText(str).width + size * 0.9, h = size * 1.45;
  rr(g, -w / 2, -h / 2, w, h, size * 0.22); g.fillStyle = fill; g.fill(); g.lineWidth = size * 0.11; g.strokeStyle = color; g.stroke();
  text(g, str, 0, size * 0.04, { size, color, weight: 900, font: 'Nunito' }); g.restore();
}

// Place / species tag, lower-left: dark box, white name, orange subline ("WILSHIRE BLVD" / "Los Angeles").
export function nameTag(g, t, name, sub = '', { at = 0, x = 70, y = E.H - 170 } = {}) {
  const k = pop(t, at, 0.3); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(x - 30 * (1 - k), y);
  g.font = '900 40px Nunito'; const w = Math.max(g.measureText(name).width, sub ? g.measureText(sub).width * 0.62 : 0) + 56;
  rr(g, 0, 0, w, sub ? 100 : 66, 10); g.fillStyle = alpha(CARD, 0.92); g.fill(); g.fillStyle = ORANGE; g.fillRect(0, 10, 6, (sub ? 100 : 66) - 20);
  text(g, name, 28, 35, { size: 40, color: '#fff', weight: 900, align: 'left', font: 'Nunito' }); if (sub) text(g, sub, 28, 74, { size: 25, color: ORANGE, weight: 800, align: 'left', font: 'Nunito', italic: true }); g.restore();
}
// Big board title: heavy white text with a soft shadow + small orange subtitle ("66,000,000" / "YEARS SINCE YOUR FAMILY").
export function bigLabel(g, t, str, x, y, { at = 0, size = 96, sub = '', color = '#ffffff' } = {}) {
  const k = pop(t, at, 0.3); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(x, y); g.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  text(g, str, 0, 0, { size, color, weight: 900, font: 'Nunito', stroke: size * 0.16, strokeColor: 'rgba(40,30,20,.55)' });
  if (sub) text(g, sub, 0, size * 0.72, { size: size * 0.3, color: ORANGE, weight: 900, font: 'Nunito', spacing: 2, stroke: 6, strokeColor: 'rgba(40,30,20,.35)' }); g.restore();
}

// Running counter for the "rules / lessons" game: lessonTag(g, t, { n: 1, total: 4, label: 'LESSONS' }); dot n pops orange at `at`.
export function lessonTag(g, t, { n = 0, total = 4, label = 'LESSONS', at = 0, x = E.W - 400, y = 60 } = {}) {
  const k = pop(t, at); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(x, y);
  rr(g, 0, 0, 340, 76, 38); g.fillStyle = alpha(CARD, 0.92); g.fill(); text(g, label, 34, 39, { size: 30, color: CREAM, weight: 900, align: 'left' });
  for (let i = 0; i < total; i++) { const on = i < n, s = on && i === n - 1 ? 1 + 0.5 * (1 - pop(t, at + 0.2, 0.35)) : 1; circle(g, 205 + i * 34, 38, 11 * s, on ? ORANGE : alpha(CREAM, 0.2)); }
  g.restore();
}
