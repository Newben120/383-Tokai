# photo | model through the same camera: list of tag|car|photo|x0,x1,y0,y1 (body metres, right side)
import sys,os,json,subprocess;L=sys.argv[1:];sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools');sys.argv=['x']
from prj import pr
from PIL import Image,ImageDraw
import numpy as np
S='/tmp/claude-0/s/801663201691/scratchpad/';M=[];B={}
for q in L:
    t,c,n,b=q.split('|');x0,x1,y0,y1=map(float,b.split(','));p=[pr(c,(x,y,z)) for x in (x0,x1) for y in (y0,y1) for z in (1.15,)]
    u=[a[0] for a in p];v=[a[1] for a in p];B[t]=(n,[int(min(u)),int(min(v)),int(max(u))+1,int(max(v))+1]);M.append(f"{t}|{c}|qa/phase25/F/cameras/a5-2026-car{c}.json|"+','.join(map(str,B[t][1])))
W=int(os.environ.get('WIDTH',900));r=subprocess.run(['node','qa/phase21/F/shoot.mjs','--site','site','--js','qa/phase25/F/match.mjs','--out',S+'shots/own'],env={**os.environ,'MATCH':';'.join(M),'LOD0':'1','TIME':os.environ.get('TIME','morning'),'WIDTH':str(W)},cwd='/home/user/383-Tokai',capture_output=True,text=True,timeout=200);print(r.stdout[-200:],r.stderr[-300:])
R=[]
for q in L:
    t=q.split('|')[0];n,b=B[t];m=Image.open(S+f'shots/own/{t}.png').convert('RGB');p=Image.open(S+f'refs/t/{n}.jpg').convert('RGB').crop(b).resize(m.size,3)
    f=lambda i,g,k:Image.fromarray(np.uint8(np.clip((np.asarray(i)/255)**g*k*255,0,255)));o=Image.new('RGB',(2*W+6,m.height));o.paste(f(p,.7,1.15),(0,0));o.paste(f(m,.85,1.),(W+6,0));ImageDraw.Draw(o).text((5,5),f'{t} photo {n}',fill='yellow');R.append(o)
o=Image.new('RGB',(2*W+6,sum(i.height+6 for i in R)));y=0
for i in R:o.paste(i,(0,y));y+=i.height+6
o.save(S+'shots/x.png');print(o.size)
