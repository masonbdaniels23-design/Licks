"""Optional Cycles proof from the exported triangles. Blender 4.3, no add-ons."""
import os, bpy, math, json, sys, struct, pathlib
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
root=pathlib.Path('assets/maps')/args[0]
dest=pathlib.Path(args[1]);dest.mkdir(parents=True,exist_ok=True)
width=int(args[2]) if len(args)>2 else 1200
samples=int(args[3]) if len(args)>3 else 10
head=json.loads((root/'geometry.json').read_text())
buf=(root/'geometry.bin').read_bytes()
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
flat=os.environ.get('FLAT')=='1'
s.cycles.samples=4 if flat else samples
s.cycles.max_bounces=2
s.cycles.use_denoising=False
s.cycles.use_adaptive_sampling=False
s.cycles.sample_clamp_indirect=1.8
s.cycles.seed=7
s.render.resolution_x=width
s.render.resolution_y=round(width*9/16)
s.render.resolution_percentage=100
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=85
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=0.42
if flat:
    s.view_settings.view_transform='Standard'
    s.view_settings.look='None'
    s.view_settings.exposure=0
s.world=bpy.data.worlds.new('Dusk')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.055,.11,.24,1)
def xyz(v):return (v[0],-v[2],v[1])
def link(obj):s.collection.objects.link(obj);return obj
mats={}
def material(rgb,group):
    key=(rgb,group)
    if key in mats:return mats[key]
    m=bpy.data.materials.new(group);m.use_nodes=True
    p=m.node_tree.nodes['Principled BSDF']
    col=tuple((i/255)**2.2 for i in rgb)+(1,)
    p.inputs['Base Color'].default_value=col
    p.inputs['Roughness'].default_value=.45 if group=='wood' else .72
    if group=='metal':
        p.inputs['Metallic'].default_value=.68;p.inputs['Roughness'].default_value=.31
    if group in ['bulb','glass']:
        p.inputs['Emission Color'].default_value=(1,.54,.21,1) if group=='bulb' else (.21,.5,1,1)
        p.inputs['Emission Strength'].default_value=2.7 if group=='bulb' else 1.5
    if group=="bulb":m.cycles.emission_sampling="NONE"
    if flat:
        emit=m.node_tree.nodes.new('ShaderNodeEmission')
        emit.inputs[0].default_value=col
        m.node_tree.links.new(emit.outputs[0],m.node_tree.nodes['Material Output'].inputs[0])
    mats[key]=m
    return m
verts=[];faces=[];indices=[];lookup={};slots={}
for g in head['groups']:
    if g.get('piece') is not None:continue
    for i in range(g['indices']//3):
        item=struct.unpack_from('<H',buf,g['items']+2*i)[0]
        info=head['items'][item];name=info['name'];x,y,z,X,Y,Z=info['box']
        if any(k in args[4:] for k in ('bunks','lounge','bridge','return','crosshall')):
            if X<15 or x>47 or Z<15 or z>47:continue
        elif X<21 or x>47 or Z<24 or z>38:continue
        ids=struct.unpack_from('<3I',buf,g['index']+12*i)
        rgb=struct.unpack_from('3B',buf,g['col']+4*ids[0])
        kind='plain'
        if name=='glass':kind='glass'
        elif name in ('newel-lamp','candle','sconce','pendant-glass'):kind='bulb'
        elif any(a in name for a in ['gold','gilt','brass','chain','ring','inlay','rod','pendant','bronze']):kind='metal'
        elif name in ('floor','gallery-slab','handrail','Town-balustrade','Town-newel','panelling','walnut','tread-edge','grand-step'):kind='wood'
        mat=material(rgb,kind)
        if mat not in slots:slots[mat]=len(slots)
        f=[]
        for j in ids:
            v=xyz(struct.unpack_from('<3f',buf,g['pos']+j*12))
            if v not in lookup:lookup[v]=len(verts);verts.append(v)
            f.append(lookup[v])
        faces.append(f);indices.append(slots[mat])
mesh=bpy.data.meshes.new('Hall');mesh.from_pydata(verts,[],faces)
for mat in slots:mesh.materials.append(mat)
mesh.polygons.foreach_set('material_index',indices);mesh.update()
link(bpy.data.objects.new('Mansion 03 · stair',mesh))
def lamp(v,p,c=(1,.56,.27),size=.3,target=None):
    d=bpy.data.lights.new('Study','AREA' if target else 'POINT')
    d.energy=p;d.color=c
    if target:d.shape='DISK';d.size=size
    else:d.shadow_soft_size=size
    ob=link(bpy.data.objects.new('Study',d));ob.location=xyz(v)
    if target:ob.rotation_euler=(Vector(xyz(target))-ob.location).to_track_quat('-Z','Y').to_euler()
# Study lighting is deliberately isolated from the game.
lamp((34.8,5.24,31.2),470,size=.85)
lamp((29.7,7.65,30.8),490,(1,.68,.46),4,(29.4,0,28))
lamp((24.2,3.25,30.6),260,(.47,.64,1),3,(30,1.2,28))
lamp((28.9,5.8,28.4),90,(1,.68,.39),1.65,(30.94,4.25,26.4))
lamp((45.8,5.8,31.2),1600,(.29,.57,1),3.3,(26,2,29))
lamp((43,3,30),320,(.44,.62,1),1.3)
lamp((36.1,7.1,30.95),310,(.43,.61,1),3,(29,3,30))
lamp((30.06,2.62,31.45),65,size=.5)
for x,y,z in [(26.5,1.64,29.1),(26.5,1.64,26.8),(29.53,4.76,26.9),(32.18,4.76,26.9),(24.7,6.7,30.2),(26.1,2.3,35.7),(37.4,2.3,26.8)]:
    lamp((x,y,z),36,size=.24)
cam=bpy.data.cameras.new('Player height');ob=link(bpy.data.objects.new('Player',cam));s.camera=ob
cameras={
 'arrival':((24.53,1.62,31.25),(30,2.14,27.72),15.6),
 'first-step':((24.52,1.62,29.23),(30.4,2.56,28.32),15.8),
 'landing':((30.94,3.72,27.76),(32.94,5.05,32.8),15.8),
 'gallery':((35.85,6.17,34.29),(30.8,3.99,28.75),15.8),
 'lookdown':((33.27,6.17,34.31),(31.44,3.77,28.52),17.4),
 'reverse':((37.92,1.62,32.32),(30.84,2.8,29.56),18),
 'head':((30.9,6.17,33.55),(30.94,4.13,27.35),16.5)}
if args[4:]:
    cameras.update({
      'crosshall':((20.9,1.62,30.64),(36.3,1.62,34.85),22),
      'bridge':((25.02,6.17,34.12),(30.7,5.52,33.48),18),
      'return':((32.02,6.17,34.01),(28.75,5.54,34.34),18),
      'bunks':((21.36,6.17,21.30),(21.25,5.83,26.25),19),
      'lounge':((21.36,6.17,31.33),(21.25,5.83,26.25),19)})
for key in (args[4:] or cameras):
    v,t,lens=cameras[key];ob.location=xyz(v);cam.lens=lens
    ob.rotation_euler=(Vector(xyz(t))-ob.location).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=str((dest/(key+'.jpg')).resolve())
    bpy.ops.render.render(write_still=True)
