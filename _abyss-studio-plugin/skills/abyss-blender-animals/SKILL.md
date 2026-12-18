---
name: "abyss-blender-animals"
description: "Render realistic 3D animal models (GLB, GLTF, FBX, OBJ) in Blender as transparent PNG sprites with one studio look, for Abyss Studio videos."
---

# Blender animals for Abyss Studio

Use this skill when the user wants realistic 3D animals or dinosaurs in an Abyss Studio video, or gives a 3D model file for an animal. Blender renders each animal once, as transparent PNG loops. The painted 2D scenes then place those PNGs instead of the code-drawn puppets.

## What it can and cannot do
- The realism comes from the model. Fur, scales, sculpted muscles and painted textures must already be in the file. Blender adds the lighting, shadows, camera angles and motion. A model built from scratch in code looks like smooth clay, so don't promise realism without a sculpted model.
- Every species gets the same studio look: a warm key sun from the upper left (as in the painted scenes), a cool sky fill, a soft rim light, AgX tone mapping, a shadow-catcher floor and a transparent background.
- Fixed views: `side` (orthographic, true proportions), `three` (three-quarter), `front` and `close`.
- A rigged model renders every animation it contains (walk, run, idle and so on) as numbered PNG frames. A static model renders one still for each view.

## Getting models
- Ask the user for one realistic, rigged model per species, in .glb, .gltf, .fbx or .obj. Sketchfab is the usual source. Each licence must allow use in YouTube videos; put the credit lines in the upload kit.
- Model sites are often blocked from a cloud container, so the user may need to download the model and upload it. GitHub raw files are often reachable. Khronos glTF-Sample-Models has a CC0 / CC-BY low-poly `Fox.glb`, which is useful only as a pipeline test.
- Save the models in `projects/<slug>/input/models/<species>.<ext>`.

## Install Blender (once per machine)
Blender's Python module is on PyPI. Use the Python version its wheels support; Python 3.13 worked with bpy 5.3.
```bash
python3 -m venv ~/.bvenv && ~/.bvenv/bin/pip install bpy
~/.bvenv/bin/python -c "import bpy; print(bpy.app.version_string)"
```

## Render
```bash
~/.bvenv/bin/python tools/blender_animal.py -- --model projects/<slug>/input/models/carno.glb \
  --out projects/<slug>/build/sprites/carno --views side,three --actions all --frames 24 --size 1600 --samples 64 --refine
```
- `--refine` adds fine surface relief and breaks up roughness on materials that have no normal map, so they look less like plastic.
- `--facing auto|+x|-x|+y|-y`: use it if the animal comes out facing the wrong way.
- `--actions Walk,Run` renders only the named animations.
- Output: `<out>/<view>/<action>/0001.png …` plus `manifest.json` (views, actions, frame counts, size units, side-view pixels per unit).
- Time: on a 4-core CPU, about 20–40 s per frame at 1600 px with 64 samples. 2 views × 3 actions × 24 frames is about 1–2 hours. Stop other renders first.
- Check first: render `--frames 1` for each view, look at it, then send it to the user as a photo before rendering the loops.

## The script (save as `abyss-studio/tools/blender_animal.py` if it is missing)
```python
# Render any animal model (GLB / GLTF / FBX / OBJ) in Blender as transparent PNGs with one fixed studio look,
# so every species drops into the painted scenes with the same camera angles and lighting.
import argparse, json, math, os, sys
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument('--model', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--views', default='side,three'); ap.add_argument('--actions', default='all')
ap.add_argument('--frames', type=int, default=24); ap.add_argument('--size', type=int, default=1600)
ap.add_argument('--samples', type=int, default=64); ap.add_argument('--refine', action='store_true')
ap.add_argument('--facing', default='auto', help='auto | +x | -x | +y | -y: the direction the animal faces in the file')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
ext = os.path.splitext(a.model)[1].lower()
if ext in ('.glb', '.gltf'): bpy.ops.import_scene.gltf(filepath=a.model)
elif ext == '.fbx': bpy.ops.import_scene.fbx(filepath=a.model, automatic_bone_orientation=True)
elif ext == '.obj': bpy.ops.wm.obj_import(filepath=a.model)
else: sys.exit(f'unsupported format: {ext}')

meshes = [o for o in sc.objects if o.type == 'MESH']
arms = [o for o in sc.objects if o.type == 'ARMATURE']
if not meshes: sys.exit('no mesh in the model')

def world_bbox():
    dg = bpy.context.evaluated_depsgraph_get(); lo = Vector((1e9,) * 3); hi = Vector((-1e9,) * 3)
    for o in meshes:
        e = o.evaluated_get(dg)
        for c in e.bound_box:
            p = e.matrix_world @ Vector(c); lo = Vector(map(min, lo, p)); hi = Vector(map(max, hi, p))
    return lo, hi

# one root empty carries the whole model: normalise to a 1-unit height, ground at z = 0, facing +x
root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)
for o in sc.objects:
    if o is not root and o.parent is None: o.parent = root
lo, hi = world_bbox(); size = hi - lo
k = 1.0 / max(size.z, 1e-6); root.scale = (k, k, k)
face = a.facing
if face == 'auto': face = '+x' if size.x >= size.y else '-y'
root.rotation_euler.z = {'+x': 0, '-x': math.pi, '+y': -math.pi / 2, '-y': math.pi / 2}[face]
bpy.context.view_layer.update()
lo, hi = world_bbox(); c = (lo + hi) / 2; root.location -= Vector((c.x, c.y, lo.z)); bpy.context.view_layer.update()
lo, hi = world_bbox(); L, W, H = hi.x - lo.x, hi.y - lo.y, hi.z - lo.z

# optional refinement: micro surface relief + roughness break-up on PBR materials that have no normal map
if a.refine:
    for m in {s.material for o in meshes for s in o.material_slots if s.material}:
        if not m.use_nodes: continue
        N, Lk = m.node_tree.nodes, m.node_tree.links
        for b in [n for n in N if n.type == 'BSDF_PRINCIPLED']:
            if not b.inputs['Normal'].is_linked:
                nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; nz.inputs['Detail'].default_value = 6
                bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.12; bp.inputs['Distance'].default_value = 0.002
                Lk.new(nz.outputs['Fac'], bp.inputs['Height']); Lk.new(bp.outputs['Normal'], b.inputs['Normal'])
            if not b.inputs['Roughness'].is_linked: b.inputs['Roughness'].default_value = max(0.45, b.inputs['Roughness'].default_value)
            b.inputs['Specular IOR Level'].default_value = min(0.45, b.inputs['Specular IOR Level'].default_value)

# studio look shared by every species
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(52), 0, math.radians(-62))); s = bpy.context.object.data
s.energy = 4.2; s.angle = math.radians(5); s.color = (1.0, 0.93, 0.82)
bpy.ops.object.light_add(type='AREA', location=(-1.5 * L, 2.5 * L, 1.6)); r = bpy.context.object; r.data.energy = 120 * L * L; r.data.size = 2 * L; r.data.color = (0.85, 0.9, 1.0)
r.rotation_euler = (math.radians(-60), 0, math.radians(200))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.55, 0.64, 0.8, 1); bg.inputs['Strength'].default_value = 0.65
bpy.ops.mesh.primitive_plane_add(size=40 * max(L, 1)); bpy.context.object.is_shadow_catcher = True
sc.render.engine = 'CYCLES'; sc.cycles.samples = a.samples; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'

# fixed camera angles (orthographic side keeps true proportions)
VIEWS = {'side': (0, -1, 0.12, 'ORTHO'), 'three': (0.75, -1, 0.3, 'PERSP'), 'front': (1, -0.12, 0.15, 'PERSP'), 'close': (0.9, -0.7, 0.18, 'PERSP')}
aim = bpy.data.objects.new('aim', None); sc.collection.objects.link(aim)
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.constraints.new('TRACK_TO').target = aim
span = max(L, H * 1.6) * 1.32
sc.render.resolution_x = a.size; sc.render.resolution_y = int(a.size * 0.62)

def actions():
    if not arms: return []
    acts = list(bpy.data.actions)
    if a.actions != 'all': acts = [x for x in acts if x.name in a.actions.split(',')]
    return acts
def use(act):
    for ar in arms:
        ad = ar.animation_data or ar.animation_data_create()
        for t in list(ad.nla_tracks): ad.nla_tracks.remove(t)
        ad.action = act
        if hasattr(ad, 'action_slot') and act.slots: ad.action_slot = act.slots[0]

man = {'model': os.path.basename(a.model), 'length_units': L, 'height_units': H, 'views': {}}
for v in a.views.split(','):
    dx, dy, dz, kind = VIEWS[v]; d = Vector((dx, dy, dz)).normalized()
    cam.data.type = kind; aim.location = (L * 0.3 if v == 'close' else 0, 0, H * (0.75 if v == 'close' else 0.5))
    if kind == 'ORTHO': cam.data.ortho_scale = span; cam.location = aim.location + d * 30
    else: cam.data.lens = 50; dist = (span * (0.45 if v == 'close' else 1)) / (2 * math.tan(cam.data.angle / 2)) * 1.25; cam.location = aim.location + d * dist
    man['views'][v] = {}
    for act in actions() or [None]:
        name = act.name if act else 'still'; os.makedirs(f'{a.out}/{v}/{name}', exist_ok=True)
        if act:
            use(act); f0, f1 = act.frame_range; n = a.frames
            frames = [f0 + (f1 - f0) * i / n for i in range(n)]
        else: frames = [1]
        for i, f in enumerate(frames):
            sc.frame_set(int(f), subframe=f - int(f)); sc.render.filepath = f'{a.out}/{v}/{name}/{i + 1:04d}.png'
            bpy.ops.render.render(write_still=True)
        man['views'][v][name] = len(frames)
        print('RENDERED', v, name, len(frames), flush=True)
man['side_px_per_unit'] = a.size / span
json.dump(man, open(f'{a.out}/manifest.json', 'w'), indent=1)
print('DONE', a.out)
```

## Putting the sprites in a video
- In a shot, load the frames as images: frame `= floor(t * fps_of_loop) % frames`.
- Draw the frame where the puppet stood: feet on `w.proj(x, z)`, scaled so the animal's real height in metres × `ppm` matches the sprite's height in pixels (use `manifest.json` → `height_units` and `side_px_per_unit`).
- Keep the painted contact shadow under the feet. The PNG carries its own soft shadow, too.
- Use the `side` loop for side-on world shots and `three` for hero and close-up shots. Check a contact sheet before rendering the full video.