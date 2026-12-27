import bpy,os,sys,time,math
from mathutils import Matrix
D=sys.argv[-1];S=os.environ['SNOW_WORK'].rstrip('/')+'/'
t=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
L=[22.215,21.3,21.3,21.3,21.3,21.45]
for no in range(1,7):
    before=set(bpy.data.objects);mb=set(bpy.data.materials)
    bpy.ops.import_scene.gltf(filepath=f'{S}glb/{D}_{no}.glb',import_shading='NORMALS')
    new=[o for o in bpy.data.objects if o not in before]
    c=bpy.data.collections.new(f'CAR{no}');sc.collection.children.link(c)
    for o in new:
        if o.type=='MESH':
            m=o.matrix_world.copy();o.parent=None;o.matrix_world=m
            for q in list(o.users_collection):q.objects.unlink(o)
            c.objects.link(o)
    for o in new:
        if o.type!='MESH':bpy.data.objects.remove(o)
    print(no,len(c.objects),round(time.time()-t,1),flush=True)
print(len(bpy.data.materials),len(bpy.data.images),len(bpy.data.meshes))
# merge duplicate materials name.001
base={}
for m in list(bpy.data.materials):
    k=m.name.split('.0')[0] if m.name[-4:-3]=='.' else m.name
    base.setdefault(k,[]).append(m.name)
print({k:len(v) for k,v in base.items() if len(v)>6})
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=f'{S}train_{D}.blend');print('saved',round(time.time()-t,1))
