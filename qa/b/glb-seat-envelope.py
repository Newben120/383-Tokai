"""Release follow-up ONLY: inspect exported C accessible-seat AO; not total-module bounds."""
from pathlib import Path
import struct,json,hashlib,sys,numpy as np
from datetime import datetime,timezone,timedelta
r=Path(__file__).resolve().parents[2];src=r/(sys.argv[2] if len(sys.argv)>2 else 'exports/383-A4-final.glb');name=sys.argv[1] if len(sys.argv)>1 else 'glb-seat-shadow-final.json'
with src.open('rb') as f:
 h=f.read(20);g=json.loads(f.read(struct.unpack('<I',h[12:16])[0]));f.read(8);binary=f.read()
def vec(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];d=np.dtype({5126:'<f4',5121:'u1',5123:'<u2'}[a['componentType']]);return np.ndarray((a['count'],k),dtype=d,buffer=binary,offset=a.get('byteOffset',0)+v.get('byteOffset',0),strides=(v.get('byteStride',k*d.itemsize),d.itemsize))
def m4(r,t,s):
 x,y,z,w=r;M=np.eye(4);M[:3,:3]=np.array([[1-2*y*y-2*z*z,2*x*y-2*w*z,2*x*z+2*w*y],[2*x*y+2*w*z,1-2*x*x-2*z*z,2*y*z-2*w*x],[2*x*z-2*w*y,2*y*z+2*w*x,1-2*x*x-2*y*y]])@np.diag(s);M[:3,3]=t;return M
cases=[]
def walk(i,P,car):
 v=g['nodes'][i];M=P@ (np.array(v['matrix']).reshape(4,4).T if 'matrix' in v else m4(v.get('rotation',[0,0,0,1]),v.get('translation',[0,0,0]),v.get('scale',[1]*3)))
 if v.get('name','').startswith('C.accessible_hi.C.seat-pedestal.ao'):
  pairs=[];E=v.get('extensions',{}).get('EXT_mesh_gpu_instancing',{}).get('attributes',{});els={k:vec(a) for k,a in E.items()};n=len(next(iter(els.values()))) if els else 1
  for j in range(n):
   R=els['ROTATION'][j] if 'ROTATION' in els else [0,0,0,1];t=els['TRANSLATION'][j] if 'TRANSLATION' in els else [0,0,0];s=els['SCALE'][j] if 'SCALE'in els else [1]*3;N=M@m4(R,t,s)
   for p in g['meshes'][v['mesh']]['primitives']:
    x=vec(p['attributes']['POSITION']);z=x[:,0]*N[2,0]+x[:,1]*N[2,1]+x[:,2]*N[2,2]+N[2,3];pairs.append((float(z.min()),float(z.max())))
  cases.append({'car':car,'node':i,'instanceCount':n,'leftZ':min(v[0] for v in pairs),'rightZ':max(v[1] for v in pairs)})
 for ch in v.get('children',[]):walk(ch,M,car)
for car,i in enumerate(g['scenes'][g.get('scene',0)]['nodes'],1):
 for ch in g['nodes'][i].get('children',[]):walk(ch,np.eye(4),car)
out={'source':src.name,'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'JST':datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds'),
 'author':'B / train383_b_ultra','scope':'C accessible-seat pedestal shadow; glTF POSITION in body coordinate with per-instance and node transforms. A texture with transparent corners may not be visible. Source of C fix: C.',
 'halfBodyWidthM':1.426,'cases':cases,'allWithinNominalBody':bool(cases) and all(c['leftZ']>=-1.426 and c['rightZ']<=1.426 for c in cases)}
(r/'qa/b'/name).write_text(json.dumps(out,indent=2));print(json.dumps(out))
