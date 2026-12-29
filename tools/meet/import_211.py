"""The 211-5000 set K20 from its own repository -> one file: Nagoya end at +X, rail top z=0, displays and tail lamps on."""
import bpy,os,sys,time,math,json
from mathutils import Matrix
import numpy as np
SRC=sys.argv[1].rstrip('/')+'/';OUT=sys.argv[2];t=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
F=json.load(open(SRC+'data/formation.json'));Z=[30,10,-10,-30];turn=Matrix.Rotation(-math.pi/2,4,'Z')
def shown(name,img,k): # a display, lit from behind
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;p=n.nodes['Principled BSDF'];q=n.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(SRC+'assets/textures/'+img,check_existing=True);n.links.new(q.outputs[0],p.inputs['Base Color']);n.links.new(q.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=k;p.inputs['Roughness'].default_value=.35;return m
SG={'roll-narrow':shown('sign narrow','sign_narrow.png',.5),'roll-large':shown('sign large','sign_large.png',.5),'led-3color':shown('sign led','sign_led.png',3.)};FR=shown('sign front','sign_front.png',.6)
def lens(name,col,k):m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*col,1);p.inputs['Emission Color'].default_value=(*col,1);p.inputs['Emission Strength'].default_value=k;p.inputs['Roughness'].default_value=.15;return m
TAIL=lens('tail lamp on',(1,.03,.015),14.);cars=[]
for car,z in zip(F['cars'],Z):
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=SRC+f"assets/web/{car['id']}.glb",import_shading='NORMALS');new=[o for o in bpy.data.objects if o not in old];c=bpy.data.collections.new('T211-'+str(car['index']));sc.collection.children.link(c);bpy.context.view_layer.update();M={o:o.matrix_world.copy() for o in new}
    if car['pantographs']:
        an=[(o.name,o.get('angles') or {k:o[k] for k in o.keys()}) for o in new if 'panto' in o.name.lower()];print('panto',an[:12])
    for o in new:
        if o.type!='MESH':continue
        n=o.name
        if n.startswith('display_side'):o.data.materials[0]=SG[car['sideDisplay']]
        elif n.startswith('display_front_'):o.data.materials[0]=FR
        elif n.startswith('taillight_rear'):o.data.materials[0]=TAIL
        o.parent=None;o.matrix_world=turn@Matrix.Translation((0,-z,0))@M[o]
        for q in list(o.users_collection):q.objects.unlink(o)
        c.objects.link(o)
    for o in new:
        if o.type!='MESH':bpy.data.objects.remove(o)
    print(car['number'],len(c.objects),round(time.time()-t,1),flush=True)
bpy.context.view_layer.update();b=np.array([o.matrix_world@__import__('mathutils').Vector(q) for o in bpy.data.objects for q in o.bound_box]);print('box',b.min(0).round(2),b.max(0).round(2))
print(sorted({m.name for m in bpy.data.materials}));bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=OUT);print('saved',round(time.time()-t,1))
