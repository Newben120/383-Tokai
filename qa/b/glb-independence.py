"""Independent, read-only GLB 2.0 mechanical export audit. No importer, GPU or render.
Reads the actual BIN positions, index streams and instancing attributes as well as names.
Proves parked geometry and parenting; not the application's dynamics or visual accuracy."""
from pathlib import Path
from collections import Counter
from datetime import datetime,timezone,timedelta
import argparse,struct,json,hashlib,numpy as np
ap=argparse.ArgumentParser()
root=Path(__file__).resolve().parents[2]
ap.add_argument('file',nargs='?',default='exports/383-A4-final.glb')
ap.add_argument('--out',default='qa/b/glb-independent.json')
args=ap.parse_args();source=(root/args.file).resolve();f=source.open('rb')
magic,version,length,jlen,jtype=struct.unpack('<4sIIII',f.read(20));assert magic==b'glTF' and version==2 and length==source.stat().st_size and jtype==0x4e4f534a
g=json.loads(f.read(jlen));bl,bt=struct.unpack('<II',f.read(8));assert bt==0x004e4942;raw=f.read(bl);assert len(raw)==bl and not f.read(1)
buffers=g['bufferViews'];acc=g['accessors'];nodes=g['nodes'];meshes=g['meshes'];dtype={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT3':9,'MAT4':16}
def vals(i):
 a=acc[i];v=buffers[a['bufferView']];d=np.dtype(dtype[a['componentType']]);n=a['count'];k=dim[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',k*d.itemsize);assert (n-1)*s+k*d.itemsize+a.get('byteOffset',0)<=v['byteLength'];assert v['buffer']==0
 return np.ndarray((n,k),dtype=d,buffer=raw,offset=o,strides=(s,d.itemsize))
issues=[];checks=0
def check(cond,what):
 global checks
 checks+=1
 if not cond:issues.append(what)
parent={}
for i,v in enumerate(nodes):
 for c in v.get('children',[]):check(c not in parent,'multiple parents '+str(c));parent[c]=i
def descend(i):
 yield i
 for c in nodes[i].get('children',[]):yield from descend(c)
def part(i):
 n=nodes[i].get('name','').split('__')
 return n[1] if len(n)>1 else ''
def named(i,k,direct=False):return [j for j in (nodes[i].get('children',[]) if direct else descend(i)) if part(j)==k]
def unique(i,k,direct=False):
 li=named(i,k,direct);check(len(li)==1,f'Expected one {k} under node {i}; got {li}')
 return li[0] if li else None
ext='EXT_mesh_gpu_instancing';inst={}
for i,v in enumerate(nodes):
 if ext in v.get('extensions',{}):
  a=v['extensions'][ext]['attributes'];d={k:vals(x) for k,x in a.items()};cc={k:len(x) for k,x in d.items()}
  check(len(cc)>0 and len(set(cc.values()))==1 and next(iter(cc.values()))>0,f'EXT count node {i}')
  check('mesh' in v and all(bool(np.isfinite(x).all()) for x in d.values()),f'EXT mesh or finite values node {i}')
  inst[i]=next(iter(cc.values()))
meshCache={};uvKinds=Counter()
def geometry(i):
 v=nodes[i]
 if 'mesh' not in v:check(False,f'no mesh on mechanical leaf {i}');return []
 mi=v['mesh']
 if mi in meshCache:return meshCache[mi]
 prim=meshes[mi]['primitives'];check(bool(prim),f'empty mesh {mi}');ps=[];triangles=0
 for p in prim:
  xyz=vals(p['attributes']['POSITION']);ix=vals(p['indices']).ravel() if 'indices' in p else np.arange(len(xyz))
  check(len(xyz)>2 and bool(np.isfinite(xyz).all()) and np.ptp(xyz,axis=0).sum()>.001,f'no nonconstant finite positions {mi}')
  check(p.get('mode',4)==4 and len(ix)>2 and len(ix)%3==0 and ix.min()>=0 and ix.max()<len(xyz),f'non-triangular primitive or index out of bounds {mi}')
  if 'TEXCOORD_1' in p['attributes']:
   a=acc[p['attributes']['TEXCOORD_1']];uvKinds[(a['componentType'],a.get('normalized',False))]+=1
  ps.append(xyz);triangles+=len(ix)//3
 meshCache[mi]=ps;return ps
cars=[];roots=g['scenes'][g.get('scene',0)]['nodes'];check(len(roots)==6,'expected six chassis scene roots')
for no,i in enumerate(roots,1):
 nm=nodes[i].get('name','');check(nm.startswith('rail_A4-'+str(no)+'__chassis__'),f'chassis name/order {nm}');tilt=unique(i,'tilt',True);body=unique(tilt,'body',True);bo=sorted(named(i,'C-DT61A',True)+named(i,'C-TR245A',True), key=lambda k:nodes[k].get('name',''))
 expected='C-DT61A' if no%2==0 else 'C-TR245A';check(len(bo)==2 and all(part(k)==expected for k in bo),f'two correctly typed bogie roots on car {no}')
 bparts=list(named(body,'underframe',True));check(len(bparts)==2,f'underframe sides on car {no}');[geometry(k) for k in bparts]
 ac=unique(body,'C-AU35S',True);geometry(ac);bodies={'bodyNode':body,'underframeNodes':bparts,'ACmeshNode':ac,'bogies':[],'pantographs':[]}
 for j,bi in enumerate(bo):
  xyz=nodes[bi].get('translation',[0,0,0]);expectedX=([6.7425,-7.6575] if no==1 else [7.275,-7.125] if no==6 else [7.2,-7.2])[j]
  check(abs(xyz[0]-expectedX)<1e-5,f'bogie x offset {bi}');fr=unique(bi,'frame',True);geometry(fr)
  steering=named(bi,'steering',True);check(len(steering)==2,f'steering pivots {bi}')
  row={'id':bi,'type':part(bi),'frame':fr,'x':xyz[0],'wheelsets':[],'flexLeads':[]}
  for a in steering:
   wi=unique(a,'wheelset',True);pos=nodes[a].get('translation',[0,0,0]);check(abs(abs(pos[0])-1.125)<1e-5 and abs(pos[1]-.405)<1e-5,f'axle position {a}')
   ps=np.concatenate(geometry(wi));radius=np.hypot(ps[:,0],ps[:,1]);res=[]
   for sign in [-1,1]:
    z=ps[:,2]*sign;ring=(z>.541)&(z<.615)&(abs(radius-.405)<.0001)
    res.append(int(np.sum(ring)));check(res[-1]>=6,f'wheel nominal tread vertices not found on side {sign} node {wi}')
   row['wheelsets'].append({'node':wi,'pivot':a,'localTreadVerticesL_R':res})
  for fi in named(bi,'journal-flexible-leads',True):geometry(fi);row['flexLeads'].append(fi)
  bodies['bogies'].append(row)
 pans=named(body,'C-PS27',True)
 check(len(pans)==(1 if no%2==0 else 0),f'collector car {no}');check(len(named(i,'C-PS27'))==len(pans),f'collector outside tilted body {no}')
 for pi in pans:
  pieces={}
  for k in ['base','lower','upper','tie','crank','shoe']:
   j=unique(pi,'ps27-'+k,True);geometry(j);pieces[k]=j
  check(abs(nodes[pieces['lower']]['translation'][0]-7.41)<1e-5,f'collector base does not match B source {pi}')
  check(abs(nodes[pieces['shoe']]['translation'][1]-4.889)<.001,f'parked collector represention is not raised {pi}')
  bodies['pantographs'].append({'root':pi,'parts':pieces})
 bodies.update(no=no,root=i,tilt=tilt,carInstances=sum(v for j,v in inst.items() if j in set(descend(i))));cars.append(bodies)
summary=dict(file=source.name,size=length,sha256=hashlib.sha256(source.read_bytes()).hexdigest(),author='B / train383_b_ultra',
 measuredJST=datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds'),method='GLB2 JSON + binary geometry, index and instance accessor check independent of Three/Blender. Static parked export, no animation playback test. Names checked with mesh/nonempty numeric evidence; fine mechanical identification, physical precision and material rendering cannot be certified from the GLB alone.',
 extRequired=g.get('extensionsRequired',[]),extNodes=len(inst),extInstances=sum(inst.values()),BuniqueMeshes=len(meshCache),BsecondUVs=[{'type':k[0],'normalized':k[1],'count':n} for k,n in uvKinds.items()],
 counts={'cars':len(cars),'bogies':sum(len(c['bogies']) for c in cars),'wheelsets':sum(len(t['wheelsets']) for c in cars for t in c['bogies']),'pantographs':sum(len(c['pantographs']) for c in cars),'underframes':sum(len(c['underframeNodes']) for c in cars),'flexibleLeads':sum(len(t['flexLeads']) for c in cars for t in c['bogies']),'ACpacks':sum(c['ACmeshNode'] is not None for c in cars)},
 cars=cars,numericAndStructuralChecks=checks,issues=issues)
(root/args.out).write_text(json.dumps(summary,indent=2));print(json.dumps({k:summary[k] for k in ['file','sha256','extRequired','extNodes','extInstances','BuniqueMeshes','counts','numericAndStructuralChecks','issues']}))
if issues:raise SystemExit(1)
