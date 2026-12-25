"""Inspect actual GLB. Use embedded pixels and physically oriented primitives,
not source-program labels alone, to reconstruct what an orthographic viewer sees.
Assumes the roller's within-frame chart is planar, no fictitious flip for one side."""
from pathlib import Path as P
import io,struct,json,hashlib,sys
from PIL import Image as I, ImageOps
import numpy as np
r=P(__file__).resolve().parents[2];src=P(sys.argv[1]) if len(sys.argv)>1 else r/'exports/383-A4-final.glb'
out=r/'qa/a/glb-release';out.mkdir(exist_ok=True,parents=True)
b=src.read_bytes();ln=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+ln]);binpart=memoryview(b)[28+ln:];mv=j['bufferViews']
def view(i):
 x=mv[i];o=x.get('byteOffset',0);return binpart[o:o+x['byteLength']]
def acc(i):
 a=j['accessors'][i];v=mv[a['bufferView']];T={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4',5122:'<i2',5120:'i1'}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];dt=np.dtype(T);o=a.get('byteOffset',0);st=v.get('byteStride',dt.itemsize*n);return np.ndarray((a['count'],n),dtype=dt,buffer=view(a['bufferView']),offset=o,strides=(st,dt.itemsize))
def matfac(m,k):
 return m.get('pbrMetallicRoughness',{}).get(k)
tests=[]; panes=[]; bulbs=[];imgs={}; emiss=[]
for mi,m in enumerate(j['materials']):
 name=m.get('name','')
 if name in ['D/glass','D/rollGlass','D/windshield','D/lens']:
  panes.append({'name':name,'rgba':matfac(m,'baseColorFactor'),'alphaMode':m.get('alphaMode','OPAQUE'),'optics':m.get('extensions',{})})
 if name.startswith('A/') and name.split('/')[1] in ['headlight-exit','brow-exit','redLit','headLit','upperLit','whiteField']:
  bulbs.append({'name':name,'gltfMaterialIndex':mi,'alpha':(matfac(m,'baseColorFactor')or[1]*4)[3],'emissiveRGB':m.get('emissiveFactor',[0,0,0]),'strength':m.get('extensions',{}).get('KHR_materials_emissive_strength',{}).get('emissiveStrength',1),'car':1 if not any(x['name']==name for x in bulbs) else 6})
 if not name.startswith('A/roll-film-'):continue
 kind,no=name.split('-')[-2:];no=int(no);ref=matfac(m,'baseColorTexture');tx=j['textures'][ref['index']];img=j['images'][tx['source']];image=I.open(io.BytesIO(view(img['bufferView']))).convert('RGB');tf=ref.get('extensions',{}).get('KHR_texture_transform',{});s=np.array(tf.get('scale',[1,1]));o=np.array(tf.get('offset',[0,0]))
 original=np.array(image);height,width=original.shape[:2]
 for mesh in j['meshes']:
  for prim in mesh['primitives']:
   if prim.get('material',-1)!=mi:continue
   ps=acc(prim['attributes']['POSITION']);uv=acc(prim['attributes']['TEXCOORD_0']);norm=acc(prim['attributes']['NORMAL']);idx=acc(prim['indices']).ravel() if 'indices' in prim else np.arange(len(ps))
   groups=[np.where(norm[:,2]>0)[0],np.where(norm[:,2]<0)[0]] if kind=='side' else [np.arange(len(ps))]
   for gi,group in enumerate(groups):
    keep=np.intersect1d(idx,group);v=ps[keep];u=uv[keep]
    if len(keep)<3:continue
    if kind=='side':dd=np.mean(norm[keep,2]);right=np.array([1 if dd>0 else -1.,0,0])
    else:right=np.array([0,0,-1. if no==1 else 1.])
    horiz=v@right;vert=v[:,1];corru=np.corrcoef(horiz,u[:,0])[0,1];corrv=np.corrcoef(vert,u[:,1])[0,1]
    # UV across the actual tagged print rectangle, not the untransformed full two-frame atlas.
    mn=(u.min(axis=0)*s+o);mx=(u.max(axis=0)*s+o);box=(round(mn[0]*width),round(mn[1]*height),round(mx[0]*width),round(mx[1]*height));px=image.crop(box)
    if corru<0:px=ImageOps.mirror(px)
    if corrv>0:px=ImageOps.flip(px)
    key=f'{kind}-car{no}-'+str(gi);fn=key+'.png';px.save(out/fn)
    tests.append({'receiver':key,'component':'front normal +X Nagano or -X Nagoya; right is camera-right','baseImage':tx['source'],'embeddedSize':image.size,'rectPixels':box,'selectedSource':img['mimeType'],'frameArtworkSha256RGB':hashlib.sha256(px.tobytes()).hexdigest(),'corrScreenRightWithU':round(corru,5),'corrWorldUpWithV':round(corrv,5),'screenSizedImage':fn,'sourceMaterial':mi})
d={'what':'GLB standard PBR + actual bufferViews, positions, normals, UV coordinates, KHR_texture_transform; no source screenshot substituted','name':src.name,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'panes':panes,'headlightsAndTails':bulbs,'mountedPhysicalFilms':tests}
(out/'static-inspection.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
print('Panes',[(p['name'],p['rgba'][3]) for p in panes], 'physical films',len(tests));print([(t['receiver'],t['corrScreenRightWithU'],t['corrWorldUpWithV'],t['frameArtworkSha256RGB'][:10]) for t in tests])
