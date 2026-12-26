#!/bin/bash
# joints of the model from the photo cameras, rectified onto the same metre grid as jointgrid.py
S=/tmp/claude-0/s/801663201691/scratchpad; cd /home/user/383-Tokai
$S/venv/bin/python - > $S/refs/w/jm.txt <<'P'
import sys;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools');sys.argv=['x']
from prj import pr
o=[]
for c,e in (('2',10.4),('3',10.4),('4',10.4),('5',10.4),('6',10.475)):
    p=[pr(c,(x,y,1.22)) for x in (e-.35,e+2.0) for y in (.12,1.12)];u=[a[0] for a in p];v=[a[1] for a in p]
    o.append(f"j{c}|{c}|qa/phase25/F/cameras/a5-2026-car{c}.json|{int(min(u))},{int(min(v))},{int(max(u))},{int(max(v))}")
print(';'.join(o))
P
TIME=morning LOD0=1 WIDTH=1100 MATCH="$(cat $S/refs/w/jm.txt)" timeout 175 node qa/phase21/F/shoot.mjs --site ${SITE:-site} --js qa/phase25/F/match.mjs --out $S/shots/jm | tail -1
for LOW in '' 1; do export LOW; $S/venv/bin/python - <<'P'
import sys,os;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools');sys.argv=['x']
from prj import pr
import numpy as np
LOW=os.environ.get('LOW');X0,Y1,Z0=(.25,.80,1.15) if LOW else (-.35,1.1,1.22)
from PIL import Image
from scipy.ndimage import map_coordinates
S='/tmp/claude-0/s/801663201691/scratchpad/';W,H,K=1.9,.72,480;o=Image.new('RGB',(2*int(W*K)+8,3*(int(H*K)+4)));B0={q.split('|')[0]:list(map(int,q.split('|')[3].split(','))) for q in open(S+'refs/w/jm.txt').read().strip().split(';')}
for i,(c,e) in enumerate((('2',10.4),('3',10.4),('4',10.4),('5',10.4),('6',10.475))):
    b=B0['j'+c];im=np.asarray(Image.open(S+f'shots/jm/j{c}.png').convert('RGB')).astype(float);f=im.shape[1]/(b[2]-b[0]);A=[];B=[]
    for x in (e+X0,e+X0+.95,e+X0+1.9):
        for y in (Y1-.7,Y1-.4,Y1):
            u,v=pr(c,(x,y,Z0));u=(u-b[0])*f;v=(v-b[1])*f;A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];B+=[u,v]
    h=np.append(np.linalg.lstsq(np.array(A),np.array(B),rcond=None)[0],1).reshape(3,3);gx,gy=np.meshgrid(e+X0+np.arange(int(W*K))/K,Y1-np.arange(int(H*K))/K);w=h[2,0]*gx+h[2,1]*gy+1;u=(h[0,0]*gx+h[0,1]*gy+h[0,2])/w-.5;v=(h[1,0]*gx+h[1,1]*gy+h[1,2])/w-.5
    t=np.stack([map_coordinates(im[...,k],[v,u],order=1) for k in range(3)],-1)/255;t=np.clip(t,0,1)**.62*1.25;o.paste(Image.fromarray(np.uint8(np.clip(t*255,0,255))),((i%2)*(int(W*K)+8),(i//2)*(int(H*K)+4)))
o.save(S+'shots/x'+('low' if LOW else '')+'.png')
P
done
