"""F: verify latest production artifact file integrity/decoding and node syntax independently."""
from pathlib import Path as P
from datetime import datetime,timezone,timedelta
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import subprocess,json,hashlib,zipfile,struct
R=P(__file__).resolve().parents[2];S=R/'site';q=R/'qa';o=R/'exports'
def one(p):
 r=subprocess.run(['node','--check',p],cwd=R,stdout=subprocess.PIPE,stderr=subprocess.PIPE);return [str(p.relative_to(S)),r.returncode,r.stderr.decode(errors='replace')[-200:] if r.returncode else '']
mods=sorted(S.rglob('*.js'));res=list(ThreadPoolExecutor(2).map(one,mods));assert not any(r[1] for r in res)
pics=[]
for p in S.rglob('*'):
 if p.suffix.lower() in ('.jpg','.webp','.png','.jpeg'):
  with Image.open(p) as im:im.load();pics.append([str(p.relative_to(S)),im.size,im.mode])
threed=o/'383-A4-3D-Models.zip'
with zipfile.ZipFile(threed) as z:
 assert z.testzip() is None
 gm=z.read('383-A4.glb');verts=json.loads(gm[20:20+struct.unpack_from('<I',gm,12)[0]])
 for k in ['383-A4.glb','383-A4.blend']:
  a=z.read(k);native=(o/k.replace('383-A4','383-A4-final')).read_bytes();assert a==native
 assert verts['asset']['version']=='2.0';lib=bundled=json.loads(z.read('qa/gltf-roundtrip.json'))
 assert lib['sha256']==hashlib.sha256(gm).hexdigest()
 assert lib['exportGlassOpacity']=={'D/glass':.42,'D/rollGlass':.065,'D/windshield':.56,'D/lens':.14}
period=datetime.now(timezone(timedelta(hours=9))).isoformat();rec={'agent':'F','at_jst':period,'node':subprocess.check_output(['node','--version']).decode().strip(),'JS_files_syntax_check':res,'shipped_raster_images_decoded':pics,'static_model_for_user_zip_crc':'all pass','static_GLB_and_BLEND_identical_in_models_zip':True,'glb_sha256':lib['sha256'],'embedded_textures':lib['images'],'scope':'Offline validation. Does not certify arbitrary GPU or real-world dimensions.'};(q/'f/final-files.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2));print(len(res),'parsed JavaScript;',len(pics),'fully decoded images;',len(verts['materials']),'GLB materials;',lib['images'],'textures')
