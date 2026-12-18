// Los Angeles sets + props for the Smilodon video. Same cut-out look: flat fills, thick brown ink, soft depth layers.
import { E, layer, rng, alpha, shade, circle, linGrad, glow, lerp, text, rr, ease, prog } from '/engine/core.js';
import { contactShadow } from '/engine/detail.js';
import { INK, ink } from '/project/scenes/cats.js';
const TAU = Math.PI * 2;
const SKY = { day: ['#7fb6e0', '#bfdcef', '#f6e2c0'], dusk: ['#3b3a6e', '#c86a5a', '#f6b26a'], night: ['#0b1430', '#1a2450', '#33305e'] };

export function palm(g, x, y, h = 420, t = 0) { g.save(); g.translate(x, y);
  g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(10, -h * 0.5, 2, -h); g.lineTo(14, -h); g.quadraticCurveTo(24, -h * 0.5, 9, 0); g.closePath(); ink(g, '#8a6a48', 4);
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.42 + Math.sin(t * 1.5 + i) * 0.04; g.save(); g.translate(8, -h); g.rotate(a); g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(70, -26, 130, 22); g.quadraticCurveTo(70, 2, 0, 6); g.closePath(); ink(g, '#4f8a3a', 4); g.restore(); }
  g.restore(); }
export function bus(g, x, y, s = 1, col = '#e0b04a', t = 0) { g.save(); g.translate(x, y); g.scale(s, s); contactShadow(g, 260, 4, 560, 0.3, '#2a2a2a');
  rr(g, 0, -230, 540, 200, 26); ink(g, col, 7); g.fillStyle = shade(col, -0.2); g.fillRect(4, -70, 532, 16);
  for (let i = 0; i < 6; i++) { rr(g, 30 + i * 80, -200, 64, 80, 8); ink(g, '#9ccbe0', 4); }
  rr(g, 490, -200, 40, 140, 6); ink(g, '#9ccbe0', 4); text(g, '720', 80, -100, { size: 34, color: '#fff', stroke: 6, strokeColor: INK });
  [110, 430].forEach(u => { circle(g, u, -28, 42, INK); circle(g, u, -28, 18, '#bdbdbd'); });
  g.restore(); }
export function sedan(g, x, y, s = 1, col = '#5b8fb9', lights = false) { g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(0, -40); g.lineTo(0, -80); g.lineTo(60, -84); g.lineTo(100, -130); g.lineTo(220, -130); g.lineTo(270, -84); g.lineTo(320, -76); g.lineTo(320, -40); g.closePath(); ink(g, col, 5);
  g.beginPath(); g.moveTo(110, -122); g.lineTo(158, -122); g.lineTo(158, -88); g.lineTo(80, -88); g.closePath(); ink(g, '#9ccbe0', 3); g.beginPath(); g.moveTo(168, -122); g.lineTo(212, -122); g.lineTo(250, -88); g.lineTo(168, -88); g.closePath(); ink(g, '#9ccbe0', 3);
  [64, 256].forEach(u => { circle(g, u, -36, 30, INK); circle(g, u, -36, 12, '#bdbdbd'); });
  if (lights) { glow(g, 320, -70, 120, '#fff2b0', 0.9); circle(g, 318, -70, 9, '#fff6c8'); glow(g, 0, -70, 60, '#ff3030', 0.7); }
  g.restore(); }

// Wilshire Boulevard: sky, distant towers, shopfronts, palms, sidewalk, road. o.GY = curb line, o.mood day|dusk|night
export function city(g, t, cam = {}, o = {}) {
  const GY = o.GY ?? E.H * 0.62, m = o.mood || 'day';
  layer(g, cam, 0.05, g => { g.fillStyle = linGrad(g, 0, -E.H * 0.2, 0, GY, SKY[m]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); if (m !== 'night') glow(g, E.W * 0.8, E.H * 0.2, 300, '#fff1c8', 0.5); });
  layer(g, cam, 0.15, g => { const R = rng(5); for (let i = 0; i < 16; i++) { const w = 90 + R() * 120, h = 200 + R() * 360, bx = -300 + i * 170; g.fillStyle = m === 'night' ? '#1c2142' : '#9aa6bc'; g.fillRect(bx, GY - 60 - h, w, h + 60); if (m !== 'day') { g.fillStyle = alpha('#ffd98a', 0.7); for (let k = 0; k < 18; k++) g.fillRect(bx + 10 + (k % 3) * (w / 3.4), GY - h - 30 + Math.floor(k / 3) * 46, 14, 20); } } });
  layer(g, cam, 0.4, g => { const R = rng(9), cols = ['#e8c79a', '#d98c6a', '#f0e0c0', '#b8c8a8', '#e0a87a'];
    for (let i = 0; i < 10; i++) { const bx = -400 + i * 300, w = 280, h = 200 + R() * 160; g.beginPath(); g.rect(bx, GY - h, w, h); ink(g, m === 'night' ? '#3a3650' : cols[i % 5], 5);
      for (let k = 0; k < 6; k++) { g.beginPath(); g.rect(bx + 20 + (k % 3) * 86, GY - h + 30 + Math.floor(k / 3) * 70, 60, 46); ink(g, m === 'night' ? '#f2d27a' : '#9ccbe0', 3); } } });
  layer(g, cam, 0.7, g => { for (let i = -1; i < 9; i++) palm(g, i * 340 + 120, GY + 10, 420 + (i % 3) * 50, t); });
  layer(g, cam, 1, g => { g.fillStyle = '#c8c0b0'; g.fillRect(-E.W, GY, E.W * 3, 60); g.fillStyle = '#9a9288'; g.fillRect(-E.W, GY + 56, E.W * 3, 10);
    g.fillStyle = m === 'night' ? '#26262c' : '#4a4a52'; g.fillRect(-E.W, GY + 66, E.W * 3, E.H); g.fillStyle = '#e8d070'; for (let x = -E.W; x < E.W * 2; x += 160) g.fillRect(x, GY + 66 + (E.H - GY - 66) * 0.45, 90, 10); });
  return { GY };
}

// the park beside the museum: lawn, oaks, a black tar lake with bubbles, the grey mammoth statue, the museum pavilion.
export function park(g, t, cam = {}, o = {}) {
  const GY = o.GY ?? E.H * 0.55, m = o.mood || 'day';
  layer(g, cam, 0.05, g => { g.fillStyle = linGrad(g, 0, -E.H * 0.2, 0, GY, SKY[m]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); });
  layer(g, cam, 0.2, g => { g.fillStyle = m === 'night' ? '#1c2142' : '#a8b2c4'; [[0, 420], [180, 300], [1500, 520], [1700, 380], [1300, 260]].forEach(([bx, h]) => g.fillRect(bx, GY - h, 150, h)); });
  layer(g, cam, 0.45, g => { // museum pavilion
    const mx = o.museumX ?? E.W * 0.68; g.beginPath(); g.rect(mx, GY - 230, 460, 230); ink(g, m === 'night' ? '#454a5e' : '#e6e0d2', 6);
    g.beginPath(); g.moveTo(mx - 30, GY - 230); g.lineTo(mx + 490, GY - 230); g.lineTo(mx + 470, GY - 270); g.lineTo(mx - 10, GY - 270); g.closePath(); ink(g, m === 'night' ? '#5a6070' : '#c8c0b0', 5);
    for (let k = 0; k < 6; k++) { g.beginPath(); g.rect(mx + 20 + k * 74, GY - 200, 56, 170); ink(g, m === 'night' ? '#e8c86a' : '#a9d2e4', 3); }
    [[-280, 1], [-120, 0.8], [520, 1.1]].forEach(([dx, sc]) => tree(g, mx + dx, GY + 10, sc)); });
  layer(g, cam, 1, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H, m === 'night' ? ['#1e3a24', '#122416'] : ['#7fae5a', '#5e8e44']); g.fillRect(-E.W, GY, E.W * 3, E.H);
    if (o.lake !== false) { const lx = o.lakeX ?? E.W * 0.38, ly = GY + 150; g.beginPath(); g.ellipse(lx, ly, 520, 110, 0, 0, TAU); ink(g, '#1a1612', 7);
      g.fillStyle = alpha('#6a7a90', 0.35); g.beginPath(); g.ellipse(lx - 120, ly - 40, 260, 20, 0, 0, TAU); g.fill();
      for (let i = 0; i < 5; i++) { const ph = (t * 0.6 + i * 0.37) % 1, bx = lx - 360 + i * 170; if (ph < 0.8) { const r = 6 + 14 * ph; g.beginPath(); g.arc(bx, ly + 20 - 30 * (i % 2), r, Math.PI, TAU); g.lineWidth = 3; g.strokeStyle = alpha('#9aa4b0', 1 - ph); g.stroke(); } }
      if (o.statue !== false) mammoth(g, t, lx + 120, ly + 40, 0.8); }
  });
  return { GY };
}
// grey park statue (kept here so la.js has no cycle with cats.js)
function mammoth(g, t, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); const c = '#7e7a72';
  [[-90], [-60], [50], [86]].forEach(([lx]) => { g.beginPath(); g.roundRect(lx - 24, -150, 48, 152, 14); ink(g, c, 5); });
  g.beginPath(); g.moveTo(-150, -120); g.quadraticCurveTo(-170, -260, -40, -290); g.quadraticCurveTo(80, -340, 140, -270); g.quadraticCurveTo(190, -200, 150, -110); g.quadraticCurveTo(0, -90, -150, -120); g.closePath(); ink(g, c, 7);
  g.beginPath(); g.moveTo(150, -200); g.quadraticCurveTo(200, -150, 180, -60); g.quadraticCurveTo(178, -30, 196, -20); g.lineTo(170, -16); g.quadraticCurveTo(150, -80, 130, -150); g.closePath(); ink(g, c, 6);
  g.beginPath(); g.moveTo(160, -160); g.quadraticCurveTo(260, -130, 250, -240); g.quadraticCurveTo(236, -170, 150, -180); g.closePath(); ink(g, '#d8d2c4', 5); circle(g, 150, -236, 6, '#222');
  g.fillStyle = '#1a1612'; g.fillRect(-200, -4, 420, 60); g.restore(); }
export function tree(g, x, y, s = 1, col = '#4f7a3a') { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-12, 0); g.lineTo(-8, -150); g.lineTo(8, -150); g.lineTo(14, 0); ink(g, '#7a5a3a', 4);
  g.beginPath(); [[-60, -180, 70], [0, -230, 85], [60, -180, 70], [0, -160, 70]].forEach(([cx, cy, r]) => { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, TAU); }); ink(g, col, 5); g.fillStyle = alpha('#ffffff', 0.12); g.beginPath(); g.arc(-20, -250, 40, 0, TAU); g.fill(); g.restore(); }
export function hedge(g, t, x, y, w = 600, h = 220, shake = 0) { g.save(); g.translate(x + Math.sin(t * 40) * shake * 6, y);
  g.beginPath(); g.moveTo(-w / 2, 0); for (let i = 0; i <= 10; i++) { const px = -w / 2 + i * w / 10; g.quadraticCurveTo(px - w / 20, -h - (i % 2) * 24, px, -h + 10); } g.lineTo(w / 2, 0); g.closePath(); ink(g, '#3e6e34', 7);
  const R = rng(4); for (let i = 0; i < 40; i++) { g.fillStyle = alpha(i % 2 ? '#5e9a4a' : '#2e5a28', 0.8); g.beginPath(); g.ellipse(-w / 2 + 20 + R() * (w - 40), -20 - R() * (h - 40), 16, 9, R() * 3, 0, TAU); g.fill(); }
  g.restore(); }

// Griffith Park hills: chaparral ridges, oaks, a domed observatory on the ridge, city lights below at dusk/night
export function hills(g, t, cam = {}, o = {}) {
  const GY = o.GY ?? E.H * 0.7, m = o.mood || 'dusk';
  layer(g, cam, 0.05, g => { g.fillStyle = linGrad(g, 0, -E.H * 0.1, 0, GY, SKY[m]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); if (m === 'dusk') { glow(g, E.W * 0.2, GY - 160, 360, '#ffd08a', 0.7); circle(g, E.W * 0.2, GY - 140, 70, '#ffe0a0'); } if (m === 'night') { const R = rng(3); for (let i = 0; i < 90; i++) circle(g, R() * E.W, R() * E.H * 0.5, 1 + R() * 1.5, alpha('#fff', 0.7)); } });
  layer(g, cam, 0.15, g => { g.fillStyle = m === 'day' ? '#9a8aa8' : '#5a4060'; g.beginPath(); g.moveTo(-E.W, GY); for (let x = -E.W; x < E.W * 2; x += 80) g.lineTo(x, GY - 260 - Math.sin(x * 0.003) * 110 - Math.sin(x * 0.011) * 30); g.lineTo(E.W * 2, GY); g.fill();
    if (o.dome !== false) { const dx = E.W * 0.66, dy = GY - 300 - Math.sin(dx * 0.003) * 110 - Math.sin(dx * 0.011) * 30 + 30; g.fillStyle = m === 'day' ? '#e6e0d2' : '#c8b8c8'; g.fillRect(dx - 90, dy - 40, 180, 50); g.beginPath(); g.arc(dx, dy - 40, 46, Math.PI, TAU); g.fill(); [-90, 90].forEach(ex => { g.beginPath(); g.arc(dx + ex, dy - 36, 22, Math.PI, TAU); g.fill(); }); } });
  layer(g, cam, 0.35, g => { g.fillStyle = m === 'day' ? '#8a7a54' : '#4a3a3a'; g.beginPath(); g.moveTo(-E.W, GY); for (let x = -E.W; x < E.W * 2; x += 60) g.lineTo(x, GY - 140 - Math.sin(x * 0.005 + 1) * 70); g.lineTo(E.W * 2, GY); g.fill();
    if (m !== 'day') { const R = rng(8); for (let i = 0; i < 70; i++) circle(g, R() * E.W * 1.4 - E.W * 0.2, GY - 10 - R() * 50, 2 + R() * 2, alpha(i % 3 ? '#ffd98a' : '#fff', 0.85)); } });
  layer(g, cam, 0.7, g => { const R = rng(12); for (let i = 0; i < 9; i++) tree(g, -200 + i * 280 + R() * 80, GY + 20, 0.7 + R() * 0.4, m === 'day' ? '#5e7a3a' : '#2e4a2a'); });
  layer(g, cam, 1, g => { g.fillStyle = linGrad(g, 0, GY, 0, E.H, m === 'day' ? ['#c8a86a', '#a8884e'] : m === 'dusk' ? ['#8a6a4a', '#5a4030'] : ['#3a3040', '#221c28']); g.fillRect(-E.W, GY, E.W * 3, E.H);
    const R = rng(4); for (let i = 0; i < 6; i++) { const sx = R() * E.W * 1.2, sy = GY + 40 + R() * 80, r = 30 + R() * 30; g.beginPath(); g.ellipse(sx, sy, r * 1.4, r, 0, Math.PI, TAU); g.closePath(); ink(g, m === 'day' ? '#7a8a4e' : '#3e4a2e', 4); } });
  if (m === 'dusk') { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = alpha('#c89aa0', 0.25); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore(); }
  return { GY };
}

// freeway, seen from the shoulder: n lanes stacked in depth, headlights / tail lights streaming
export function freeway(g, t, o = {}) {
  const { lanes = 8, top = E.H * 0.38, night = true, gap = 0 } = o;
  g.fillStyle = linGrad(g, 0, 0, 0, top, night ? SKY.night : SKY.dusk); g.fillRect(0, 0, E.W, top);
  const R0 = rng(5); for (let i = 0; i < 60; i++) circle(g, R0() * E.W, top - 20 - R0() * 120, 2 + R0() * 2, alpha('#ffd98a', 0.8));
  const h = (E.H - top) / lanes; g.fillStyle = '#2a2a30'; g.fillRect(0, top, E.W, E.H - top);
  for (let i = 0; i < lanes; i++) { const y = top + i * h, dir = i < lanes / 2 ? 1 : -1, sp = 900 + (i % 3) * 180, sc = 0.45 + i * 0.07;
    g.fillStyle = i === lanes / 2 ? '#e8d070' : alpha('#ffffff', 0.5); for (let x = -200; x < E.W + 200; x += 140) g.fillRect(x, y + h - 4, i === lanes / 2 ? E.W : 70, 5);
    const R = rng(i + 2); for (let k = 0; k < 4; k++) { const off = R() * 3000; const px = ((off + t * sp) % 3000) - 500; const X = dir > 0 ? px : E.W - px; if (gap && Math.abs(X - E.W / 2) < gap) continue;
      g.save(); g.translate(X, y + h * 0.85); g.scale(dir * sc, sc); sedan(g, -160, 0, 1, ['#5b8fb9', '#d9553e', '#e0b04a', '#e8e8e8', '#4a4a52'][(i + k) % 5], true); g.restore(); } }
  return { top, h };
}
// helicopter with spotlight
export function heli(g, t, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = alpha('#fff6c8', 0.18); g.beginPath(); g.moveTo(-10, 20); g.lineTo(-260, 900); g.lineTo(140, 900); g.closePath(); g.fill(); g.restore();
  g.beginPath(); g.ellipse(0, 0, 90, 44, 0, 0, TAU); ink(g, '#3a4a6a', 5); g.beginPath(); g.moveTo(-80, -10); g.lineTo(-230, -24); g.lineTo(-230, 0); g.lineTo(-80, 14); ink(g, '#3a4a6a', 4);
  g.beginPath(); g.ellipse(36, -6, 38, 24, 0, 0, TAU); ink(g, '#9ccbe0', 4); g.strokeStyle = INK; g.lineWidth = 8; const r = Math.sin(t * 40) * 200; g.beginPath(); g.moveTo(-r, -54); g.lineTo(r, -54); g.stroke(); g.fillStyle = INK; g.fillRect(-4, -54, 8, 14);
  text(g, 'NEWS', -10, 8, { size: 26, color: '#fff' }); g.restore(); }
// house with crawl space (cut-away); returns the crawl space centre
export function house(g, t, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.rect(-400, -420, 800, 340); ink(g, '#e8d4b0', 7); g.beginPath(); g.moveTo(-460, -420); g.lineTo(0, -640); g.lineTo(460, -420); g.closePath(); ink(g, '#b8584a', 7);
  [[-260, -340], [120, -340]].forEach(([wx, wy]) => { g.beginPath(); g.rect(wx, wy, 140, 120); ink(g, '#f2d27a', 5); }); g.beginPath(); g.rect(-60, -260, 100, 180); ink(g, '#8a5a3a', 5);
  g.beginPath(); g.rect(-400, -80, 800, 90); ink(g, '#3a2a22', 6); for (let i = 0; i < 6; i++) { g.fillStyle = '#7a6a5a'; g.fillRect(-380 + i * 150, -80, 24, 90); }
  g.restore(); return { x, y: y - 30 * s }; }
// La Brea dig: plank grid in a pit with bones
export function dig(g, t, o = {}) { const { GY = E.H * 0.5 } = o; g.fillStyle = '#8fb4d8'; g.fillRect(0, 0, E.W, GY); g.fillStyle = '#6e5a42'; g.fillRect(0, GY, E.W, E.H);
  g.beginPath(); g.rect(E.W * 0.15, GY + 60, E.W * 0.7, E.H * 0.42); ink(g, '#2a221c', 8); const R = rng(6);
  for (let i = 0; i < 26; i++) { const bx = E.W * 0.18 + R() * E.W * 0.62, by = GY + 100 + R() * E.H * 0.34; g.save(); g.translate(bx, by); g.rotate(R() * 3); g.beginPath(); g.roundRect(-40, -8, 80, 16, 8); ink(g, '#8a6a3a', 3); [-40, 40].forEach(e => { circle(g, e, -6, 10, '#8a6a3a'); circle(g, e, 6, 10, '#8a6a3a'); }); g.restore(); }
  g.strokeStyle = alpha('#e8d8b0', 0.8); g.lineWidth = 4; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(E.W * 0.15 + i * E.W * 0.7 / 6, GY + 60); g.lineTo(E.W * 0.15 + i * E.W * 0.7 / 6, GY + 60 + E.H * 0.42); g.stroke(); } }
// smilodon skull (fossil, side view)
export function skull(g, x, y, s = 1, col = '#7a5a34') { g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-120, 0); g.quadraticCurveTo(-130, -90, -40, -110); g.quadraticCurveTo(60, -120, 120, -60); g.quadraticCurveTo(140, -30, 130, 0); g.closePath(); ink(g, col, 6);
  circle(g, 30, -60, 26, '#1a120c'); g.beginPath(); g.ellipse(-50, -40, 40, 26, 0, 0, TAU); g.fillStyle = alpha('#1a120c', 0.7); g.fill();
  g.beginPath(); g.moveTo(84, -4); g.quadraticCurveTo(96, 80, 90, 140); g.quadraticCurveTo(118, 80, 112, -4); g.closePath(); ink(g, shade(col, 0.4), 5);
  g.beginPath(); g.moveTo(-110, 10); g.lineTo(60, 14); g.lineTo(70, 40); g.lineTo(-100, 40); g.closePath(); ink(g, col, 5); g.restore(); }
// museum glass case with a skull inside
export function glassCase(g, t, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.rect(-300, -40, 600, 80); ink(g, '#3a2a22', 6);
  skull(g, 0, -60, 1.1); g.beginPath(); g.rect(-280, -400, 560, 360); g.fillStyle = alpha('#cfe6f2', 0.25); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha('#ffffff', 0.6); g.lineWidth = 10; g.beginPath(); g.moveTo(-220, -360); g.lineTo(-120, -260); g.moveTo(-200, -300); g.lineTo(-160, -260); g.stroke(); g.restore(); }
// map of the Americas (coarse), returns a projector u,v → screen
const NA = [[0.0, 0.13], [0.06, 0.08], [0.14, 0.07], [0.18, 0.04], [0.3, 0.03], [0.42, 0.02], [0.52, 0.04], [0.6, 0.03], [0.68, 0.07], [0.66, 0.12], [0.62, 0.15], [0.64, 0.19], [0.6, 0.22], [0.57, 0.25], [0.55, 0.29], [0.53, 0.33], [0.54, 0.37], [0.52, 0.38], [0.5, 0.33], [0.46, 0.33], [0.42, 0.34], [0.41, 0.38], [0.42, 0.42], [0.45, 0.44], [0.47, 0.47], [0.48, 0.5], [0.46, 0.5], [0.43, 0.47], [0.38, 0.44], [0.33, 0.42], [0.28, 0.38], [0.25, 0.34], [0.22, 0.3], [0.19, 0.26], [0.18, 0.2], [0.12, 0.16], [0.06, 0.16]];
const SAm = [[0.42, 0.5], [0.5, 0.52], [0.58, 0.58], [0.6, 0.64], [0.54, 0.72], [0.46, 0.8], [0.42, 0.9], [0.38, 0.98], [0.36, 0.92], [0.36, 0.78], [0.33, 0.64], [0.32, 0.56]];
export function mapAm(g, t, o = {}) { const { h = 1000, cx = E.W / 2, cy = E.H / 2 } = o; const w = h * 0.9, P = (u, v) => [cx + (u - 0.35) * w, cy + (v - 0.5) * h];
  g.fillStyle = '#4f8fbf'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.strokeStyle = alpha('#ffffff', 0.12); g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); for (let x = -200; x < E.W + 200; x += 30) g.lineTo(x, i * 130 + 40 + Math.sin(x * 0.01 + t + i) * 6); g.stroke(); }
  [NA, SAm].forEach(poly => { g.beginPath(); poly.forEach(([u, v], i) => { const [px, py] = P(u, v); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); ink(g, '#e8d29c', 7); });
  return P; }
export function pin(g, t, x, y, at = 0.3, col = '#e0453a', label = '', s = 1) { const k = ease.out(prog(t, at, at + 0.35)); if (k <= 0) return; g.save(); g.translate(x, y - (1 - k) * 80); g.scale(s, s); g.globalAlpha = Math.min(1, k * 2);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, -40, -34, -70, 0, -76); g.bezierCurveTo(34, -70, 30, -40, 0, 0); ink(g, col, 6); circle(g, 0, -50, 10, '#fff'); g.restore();
  if (label && k >= 1) text(g, label, x, y - 110 * s, { size: 44 * s, color: '#fff', stroke: 10, strokeColor: INK }); }
// props
export function phone(g, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(g, -40, -80, 80, 160, 14); ink(g, '#2a2a30', 5); rr(g, -32, -68, 64, 130, 6); g.fillStyle = '#9ccbe0'; g.fill(); circle(g, 0, 72, 5, '#888'); g.restore(); }
export function stapleGun(g, t, x, y, s = 1, press = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-200, 0); g.lineTo(200, 0); g.lineTo(200, -60); g.lineTo(-200, -60); g.closePath(); ink(g, '#d9553e', 7);
  g.save(); g.translate(180, -60); g.rotate(-0.35 * (1 - press)); g.beginPath(); g.moveTo(0, 0); g.lineTo(-380, -20); g.lineTo(-380, -70); g.lineTo(0, -50); g.closePath(); ink(g, '#4a4a52', 7); g.restore();
  g.fillStyle = '#c8c8d0'; g.fillRect(-190, 4, 60, 10 + press * 30); g.restore(); }
export function laptop(g, x, y, s = 1, ang = 1.6) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.rect(0, -20, 300, 20); ink(g, '#9aa0aa', 5);
  g.save(); g.rotate(-ang); g.beginPath(); g.rect(0, -12, 280, 20); ink(g, '#6a7080', 5); g.restore(); g.restore(); }
export function fridge(g, t, x, y, s = 1, claws = true) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -120, -420, 240, 420, 20); ink(g, '#e8ecf0', 7); g.fillStyle = INK; g.fillRect(-120, -270, 240, 6); g.fillRect(70, -380, 12, 70); g.fillRect(70, -240, 12, 90);
  if (claws) { [-90, 90].forEach(fx => { [0, 1, 2].forEach(i => { g.beginPath(); g.moveTo(fx - 20 + i * 18, -6); g.quadraticCurveTo(fx - 20 + i * 18 + 10, 20, fx - 30 + i * 18, 30); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }); }); }
  [-30, 30].forEach(ex => { circle(g, ex, -340, 18, '#fff'); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); circle(g, ex + 4, -338, 8, '#111'); }); g.restore(); }
export function ruler(g, x, y, len, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.rect(0, -40, len, 80); ink(g, '#f2d27a', 6); g.strokeStyle = INK; g.lineWidth = 3; for (let i = 0; i <= 30; i++) { const xx = i * len / 30; g.beginPath(); g.moveTo(xx, -40); g.lineTo(xx, -40 + (i % 5 ? 16 : 30)); g.stroke(); } g.restore(); }
export function counter(g, x, y, w, h) { g.beginPath(); g.rect(x, y - h, w, h); ink(g, '#c8a06a', 6); g.beginPath(); g.rect(x - 20, y - h - 24, w + 40, 30); ink(g, '#e8e4dc', 6); [0.25, 0.75].forEach(u => { g.fillStyle = INK; g.fillRect(x + w * u - 20, y - h + 40, 40, 8); }); }
export function wildlifeBridge(g, t, cam = {}) { g.fillStyle = linGrad(g, 0, 0, 0, E.H, SKY.day); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = '#9a8a6a'; g.beginPath(); g.moveTo(0, E.H * 0.6); g.quadraticCurveTo(E.W * 0.5, E.H * 0.35, E.W, E.H * 0.6); g.lineTo(E.W, E.H); g.lineTo(0, E.H); g.fill();
  g.fillStyle = '#4a4a52'; g.fillRect(0, E.H * 0.7, E.W, E.H * 0.3); for (let i = 0; i < 4; i++) { g.fillStyle = alpha('#fff', 0.6); for (let x = 0; x < E.W; x += 140) g.fillRect(x, E.H * 0.74 + i * 66, 70, 6); }
  g.beginPath(); g.moveTo(E.W * 0.25, E.H * 0.7); g.lineTo(E.W * 0.25, E.H * 0.5); g.quadraticCurveTo(E.W * 0.5, E.H * 0.42, E.W * 0.75, E.H * 0.5); g.lineTo(E.W * 0.75, E.H * 0.7); g.lineTo(E.W * 0.7, E.H * 0.7); g.lineTo(E.W * 0.7, E.H * 0.56); g.quadraticCurveTo(E.W * 0.5, E.H * 0.5, E.W * 0.3, E.H * 0.56); g.lineTo(E.W * 0.3, E.H * 0.7); g.closePath(); ink(g, '#c8c0b0', 7);
  g.fillStyle = '#5e8e44'; g.beginPath(); g.moveTo(E.W * 0.25, E.H * 0.5); g.quadraticCurveTo(E.W * 0.5, E.H * 0.42, E.W * 0.75, E.H * 0.5); g.lineTo(E.W * 0.75, E.H * 0.47); g.quadraticCurveTo(E.W * 0.5, E.H * 0.38, E.W * 0.25, E.H * 0.47); g.fill();
  [0.32, 0.42, 0.58, 0.68].forEach(u => tree(g, E.W * u, E.H * 0.47 - Math.sin(u * Math.PI) * 50, 0.45, '#5e8e44'));
  for (let i = 0; i < 6; i++) { const px = ((t * 500 + i * 400) % (E.W + 400)) - 200; sedan(g, px, E.H * 0.8 + (i % 2) * 120, 0.6, ['#5b8fb9', '#d9553e', '#e0b04a'][i % 3]); } }
