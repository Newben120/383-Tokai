"""F: Blender GLB import / pack / reopen. Never alters a working .blend."""
import bpy,sys,json,math
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];src,dst=map(Path,args[:2])
dst.parent.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
assert bpy.ops.import_scene.gltf(filepath=str(src))=={'FINISHED'}
scene=bpy.context.scene;scene.name='383系 A4 | 6-car static survey'
scene.unit_settings.system='METRIC'
scene['車両']='JR東海383系 A4（2026-08-20を参照）'
scene['作者']='A 車体／B 機器／C 客室／D 材質／E 姿勢／F 統合・静止書出し'
scene['注意']='動作・方向幕の試験・音響はブラウザ版。ここは停止時点。PBR書出しに対応しない動的シェーダー、環境照明、文字合成は簡略化。'
scene['scale']='1 Blender unit = 1 metre; glTF +X→長野; Blender +Z→上'
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(dst),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(dst))
objects=list(bpy.context.scene.objects);carRoots=[o.name for o in objects if '__chassis__C__C__01' in o.name]
boxes=[o.matrix_world@Vector(v) for o in objects if o.type=='MESH' for v in o.bound_box]
size=[max(v[i] for v in boxes)-min(v[i] for v in boxes) for i in range(3)]
data={'blender':bpy.app.version_string,'originalGLB':src.name,'saved':dst.name,'carRoots':carRoots,'dimensionsXYZm':size,'objectCount':len(objects),'meshCount':len(bpy.data.meshes),'materialCount':len(bpy.data.materials),'images':{i.name:bool(i.packed_file) for i in bpy.data.images if i.type=='IMAGE'},'static':True}
expected=json.loads(src.with_suffix('.checks.json').read_text()); print(expected.keys())
assert len(carRoots)==6 and all(math.isfinite(a) for a in size) and 126<size[0]<132 and 2.8<size[1]<3.4 and 4.5<size[2]<5.5,data
dst.with_suffix('.blender-checks.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
print('BLENDER_ROUNDTRIP_OK',len(carRoots),size,len(objects),list(data['images'].values()).count(True),flush=True)
