# photo 05 with a metre net on the roof plane (A/C-local axes: X towards the cab, Z<0 the visible side)
import sys;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
import ac5,numpy as np
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/801663201691/scratchpad/'
b=(1140,230,1420,400);w=1860;k=w/(b[2]-b[0])
im=Image.open(S+'refs/t/05.jpg').convert('RGB').crop(b).resize((w,int((b[3]-b[1])*k)),3);raw=im.copy();D=ImageDraw.Draw(im)
P=lambda x,y,z:tuple(((ac5.proj(ac5.p,np.array([[x,y,z]]))[0][0]-[b[0],b[1]])*k).tolist())
for x in np.arange(-11,-2.9,.5):
    pts=[P(x,3.37-.011*(z/.9)**2 if abs(z)<1 else 3.355,z) for z in np.arange(-1.05,1.06,.15)];D.line(pts,fill=(255,60,60) if abs(x-round(x))<.01 else (255,200,0),width=1);D.text(pts[0],f'{x:.1f}',fill=(0,255,255))
for z in (-1,-.5,0,.5,1):
    D.line([P(x,3.365,z) for x in np.arange(-11,-2.9,.5)],fill=(0,220,255),width=1)
o=Image.new('RGB',(w,im.height*2+4));o.paste(raw,(0,0));o.paste(im,(0,im.height+4));o.save(S+'shots/m5.png');print(o.size)
