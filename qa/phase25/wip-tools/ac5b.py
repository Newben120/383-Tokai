# photo 05 re-solved with the long roof lines as extra constraints
import sys;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
import ac5,numpy as np
from ac5 import proj,X,px
from scipy.optimize import least_squares
from PIL import Image,ImageDraw
q=lambda a,b:np.array([a*1.0714/6.643+1140,b*1.0714/6.643+230])
near=[q(440,1040),q(830,905),q(1215,775)];far=[q(80,728),q(500,583),q(930,435)]
def line(p,y,z,pts):
    a,b=proj(p,np.array([[-3.,y,z],[-9.,y,z]]))[0];d=(b-a)/np.hypot(*(b-a));return [float(d[0]*(t-a)[1]-d[1]*(t-a)[0]) for t in pts]
def res(p):return np.concatenate([(proj(p,X)[0]-px).ravel()*np.repeat([1]*(len(X)-2)+[.4,.4],2),line(p,3.353,-1.04,near),line(p,3.30,1.225,far),[p[5]*5]])
b=None
for ex in (15,30,60):
  for ey in (12,20,35):
    for f in (2500,5000,9000):
      try:r=least_squares(res,[ex,ey,-ex*.5,-1.1,-.3,0,f],x_scale=[10,5,10,.3,.2,.1,3000],max_nfev=600)
      except Exception:continue
      if b is None or r.cost<b.cost:b=r
p=b.x
if __name__=='__main__':
    print(b.cost,p.round(3),res(p).round(1))
    S='/tmp/claude-0/s/801663201691/scratchpad/';bx=(1140,230,1420,400);w=1860;k=w/(bx[2]-bx[0])
    im=Image.open(S+'refs/t/05.jpg').convert('RGB').crop(bx).resize((w,int((bx[3]-bx[1])*k)),3);D=ImageDraw.Draw(im)
    P=lambda x,y,z:tuple(((proj(p,np.array([[x,y,z]]))[0][0]-[bx[0],bx[1]])*k).tolist())
    for x in (-8.33,-7.36):
        for z in (-.5,.5):D.line([P(x,3.367,z),P(x,3.6,z)],fill=(255,40,40),width=3);D.text(P(x,3.6,z),f'{x},{z}',fill=(255,40,40))
    D.line([P(-9.29,3.367,-.45),P(-9.29,3.73,-.45)],fill=(255,0,255),width=3)
    for x in np.arange(-10.4,-3,1):D.line([P(x,3.367,z) for z in np.arange(-1,1.05,.1)],fill=(0,255,255),width=1);D.text(P(x,3.367,-1),f'{x:.1f}',fill=(0,255,255))
    im.save(S+'shots/m6.png');print(im.size)
