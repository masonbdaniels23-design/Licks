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
access=any(k in args[4:] for k in ('service-door','guest','west-entry','drill','inner','sight','front-wall'))
s.cycles.samples=4 if flat else samples
s.cycles.max_bounces=2
s.cycles.use_fast_gi=True
s.cycles.ao_bounces=0
s.cycles.ao_bounces_render=0
s.cycles.fast_gi_method='REPLACE'
s.cycles.ao_factor=.48
s.cycles.ao_distance=1.25
s.cycles.use_denoising=False
s.cycles.use_adaptive_sampling=False
s.cycles.sample_clamp_indirect=1.8
s.cycles.seed=7
s.render.resolution_x=width
s.render.resolution_y=round(width*9/16)
s.render.resolution_percentage=100
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=94
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=.36
if not flat:
    # Guide a short illumination filter with material colour and normal passes.
    # Avoids blurring across mouldings. No external denoiser required.
    s.view_layers[0].use_pass_diffuse_color=True
    s.view_layers[0].use_pass_normal=True
    s.use_nodes=True
    tree=s.node_tree
    layer=tree.nodes.get('Render Layers')
    guide=tree.nodes.new('CompositorNodeMixRGB')
    guide.inputs[0].default_value=.33
    tree.links.new(layer.outputs['DiffCol'],guide.inputs[1])
    tree.links.new(layer.outputs['Normal'],guide.inputs[2])
    smooth=tree.nodes.new('CompositorNodeBilateralblur')
    smooth.iterations=1
    smooth.sigma_space=3
    smooth.sigma_color=.042
    tree.links.new(layer.outputs['Image'],smooth.inputs[0])
    tree.links.new(guide.outputs[0],smooth.inputs[1])
    tree.links.new(smooth.outputs[0],tree.nodes.get('Composite').inputs[0])
if flat:
    s.view_settings.view_transform='Standard'
    s.view_settings.look='None'
    s.view_settings.exposure=0
s.world=bpy.data.worlds.new('Dusk')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.12,.185,.33,1)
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
        if flat and (access or any(k in args[4:] for k in ('bunks','lounge','bridge','return','crosshall'))):
            if X<15 or x>47 or Z<15 or z>47:continue
        elif flat and (X<21 or x>47 or Z<24 or z>38):continue
        ids=struct.unpack_from('<3I',buf,g['index']+12*i)
        rgb=struct.unpack_from('3B',buf,g['col']+4*ids[0])
        kind='plain'
        if name=='glass':kind='glass'
        elif name in ('newel-lamp','candle','sconce','pendant-glass'):kind='bulb'
        elif any(a in name for a in ['gold','gilt','brass','chain','ring','inlay','rod','pendant','bronze','socket','carpet-rod','lamp-seat']):kind='metal'
        elif name in ('floor','gallery-slab','handrail','gallery-spindle','flight-spindle','post-shaft','post-shoulder','post-cap','Town-newel','panelling','walnut','tread-edge','grand-step'):kind='wood'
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
if access:
    # The safe is a dynamic actor. Show its 800 mm collision footprint
    # and mark the front face so the interaction direction is readable.
    for q in json.loads((root/'map.json').read_text())['safes']:
        x,y,z=q['x'],q['y'],q['z']
        dx,dz=q['stand'][0]-x,q['stand'][1]-z
        for offset,w,h,d,col in [(0,.8,1,.8,'c18a43'),(.401,.68,.82,.003,'3d4652'),(.404,.17,.17,.005,'dbab5f')]:
            bpy.ops.mesh.primitive_cube_add(size=1,location=xyz((x+dx*offset,y+.5,z+dz*offset)))
            obj=bpy.context.object
            obj.dimensions=(d,w,h) if abs(dx)>.5 else (w,d,h)
            obj.data.materials.append(material(tuple(bytes.fromhex(col)),'plain'))
def lamp(v,p,c=(1,.56,.27),size=.3,target=None):
    d=bpy.data.lights.new('Study','AREA' if target else 'POINT')
    d.energy=p;d.color=c
    if target:d.shape='DISK';d.size=size
    else:d.shadow_soft_size=size
    ob=link(bpy.data.objects.new('Study',d));ob.location=xyz(v)
    if target:ob.rotation_euler=(Vector(xyz(target))-ob.location).to_track_quat('-Z','Y').to_euler()
# Study lighting is deliberately isolated from the game.
for x in [28.22,30.94,33.66,36.38,39.1]:
    lamp((x,7.06,35.7),26,size=.24)
lamp((35,6.45,31.15),470,size=.92)
lamp((29.7,7.65,30.8),490,(1,.68,.46),4,(29.4,0,28))
lamp((24.2,3.25,30.6),260,(.47,.64,1),3,(30,1.2,28))
lamp((29.68,5.95,28.16),67,(1,.79,.56),1.35,(30.94,4.25,26.8))
lamp((45.8,5.8,31.2),1600,(.29,.57,1),3.3,(26,2,29))
lamp((43,3,30),320,(.44,.62,1),1.3)
lamp((36.1,7.1,30.95),310,(.43,.61,1),3,(29,3,30))
lamp((30.06,2.62,31.45),52,size=.4)
lamp((31.85,2.62,31.45),52,size=.4)
lamp((25.21,2.72,26.77),22,size=.29)
lamp((27.18,3.32,26.77),22,size=.29)
for x,y,z in [(26.5,1.78,29.1),(26.5,1.78,26.8),(29.76,4.61,26.88),(32.12,4.61,26.88),(24.7,6.7,30.2),(26.1,2.3,35.7),(37.4,2.3,26.8)]:
    lamp((x,y,z),25,size=.25)
cam=bpy.data.cameras.new('Player height');ob=link(bpy.data.objects.new('Player',cam));s.camera=ob
cameras={
 'bust':((30.08,4.42,29.9),(30.94,4.15,26.95),26),
 'arrival':((24.53,1.62,31.25),(30,2.14,27.72),15.6),
 'first-step':((24.52,1.62,29.23),(30.4,2.56,28.32),15.8),
 'landing':((30.94,3.72,27.76),(32.94,5.05,32.8),15.8),
 'gallery':((35.85,6.17,34.29),(30.8,3.99,28.75),15.8),
 'lookdown':((33.27,6.17,34.31),(31.44,3.77,28.52),17.4),
 'reverse':((37.92,1.62,32.32),(30.84,2.8,29.56),18),
 'head':((30.9,6.17,33.55),(30.94,4.13,27.35),16.5)}
if args[4:]:
    cameras.update({
      'guest':((18.12,6.17,41.1),(23.7,5.86,41.2),17),
      'drill':((19.92,6.17,42.9),(23.6,5.88,41.75),15.7),
      'service-door':((18.15,1.62,32.36),(19.6,1.23,28.8),16),
      'west-entry':((17.18,1.62,31.32),(22.8,1.55,30.16),14),
      'inner':((21.42,1.62,31.14),(27,1.92,29.6),20),
      'front-wall':((22.36,1.62,31.7),(16.25,1.93,31.25),16),
      'sight':((21.35,1.62,30.56),(39.48,1.62,34.83),24),
      'exit':((30.85,5.09,33.6),(32.14,4.80,32.5),34),
      'corner':((31.42,4.79,29.86),(32.5,4.43,28.5),40),
      'underside':((31.47,3.45,29.6),(32.51,4.28,28.54),35),
      'posts':((33.75,5.54,31.35),(33.75,5.16,28.5),25),
      'joint':((34.46,5.89,29.58),(35,5.56,28.5),43),
      'sconce':((32.18,5.08,28.25),(32.28,4.49,26.72),42),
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
