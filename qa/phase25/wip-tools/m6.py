import sys;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
import ac5,numpy as np
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/801663201691/scratchpad/'
b=(1220,250,1420,370);w=1860;k=w/(b[2]-b[0])
im=Image.open(S+'refs/t/05.jpg').convert('RGB').crop(b).resize((w,int((b[3]-b[1])*k)),3);D=ImageDraw.Draw(im)
P=lambda x,y,z:tuple(((ac5.proj(ac5.p,np.array([[x,y,z]]))[0][0]-[b[0],b[1]])*k).tolist())
def mark(n,x,y,z,c):
    u,v=P(x,y,z);D.ellipse((u-6,v-6,u+6,v+6),outline=c,width=2);D.text((u+8,v-6),n,fill=c)
for x in (-8.33,-7.36):
    for z in (-.5,.5):mark(f'{x},{z}',x,3.6,z,(255,40,40));D.line([P(x,3.367,z),P(x,3.6,z)],fill=(255,40,40),width=2)
for z in (-.45,.45):mark(f'can{z}',-9.29,3.73,z,(255,0,255));D.line([P(-9.29,3.367,z),P(-9.29,3.73,z)],fill=(255,0,255),width=2)
for x in (-10.4,-9.6,-7,-6.9,-6.8,-6.5,-6):D.line([P(x,3.367,z) for z in np.arange(-1,1.05,.1)],fill=(0,255,255),width=1);D.text(P(x,3.367,-1),str(x),fill=(0,255,255))
im.save(S+'shots/m6.png');print(im.size)
