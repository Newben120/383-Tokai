#!/usr/bin/env python3
"""E independent production captures; pass phase1 or phase21, optionally a comma list of views. No model modifications."""
from pathlib import Path as P
import os,sys,json,hashlib
D=P(__file__).resolve().parent
project=D.parents[2];base=project.parent/'train383-phase1-baseline'
stage=sys.argv[1]
importpath=project/'qa/f'
sys.path.insert(0,str(importpath))
os.environ['BENCH_SITE']=str((base if stage=='phase1' else project)/'site')
from rig import Bench,now
camera=P(__file__).with_name('cameras.json')
def layout(no):
 s=1 if no==1 else -1
 n=11.06 if no==1 else 10.53
 def v(tag,eye,tgt,fov,tm='day',rev=None):
  return dict(tag='%d-%s'%(no,tag),no=no,view='front',time=tm,quality='standard',eye=[eye[0]*s,eye[1],eye[2]*s],target=[tgt[0]*s,tgt[1],tgt[2]*s],fov=fov,opt={'solo':True,'forceDetail':True,'head':True,'tail':True,'reverse':bool(no==6) if rev is None else rev},ticks=1,dt=1/60)
 return [v('front',[n+11.1,1.78,.0],[n-1.1,1.82,0],19.7),v('left',[n+5.4,2.85,5.6],[n-1.9,1.76,0],29),v('right',[n+5.4,2.85,-5.6],[n-1.9,1.76,0],29),v('side',[n-1.9,1.91,-7.5],[n-1.9,1.91,0],32),v('window',[n+3.0,3.65,-2.45],[n-.85,2.58,0],29),v('lights',[n+2.25,2.05,1.5],[n-.10,1.75 if no==1 else 1.90,1.06],22),v('skirt',[n+2.9,.93,-1.62],[n-.15,.63,0],28),v('night-head',[n+6,2.45,3.4],[n-1.1,1.74,0],30,'night'),v('night-tail',[n+6,2.45,3.4],[n-1.1,1.74,0],30,'night',no!=6)]
cams=layout(1)+layout(6)
if not camera.exists():camera.write_text(json.dumps(cams,indent=2))
filters=sys.argv[2].split(',') if len(sys.argv)>2 else []
camlist=[q for q in cams if not filters or q['tag'] in filters]
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
site=base if stage=='phase1' else project
out=D/'captures'/stage
with Bench(str(out),896,640,webgl=True) as b:
 b.meta.update(phase=stage,creator='Phase1 team baseline; current geometry B/C; fittings D; integration F',render='phase21_e_ultra',qa='phase21_e_ultra',cameraAssetHash=digest(camera),source={str(p.relative_to(site)):digest(p) for p in sorted((site/'site/a').glob('*.js'))})
 for q in camlist:
  b.shoot(q['tag'],{k:v for k,v in q.items() if k!='tag'})
 b.check('GL_NO_ERROR',all(x['gl']==0 for x in b.meta['captures']))
 b.check('No page exceptions or missing resources',not (b.meta['errors'] or b.meta['failed'] or b.meta['missing']))
