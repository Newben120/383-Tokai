"""D2: bake an irradiance lookup from the A car-specific aperture register, not a photograph.
No cell contains a stock noise mask. For every longitudinal/vertical sample RGB is
the physically bounded visible solid angle of the model windows at 3 distances.
Model apertures are approximations of A4; no measured photometry is asserted.
"""
from pathlib import Path
import json, subprocess, hashlib
import numpy as np
from PIL import Image
home=Path(__file__).resolve().parents[2]
W,H=256,48; xmin,xmax=-11.25,11.25;ymin,ymax=.65,3.58
x=np.linspace(xmin,xmax,W)[None,:];y=np.linspace(ymin,ymax,H)[:,None]
depths=[.11,.74,2.52]
cmd="""import {layout} from './site/a/layout.js';
console.log(JSON.stringify(Array.from({length:6},(_,i)=>[-1,1].map(s=>layout(i+1,s)))));"""
aft=json.loads(subprocess.check_output(['node','--input-type=module','-e',cmd],cwd=home))
A=np.zeros((6*2*H,W,3),dtype='uint8');stats=[]
for i,g in enumerate(aft):
 for side,car in enumerate(g):
  panes=car['windows'].copy()+[dict(x=d['x']+d['slide']*.004,y=2.421,w=.508,h=.946) for d in car['doors']]
  for di,dist in enumerate(depths):
   ao=np.zeros((H,W))
   for p in panes:
    lx=p['x']-p['w']*.5-x;rx=lx+p['w'];by=p['y']-p['h']*.5-y;ty=by+p['h']
    def ang(u,v):return np.arctan2(u*v,dist*np.sqrt(dist*dist+u*u+v*v))
    ao+=ang(rx,ty)-ang(lx,ty)-ang(rx,by)+ang(lx,by)
   ao=np.clip(ao/(2*np.pi),0,1)
   A[(i*2+side)*H:(i*2+side+1)*H,:,di]=np.rint(255*ao).astype('uint8')
   stats.append(dict(car=i+1,side='R' if side else 'L',depth=dist,windows=len(panes),min=float(ao.min()),maximum=float(ao.max()),mean=float(ao.mean())))
out=home/'site/d/cabin.webp';Image.fromarray(A).save(out,'WEBP',lossless=True,method=6)
decoded=np.asarray(Image.open(out)); assert np.array_equal(A,decoded)
m=dict(source='site/a/layout.js and the closed-door pane dimensions (site/a/shell.js, glass/window)',layoutSha=hashlib.sha256((home/'site/a/layout.js').read_bytes()).hexdigest(),image=out.name,sha256=hashlib.sha256(out.read_bytes()).hexdigest(),size=list(Image.open(out).size),xyz_m=[xmin,xmax,ymin,ymax,depths],rowsPerFace=H,columns=W,
       model='Two side walls only; rectangular apertures/solid angle / 2π, three transverse lookup layers; no dynamic door occluders. Not a path-traced or measured light transport solution.',stats=stats)
(home/'qa/d/d2/cabin-field.json').write_text(json.dumps(m,indent=2))
print(out.name,out.stat().st_size,m['layoutSha'],m['sha256'])
