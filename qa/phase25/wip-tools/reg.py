"""reg.py OUT COLS CELL "cam|photo|x|y|hx|hy;..."  crops of photographs around body points through solved cameras; cam: number (A5) or name of fit"""
import json,sys,numpy as np
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/801663201691/scratchpad'
def P(d,X):
    W,H=d['size'];p=d['p'];ex,ey,ez,yaw,pit,rol,f=p[:7];s=d['side']
    fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
    q=np.array(X)-[ex,ey,ez];return W/2+f*(q@r)/(q@fw),H/2-f*(q@u)/(q@fw)
out,C,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);ims=[]
for t in sys.argv[4].split(';'):
    c,ph,x,y,hx,hy=t.split('|');x,y,hx,hy=map(float,(x,y,hx,hy))
    d=json.load(open(f'/home/user/383-Tokai/qa/phase25/F/cameras/a5-2026-car{c}.json' if c.isdigit() else f'{S}/refs/{c}.json'));s=d['side'];z=(1.41 if y>1.5 else 1.35 if y>1.1 else 1.284)*s
    p=[P(d,[x+a*hx,y+b*hy,z]) for a in (-1,1) for b in (-1,1)];u0,u1=min(q[0] for q in p),max(q[0] for q in p);v0,v1=min(q[1] for q in p),max(q[1] for q in p)
    im=Image.open(f'{S}/refs/t/{ph}.jpg').convert('RGB').crop((int(u0),int(v0),int(u1)+1,int(v1)+1));im=im.resize((w,max(1,round(im.height*w/im.width))),Image.LANCZOS)
    D=ImageDraw.Draw(im);D.text((4,4),f'{c}/{ph} x{x} {int(u0)},{int(v0)} {(u1-u0)/w:.3f}',fill=(255,255,0));ims.append(im)
rows=[ims[i:i+C] for i in range(0,len(ims),C)];hs=[max(i.height for i in r) for r in rows];o=Image.new('RGB',(C*(w+6),sum(hs)+6*len(hs)));y=0
for r,h in zip(rows,hs):
    for k,i in enumerate(r):o.paste(i,(k*(w+6),y))
    y+=h+6
o.save(out);print(o.size)
