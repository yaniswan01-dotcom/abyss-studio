# Rig + animate the static FreddyFoxFreddy Spinosaurus (CC BY). Input: the merged .blend (head toward -Y, +Z up). Args: in.blend out.glb
import bpy, sys, math
from mathutils import Vector, Matrix
src,out=sys.argv[-2:]; bpy.ops.wm.open_mainfile(filepath=src); sc=bpy.context.scene; body=bpy.data.objects['spino']
def chain(names,pts,parent): return {n:(pts[i],pts[i+1],parent if i==0 else names[i-1]) for i,n in enumerate(names)}
B={'root':((.45,.1,4.1),(.45,-.3,4.15),None)}
B|=chain(['spine','chest','neck1','neck2','head'],[(.45,-.3,4.15),(.35,-1.3,4.35),(.3,-2.4,4.3),(.32,-3.2,4.4),(.26,-4.0,4.42),(.12,-5.05,4.15)],'root')
B|={'jaw':((.27,-4.1,4.16),(.12,-5.0,3.98),'head')}
B|=chain([f'tail{i}' for i in range(1,7)],[(.45,.3,4.05),(.42,1.0,3.95),(.42,1.9,3.85),(.62,2.5,3.75),(1.2,3.0,3.7),(2.0,3.25,3.68),(2.88,3.3,3.66)],'root')
B|=chain(['armA','foreA','handA'],[(-.02,-2.2,3.8),(-.14,-2.65,3.52),(-.2,-3.0,3.25),(-.2,-3.12,2.85)],'chest')
B|=chain(['armB','foreB','handB'],[(.6,-2.2,3.8),(.95,-2.05,3.5),(1.15,-1.95,3.4),(1.28,-1.8,3.38)],'chest')
B|=chain(['thighA','shinA','footA','toeA'],[(.12,.1,3.85),(-.1,.38,3.3),(-.11,.97,2.9),(-.13,1.25,2.45),(-.1,1.55,2.3)],'root')
B|=chain(['thighB','shinB','footB','toeB'],[(.62,.1,3.85),(.85,.3,3.35),(.97,.6,2.95),(1.05,.66,2.62),(.75,.9,2.36)],'root')
arm=bpy.data.armatures.new('rig'); rig=bpy.data.objects.new('rig',arm); sc.collection.objects.link(rig); bpy.context.view_layer.objects.active=rig; bpy.ops.object.mode_set(mode='EDIT')
for n,(h,t,p) in B.items():
    e=arm.edit_bones.new(n); e.head,e.tail=Vector(h),Vector(t)
    if p: e.parent=arm.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.select_all(action='DESELECT'); # heat weights fail on the sculpt itself, so bind a watertight voxel copy and transfer its weights
prox=body.copy(); prox.data=body.data.copy(); sc.collection.objects.link(prox); prox.data.materials.clear()
r=prox.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=.045; bpy.context.view_layer.objects.active=prox; bpy.ops.object.modifier_apply(modifier='r')
prox.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active=rig; bpy.ops.object.parent_set(type='ARMATURE_AUTO')
no=sum(1 for v in prox.data.vertices if sum(g.weight for g in v.groups)<.01); print('PROXY UNWEIGHTED',no,'of',len(prox.data.vertices)); assert no<.02*len(prox.data.vertices)
for n in B: body.vertex_groups.new(name=n)
d=body.modifiers.new('d','DATA_TRANSFER'); d.object=prox; d.use_vert_data=True; d.data_types_verts={'VGROUP_WEIGHTS'}; d.vert_mapping='POLYINTERP_NEAREST'; d.layers_vgroup_select_src='ALL'; d.layers_vgroup_select_dst='NAME'
bpy.context.view_layer.objects.active=body; bpy.ops.object.modifier_apply(modifier='d'); bpy.data.objects.remove(prox)
# the mouth is sculpted shut: decide jaw/head per vertex (whole teeth go with their root), cut the lip line, line the inside
import bmesh
from mathutils.kdtree import KDTree
G=body.vertex_groups; me=body.data; H=-4.1; lip=lambda c:4.075+.13*(c.y+4.95)
low={v.index:v.co.z<lip(v.co) for v in me.vertices if v.co.y<-4.05 and v.co.z>3.8}
ti=[i for i,m in enumerate(me.materials) if m.name.startswith('bits')]; bm=bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); seen=set()
for f0 in bm.faces:
    if f0.material_index not in ti or f0 in seen or f0.calc_center_median().y>H: continue
    st=[f0]; seen.add(f0); vs=set()
    while st:
        f=st.pop(); vs|=set(f.verts)
        for e in f.edges:
            for g in e.link_faces:
                if g.material_index in ti and g not in seen: seen.add(g); st.append(g)
    z0=min(v.co.z for v in vs); z1=max(v.co.z for v in vs)
    if z1-z0>.25: continue
    wid=lambda sel:max((v.co.xy-w.co.xy).length for v in sel for w in sel) if len(sel)>1 else 0
    lo=wid([v for v in vs if v.co.z<z0+.3*(z1-z0)]); hi=wid([v for v in vs if v.co.z>z1-.3*(z1-z0)])
    for v in vs: low[v.index]=lo>hi   # wide end = root; root at the bottom means a lower tooth
cut=[f for f in bm.faces if all(v.co.y<H for v in f.verts) and len({low.get(v.index,False) for v in f.verts})==2]
lay=bm.verts.layers.int.new('lip')   # 1 = head side, 2 = jaw side; kept on the vertex because deleting faces renumbers them
for v in bm.verts: v[lay]=0 if v.index not in low else 1+low[v.index]
rim={v for f in cut for v in f.verts}; bmesh.ops.delete(bm,geom=cut,context='FACES_ONLY')
mm=bpy.data.materials.new('mouth'); mm.use_nodes=True; q=mm.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value=(.16,.03,.03,1); q.inputs['Roughness'].default_value=.45; mm.use_backface_culling=False; me.materials.append(mm); mi=len(me.materials)-1
uv=bm.loops.layers.uv.active
for side in(True,False):
    R=[v for v in rim if v.is_valid and v[lay]==1+side]; bins=[[None,None] for _ in range(26)]
    for v in R:
        mid=.12+.13*(v.co.y+5.05); k=min(25,int((v.co.y+5.08)/(.98)*26)); j=int(v.co.x>mid)
        if k>=0 and (bins[k][j] is None or abs(v.co.x-mid)>abs(bins[k][j].co.x-mid)): bins[k][j]=v
    row=[r for r in bins if r[0] and r[1]]
    for r,t in zip(row,row[1:]):
        for tri in((r[0],r[1],t[1]),(r[0],t[1],t[0])):
            if len(set(tri))==3 and not bm.faces.get(tri): f=bm.faces.new(tri); f.material_index=mi
bm.to_mesh(me); bm.free(); me.update(); low={i:d.value==2 for i,d in enumerate(me.attributes['lip'].data) if d.value}
for v in me.vertices:
    if v.index not in low: continue
    k=max(0,min(1,(-4.05-v.co.y)/.3))
    for g in list(v.groups):
        if G[g.group].name in('head','jaw','neck2'): G[g.group].remove([v.index])
    G['head'].add([v.index],1-k if low[v.index] else 1,'REPLACE')
    if low[v.index] and k>0: G['jaw'].add([v.index],k,'REPLACE')
good=[v for v in me.vertices if sum(g.weight for g in v.groups)>=.01]; kd=KDTree(len(good)); [kd.insert(v.co,i) for i,v in enumerate(good)]; kd.balance()
bad=[v for v in me.vertices if sum(g.weight for g in v.groups)<.01]
for v in bad:
    for g in good[kd.find(v.co)[1]].groups: G[g.group].add([v.index],g.weight,'REPLACE')
print('CUT FACES',len(cut),'FILLED',len(bad))
# each hind foot is one island below the belly: keep only its own leg's bones
from collections import Counter, defaultdict
reg={v.index for v in me.vertices if v.co.z<3.0 and v.co.y>-.6}; adj=defaultdict(list)
for e in me.edges:
    a_,b_=e.vertices
    if a_ in reg and b_ in reg: adj[a_].append(b_); adj[b_].append(a_)
legs={k:[G[n+k].index for n in('thigh','shin','foot','toe')] for k in 'AB'}; todo=set(reg)
while todo:
    st=[todo.pop()]; isl=[]
    while st:
        i=st.pop(); isl.append(i)
        for j in adj[i]:
            if j in todo: todo.discard(j); st.append(j)
    c=Counter()
    for i in isl:
        for g in me.vertices[i].groups:
            for k in 'AB': c[k]+=g.weight*(g.group in legs[k])
    if not c or not c.most_common(1)[0][1]: continue
    own=c.most_common(1)[0][0]; oth='B' if own=='A' else 'A'
    if len(isl)<200:   # a loose claw: take the leg whose toe is nearest
        q=sum((me.vertices[i].co for i in isl),Vector())/len(isl); own=min('AB',key=lambda k:min((q-Vector(B['toe'+k][z])).length for z in(0,1))); oth='B' if own=='A' else 'A'
    for i in isl:
        w=sum(g.weight for g in me.vertices[i].groups if g.group in legs[oth])
        for x in legs[oth]: G[x].remove([i])
        if w: G['toe'+own].add([i],w,'ADD')
body.parent=rig; m=body.modifiers.new('a','ARMATURE'); m.object=rig
P=rig.pose.bones
for p in P: p.rotation_mode='QUATERNION'
X,Y,Z=Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))
def turn(n,*rs):  # rotations given about WORLD axes (rest frame), so signs are readable: +Z yaws the snout toward +X
    m=arm.bones[n].matrix_local.to_3x3(); q=Matrix.Identity(3)
    for ax,deg in rs: q=Matrix.Rotation(math.radians(deg),3,ax)@q
    P[n].rotation_quaternion=(m.inverted()@q@m).to_quaternion()
def move(n,v): P[n].location=arm.bones[n].matrix_local.to_3x3().inverted()@Vector(v)
S=math.sin; TAU=2*math.pi
STR=[0,0,9,22,16,12]   # straightens the sculpted tail curl
def tail(ph,amp,lag=.75):
    for i in range(6): turn(f'tail{i+1}',(Z,STR[i]+amp*(.35+.22*i)*S(ph-lag*i)))
def swim(u):
    a=TAU*u; tail(a,13); turn('root',(Z,2.5*S(a+1))); turn('chest',(Z,-2*S(a+.6))); turn('neck1',(Z,-2*S(a+.3))); turn('head',(Z,2*S(a)),(X,1.5*S(2*a)))
    for s,o in(('A',0),('B',math.pi)): turn('thigh'+s,(X,14*S(a+o))); turn('shin'+s,(X,10*S(a+o-.7))); turn('foot'+s,(X,12*S(a+o-1.3))); turn('arm'+s,(X,8*S(a+o+1)))
def idle(u):
    a=TAU*u; tail(a,4); turn('chest',(X,.8*S(a))); turn('neck1',(X,-1.5*S(a)),(Z,3*S(a+.5))); turn('neck2',(Z,4*S(a))); turn('head',(Z,5*S(a-.5)),(X,1.5*S(a))); turn('jaw',(X,1.5+1.5*S(a*2)))
def lunge(u):
    w=max(0,1-abs(u-.2)/.2); k=S(math.pi*max(0,min(1,(u-.3)/.45))); tail(TAU*u,8)
    turn('neck1',(X,-16*w+9*k)); turn('neck2',(X,-9*w+7*k)); turn('head',(X,9*w-10*k)); turn('jaw',(X,20*max(w,k if u<.58 else 0))); move('root',(0,.25*w-.55*k,.05*w))
def stretch():   # longest edge growth in the current pose; soft skin stays under a few cm
    bpy.context.view_layer.update(); ev=body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; m=[]
    for e in me.edges:
        i,j=e.vertices; m.append(((ev.vertices[i].co-ev.vertices[j].co).length-(me.vertices[i].co-me.vertices[j].co).length,i))
    m.sort(reverse=True); return round(m[0][0],3),[round(x,2) for x in me.vertices[m[0][1]].co],sum(d>.08 for d,_ in m)
for nm,fn,u in(('swim',swim,.25),('swim',swim,.75),('lunge',lunge,.2),('lunge',lunge,.52)):
    for p in P: p.rotation_quaternion=(1,0,0,0); p.location=(0,0,0)
    fn(u); print('STRETCH',nm,u,stretch())
rig.animation_data_create()
for n,fr,fn in(('Swim',48,swim),('Idle',96,idle),('Lunge',36,lunge)):
    act=bpy.data.actions.new(n); rig.animation_data.action=act
    for f in range(0,fr+1,2):
        for p in P: p.rotation_quaternion=(1,0,0,0); p.location=(0,0,0)
        fn(f/fr)
        for p in P: p.keyframe_insert('rotation_quaternion',frame=f)
        P['root'].keyframe_insert('location',frame=f)
    rig.animation_data.action=None; t=rig.animation_data.nla_tracks.new(); t.name=n; t.strips.new(n,0,act)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_skins=True); print('EXPORTED')
