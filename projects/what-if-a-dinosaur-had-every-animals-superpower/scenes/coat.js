// Painted coat for the user's Sketchfab coyote (coyote_sf has 11 clips but no texture).
// coyoteCoat(model) paints it with a shader keyed to the mesh's bind-space position, so the pattern rides the skin while it animates.
// coyote(opts) -> creature('coyote_sf', { length: 1.2, ground: true, ...opts }) already painted. Clips: Walking, Running, Idle, Sniffing,
// Restless, Howling, Attack1/2/3, Die (pose(t, 'Walking') etc.).
// Bind space of coyote_sf.glb (measured from the POSITION accessor): nose = +x (0.65), tail tip = -x (-0.93), up = -y (feet y 0, ear tips y -0.78), side = z (+-0.14).
import * as THREE from 'three';
import { creature } from '/project/scenes/models.js';

const COAT_VS = `
varying vec3 vB; varying vec3 vBN;
`;
const COAT_FS = `
varying vec3 vB; varying vec3 vBN;
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fbm(vec3 p) { return 0.5 * vn(p) + 0.3 * vn(p * 2.1) + 0.2 * vn(p * 4.3); }
vec3 coyoteCoat() {
  float X = vB.x, H = -vB.y, Z = abs(vB.z), sz = sign(vB.z);
  vec3 n = normalize(vBN); float up = -n.y, side = n.z * sz; /* up: +1 on the back, -1 under the belly; side: +1 outward, -1 inward */
  /* fur streaks: noise stretched along the body (hair lies nose-to-tail), plus fine grain */
  vec3 q = vec3(X * 14.0, H * 55.0, vB.z * 55.0);
  float streak = fbm(q), grain = vn(vB * 260.0), blot = fbm(vB * 9.0);
  vec3 tawny = vec3(0.66, 0.52, 0.36), rust = vec3(0.62, 0.41, 0.25), cream = vec3(0.86, 0.80, 0.68), dark = vec3(0.10, 0.08, 0.07);
  vec3 grey = vec3(0.55, 0.52, 0.47), greyBrown = vec3(0.42, 0.36, 0.29);
  /* base: tawny, rustier low on the body and on the legs */
  float legs = smoothstep(0.38, 0.22, H);
  vec3 c = mix(tawny, rust, 0.35 + 0.4 * legs + 0.2 * (blot - 0.5));
  /* grizzled saddle: back and shoulders, from the shoulders to the rump, upper sides */
  float torso = smoothstep(-0.55, -0.42, X) * smoothstep(0.42, 0.3, X);
  float saddle = torso * smoothstep(0.47, 0.6, H + 0.06 * up + 0.05 * (blot - 0.5)) * smoothstep(-0.25, 0.35, up);
  vec3 grizzle = mix(greyBrown, grey, streak);
  grizzle = mix(grizzle, vec3(0.80, 0.76, 0.68), smoothstep(0.7, 0.85, vn(vec3(X * 90.0, H * 260.0, vB.z * 260.0))) * 0.6); /* pale guard-hair bands */
  grizzle = mix(grizzle, dark, smoothstep(0.6, 0.78, vn(vec3(X * 110.0, H * 330.0, vB.z * 330.0) + 7.0)) * 0.8 * (0.6 + 0.6 * blot)); /* dark guard-hair tips */
  c = mix(c, grizzle, saddle);
  /* dark dorsal line down the spine */
  c = mix(c, mix(dark, greyBrown, 0.4), torso * smoothstep(0.035, 0.0, Z) * smoothstep(0.55, 0.62, H) * 0.6);
  /* pale cream belly, chest, throat and inner legs */
  float belly = smoothstep(-0.15, -0.55, up) * smoothstep(-0.5, -0.35, X) * smoothstep(0.5, 0.35, X) * step(0.2, H);
  float inner = smoothstep(0.0, -0.6, side) * smoothstep(0.5, 0.3, H) * step(H, 0.48);
  float throat = smoothstep(0.25, 0.4, X) * smoothstep(0.62, 0.5, X) * smoothstep(0.1, -0.45, up) * smoothstep(0.42, 0.52, H) * smoothstep(0.7, 0.6, H);
  float chest = smoothstep(0.2, 0.32, X) * smoothstep(0.45, 0.35, X) * smoothstep(0.6, 0.9, n.x) * smoothstep(0.3, 0.45, H);
  float pale = max(max(belly, inner * 0.85), max(throat, chest));
  c = mix(c, cream * (0.92 + 0.12 * streak), clamp(pale, 0.0, 1.0));
  /* tail: grizzled on top, cream below, black tip */
  float tail = smoothstep(-0.48, -0.56, X);
  vec3 tc = mix(mix(grizzle, tawny, 0.35), cream * 0.9, smoothstep(0.0, -0.6, up));
  c = mix(c, tc, tail);
  c = mix(c, dark, smoothstep(-0.8, -0.86, X) * 0.92);
  /* head (from the back of the skull forward): tawny muzzle, greyer crown, cream lips/chin, dark nose */
  float head = smoothstep(0.4, 0.46, X);
  vec3 hc = mix(tawny * 1.03, grey, smoothstep(0.6, 0.72, H) * smoothstep(0.55, 0.45, X) * 0.6);
  hc = mix(hc, cream, smoothstep(-0.1, -0.6, up) * smoothstep(0.56, 0.6, H) * 0.9); /* chin and lower lip */
  c = mix(c, hc, head * (1.0 - smoothstep(0.7, 0.74, H)));
  c = mix(c, dark * 0.8, smoothstep(0.615, 0.635, X)); /* nose leather */
  c = mix(c, dark, smoothstep(0.012, 0.0, abs(H - 0.585)) * smoothstep(0.52, 0.56, X) * smoothstep(-0.2, 0.3, side) * 0.7); /* dark lip line */
  /* eye rims */
  float eye = length(vec2(X - EYE_X, H - EYE_H) / vec2(0.019, 0.010));
  c = mix(c, dark, smoothstep(1.2, 0.8, eye) * step(EYE_Z, Z) * step(0.0, side + 0.3));
  /* ears: rusty backs with dark edges and tips, pale inside */
  float ear = smoothstep(0.69, 0.72, H) * smoothstep(0.32, 0.38, X) * smoothstep(0.52, 0.46, X);
  vec3 ec = mix(rust * 1.1, cream * 0.85, smoothstep(0.2, 0.7, n.x) * 0.8);
  ec = mix(ec, dark, smoothstep(0.75, 0.77, H) * 0.9);
  ec = mix(ec, dark, smoothstep(-0.6, -0.9, n.x) * smoothstep(0.73, 0.76, H) * 0.6);
  c = mix(c, ec, ear);
  /* dark carpal marks on the front of the forelegs, dark paws */
  c = mix(c, dark * 1.5, smoothstep(0.17, 0.12, H) * smoothstep(0.08, 0.04, H) * smoothstep(0.0, 0.5, n.x) * step(0.05, X) * 0.55);
  c = mix(c, dark * 1.6, smoothstep(0.035, 0.015, H) * 0.7);
  /* fur value noise so it never reads flat */
  c *= 0.82 + 0.3 * streak + 0.12 * (grain - 0.5);
  return c;
}`;
// eye centre in bind space (found on the stills; mirrored on both sides)
const EYE = { x: 0.566, h: 0.648, z: 0.03 };

export function coyoteCoat(model) {
  const done = new Map();
  model.traverse(o => {
    if (!o.isMesh) return;
    o.material = [].concat(o.material).map(m0 => {
      if (done.has(m0)) return done.get(m0);
      const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
      m.onBeforeCompile = sh => {
        sh.vertexShader = COAT_VS + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB = position; vBN = normal;');
        sh.fragmentShader = COAT_FS.replace(/EYE_X/g, EYE.x.toFixed(3)).replace(/EYE_H/g, EYE.h.toFixed(3)).replace(/EYE_Z/g, EYE.z.toFixed(3)) + '\n' +
          sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= pow(coyoteCoat(), vec3(2.2));');
      };
      m.customProgramCacheKey = () => 'coyoteCoat1';
      done.set(m0, m); return m;
    });
    if (o.material.length === 1) o.material = o.material[0];
  });
  return model;
}
/* licensed swap: the rhcreations Grey Wolf coyote (CC BY 4.0) replaces coyote_sf; old clip names map to its Walk/Idle/Run */
const COY_CLIP = { Sniffing: 'Idle', Walking: 'Walk', Running: 'Run' };
export const coyote = (o = {}) => { const c = creature('coyote', { length: 1.2, ground: true, ...o }), p = c.pose; c.pose = (t, clip, sp) => p(t, COY_CLIP[clip] || clip, sp); return c; };
