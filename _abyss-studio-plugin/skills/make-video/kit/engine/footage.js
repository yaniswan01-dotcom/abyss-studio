// engine/footage.js — real stock-footage shots (mixed mode). The renderer draws a pure-green plate plus the overlays;
// tools/compose_footage.py keys the picked clip in under it. Rules: references/stock-footage.md.
//
//   import { footageShot } from '/engine/footage.js';
//   footageShot('s07');                                                    // clip + credit only
//   footageShot('s12', (g, t) => I.pill(g, 'REAL FOOTAGE · GREENLAND', E.W / 2, E.H * 0.1, { size: 20 }));
//
// story/shots.json for that shot: "in": "cut", "vignette": false,
//   "footage": [{ "file": "f02_shark-swimming.mp4", "ss": 3, "zoom": 1.06, "credit": "Footage: Name / Pexels" }]
import { E, registerShot } from './core.js';
import * as I from './infographic.js';

export const GREEN = '#00ff00';
export function greenPlate(g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = GREEN; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }

// small credit bottom-left, documentary style; follows whichever clip is on screen (f.at)
export function footageCredit(g, t, info, o = {}) {
  let cur = null; (info.shot.footage || []).forEach(f => { if (t >= (f.at || 0)) cur = f; });
  if (!cur || !cur.credit) return;
  I.caps(g, cur.credit, o.x ?? 40, o.y ?? E.H - 34, { size: o.size ?? 15, align: 'left', spacing: 2, a: o.a ?? 0.75, weight: 600 });
}

// never draw anything green-ish in the overlays (it would be keyed out)
export function footageShot(id, overlay = () => {}) {
  registerShot(id, { draw(g, t, info) { greenPlate(g); overlay(g, t, info); footageCredit(g, t, info); } });
}
