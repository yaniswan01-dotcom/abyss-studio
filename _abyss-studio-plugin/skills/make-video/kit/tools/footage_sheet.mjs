// tools/footage_sheet.mjs — PNG contact sheet of the stock-footage candidates, for showing in chat.
//   node tools/footage_sheet.mjs --project projects/<slug>
// Reads input/footage/candidates.json (written by stock_footage.py search) and writes input/footage/review.png:
// one row per slot (slot id, query, note), numbered thumbnails with length and creator.
import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const P = arg('project'); if (!P) { console.error('--project required'); process.exit(1); }
const dir = path.join(P, 'input', 'footage'), cands = JSON.parse(fs.readFileSync(path.join(dir, 'candidates.json'), 'utf8'));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rows = Object.entries(cands).map(([slot, b]) => `<section><h2>${esc(slot)} <span>"${esc(b.query)}"</span></h2>${b.note ? `<p>${esc(b.note)}</p>` : ''}<div class="g">` +
  b.results.map((c, i) => `<figure><img src="${esc(c.thumb)}"><b>${esc(slot)}:${i + 1}</b><figcaption>${esc(c.duration)} s · ${esc((c.title || '').slice(0, 38))}<br>${esc(c.creator)}</figcaption></figure>`).join('') + '</div></section>').join('');
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:18px;background:#0b1218;color:#e8eef0;font:13px system-ui;width:1564px}
h2{margin:14px 0 2px;font-size:20px}h2 span{font-weight:400;opacity:.7}p{margin:0 0 6px;opacity:.8}.g{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}
figure{margin:0;position:relative}img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:4px;background:#000;display:block}
b{position:absolute;left:4px;top:4px;background:#ffd400;color:#000;padding:1px 6px;border-radius:3px;font-size:13px}figcaption{font-size:11px;opacity:.85;margin-top:3px}</style>${rows}`;
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1600, height: 200 } });
await page.setContent(html, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
const out = path.join(dir, 'review.png'); await page.screenshot({ path: out, fullPage: true }); await browser.close();
console.log('wrote', out);
