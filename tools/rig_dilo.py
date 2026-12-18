# Rig + animate the static mschanz Dilophosaurus (CC BY) and export a GLB with clips.
# Model space: +Y head, -Y tail, +Z up, units ~cm (body ~1533 long).
import bpy, sys, math
from mathutils import Vector, Euler
src, out = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
sc = bpy.context.scene
meshes = [o for o in sc.objects if o.type == 'MESH']
for o in meshes:  # bake transforms so mesh lives in model space
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(sc.objects):
    if o.type == 'EMPTY': bpy.data.objects.remove(o)

B = {  # name: (head, tail, parent)
 'hips': ((0,-25,310),(0,40,315),None),
 'spine': ((0,40,315),(0,150,326),'hips'), 'chest': ((0,150,326),(0,220,340),'spine'),
 'neck1': ((0,220,340),(0,290,375),'chest'), 'neck2': ((0,290,375),(0,350,400),'neck1'),
 'head': ((0,350,400),(0,530,395),'neck2'), 'jaw': ((0,370,362),(0,525,345),'head'),
}
tz = [(-25,310),(-180,316),(-350,318),(-520,319),(-700,316),(-850,314),(-1002,313)]
for i in range(6):
    B[f'tail{i+1}'] = ((0,tz[i][0],tz[i][1]),(0,tz[i+1][0],tz[i+1][1]),'hips' if i==0 else f'tail{i}')
for s,sx in (('L',1),('R',-1)):
    B[f'thigh.{s}']=((45*sx,-25,270),(62*sx,-15,170),'hips'); B[f'shin.{s}']=((62*sx,-15,170),(61*sx,-55,70),f'thigh.{s}')
    B[f'meta.{s}']=((61*sx,-55,70),(66*sx,-30,10),f'shin.{s}'); B[f'toe.{s}']=((66*sx,-30,10),(72*sx,25,2),f'meta.{s}')
    B[f'arm.{s}']=((38*sx,205,300),(60*sx,260,250),'chest'); B[f'fore.{s}']=((60*sx,260,250),(85*sx,280,222),f'arm.{s}')
    B[f'hand.{s}']=((85*sx,280,222),(95*sx,285,205),f'fore.{s}')
arm = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm); sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
for n,(h,t,p) in B.items():
    e = arm.edit_bones.new(n); e.head, e.tail = Vector(h), Vector(t); e.roll = 0
    if p: e.parent = arm.edit_bones[p]; e.use_connect = (Vector(h)-arm.edit_bones[p].tail).length < 1e-3
for e in arm.edit_bones:  # roll so local X = world X (pitch axis)
    e.align_roll(Vector((0,0,1)) if abs(e.vector.normalized().z) < 0.7 else Vector((0,-1,0)))
bpy.ops.object.mode_set(mode='OBJECT')
body = [o for o in meshes if 'Body' in o.name][0]; eyes = [o for o in meshes if o is not body]
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
ok = any(len(g.name) and any(True for _ in [0]) for g in body.vertex_groups) and sum(1 for v in body.data.vertices if v.groups) > 0.9*len(body.data.vertices)
print('AUTO WEIGHTS OK', ok, sum(1 for v in body.data.vertices if v.groups), len(body.data.vertices))
if not ok:
    bpy.ops.object.parent_set(type='ARMATURE_ENVELOPE'); print('fallback envelope')
for e in eyes:  # rigid to head
    e.parent = rig; e.parent_type = 'BONE'; e.parent_bone = 'head'
    e.matrix_parent_inverse = (rig.matrix_world @ rig.pose.bones['head'].matrix @ __import__('mathutils').Matrix.Translation((0, rig.data.bones['head'].length, 0))).inverted()

P = rig.pose.bones
for p in P: p.rotation_mode = 'XYZ'
def R(n, x=0, y=0, z=0): P[n].rotation_euler = Euler((math.radians(x), math.radians(y), math.radians(z)))
def key(f):
    for p in P:
        p.keyframe_insert('rotation_euler', frame=f); p.keyframe_insert('location', frame=f)
def reset():
    for p in P: p.rotation_euler = (0,0,0); p.location = (0,0,0)
S = math.sin
def legs(ph, amp, lift):
    for s, o in (('L',0), ('R',math.pi)):
        a = ph + o
        R(f'thigh.{s}', x=-amp*S(a)); R(f'shin.{s}', x=-max(0,lift*S(a+1.2)) - 8)
        R(f'meta.{s}', x=lift*0.6*max(0,S(a+1.6)) + 6); R(f'toe.{s}', x=-12*max(0,S(a-0.4)))
def tail(ph, yaw, pitch=0, k=0.55):
    for i in range(6): R(f'tail{i+1}', x=pitch*(1 if i<2 else 0.4), z=yaw*S(ph - k*i)*(0.5+0.15*i))
def anim(name, frames, fn):
    act = bpy.data.actions.new(name); rig.animation_data_create(); rig.animation_data.action = act
    for f in range(frames+1):
        reset(); fn(2*math.pi*f/frames, f/frames); key(f)
    tr = rig.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 0, act); tr.mute = True
    rig.animation_data.action = None
def walk(a, u):
    legs(a, 26, 38); tail(a, 6); P['hips'].location = (0, 0, 4*abs(S(a)))
    R('hips', z=3*S(a)); R('neck1', x=2*S(2*a)); R('head', x=-2*S(2*a), z=-2*S(a))
    for s, o in (('L',0),('R',math.pi)): R(f'arm.{s}', x=6*S(a+o)); R(f'fore.{s}', x=-10)
def run(a, u):
    legs(a, 42, 60); tail(a, 4, pitch=-2); P['hips'].location = (0, 0, 10*abs(S(a)))
    R('hips', x=-3, z=2*S(a)); R('neck1', x=8); R('head', x=-4*S(2*a))
    for s in 'LR': R(f'arm.{s}', x=-20); R(f'fore.{s}', x=-30)
def idle(a, u):
    legs(0, 0, 0); tail(a, 4, k=0.4); P['hips'].location = (0, 0, -2*(0.5+0.5*S(a)))
    R('chest', x=1.5*S(a)); R('neck1', x=-2*S(a)); R('neck2', z=6*S(a/2+0.3)); R('head', z=8*S(a/2), x=2*S(a)); R('jaw', x=2+2*S(a))
def bite(a, u):
    wind = max(0, 1 - abs(u-0.18)/0.18)          # rear back, mouth opening
    snap = math.sin(math.pi*max(0, min(1, (u-0.3)/0.45)))  # lunge forward and down
    legs(0, 0, 0); tail(a, 3, pitch=6*snap)
    R('hips', x=-3*snap); P['hips'].location = (0, 70*snap, -8*snap)
    R('neck1', x=12*wind - 12*snap); R('neck2', x=6*wind - 6*snap); R('head', x=-6*wind + 4*snap)
    R('jaw', x=30*max(wind, snap) * (1 if u < 0.6 else max(0, 1-(u-0.6)/0.08)))
    for s in 'LR': R(f'arm.{s}', x=25*snap); R(f'fore.{s}', x=-20*snap)
def sit(a, u):
    k = min(1, u*2)  # sit down over the first half, then hold and breathe
    P['hips'].location = (0, 0, -150*k)
    for s in 'LR': R(f'thigh.{s}', x=-60*k); R(f'shin.{s}', x=-80*k); R(f'meta.{s}', x=120*k); R(f'toe.{s}', x=-40*k)
    tail(a, 2, pitch=-3*k); R('chest', x=1.5*S(a)); R('neck1', x=-6*k); R('head', z=5*S(a))
def swim(a, u):
    for s, o in (('L',0),('R',math.pi)): R(f'thigh.{s}', x=-35*S(a+o)); R(f'shin.{s}', x=-25*max(0,S(a+o+1))-10); R(f'meta.{s}', x=20)
    tail(a, 14, k=0.7); R('neck1', x=-10); R('head', x=12)
    for s in 'LR': R(f'arm.{s}', x=-30); R(f'fore.{s}', x=-20)
for n, fr, fn in (('Walk',32,walk),('Run',18,run),('Idle',96,idle),('Bite',30,bite),('Sit',72,sit),('Swim',40,swim)):
    anim(n, fr, fn)
for t in rig.animation_data.nla_tracks: t.mute = False
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_skins=True, export_apply=False)
print('EXPORTED', out)
