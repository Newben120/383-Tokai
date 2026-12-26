# rectify a side rectangle: rec.py OUT PXM "cam,photo,x0,x1,y0,y1,z;..." 
import sys,numpy as np;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
from PIL import Image,ImageDraw
from prj import pr,cam
S='/tmp/claude-0/s/801663201691/scratchpad/'
def solve(src,dst):
    A=[];b=[]
    for (x,y),(u,v) in zip(src,dst):A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];b+=[u,v]
    return np.linalg.solve(np.array(A,float),np.array(b,float))
def rect(c,n,x0,x1,y0,y1,z,k,p=None):
    d=cam(c);s=d['side'];im=Image.open(p or S+f'refs/t/{n}.jpg').convert('RGB');q=im.width/d['size'][0]
    W,H=int((x1-x0)*k),int((y1-y0)*k)
    L,R=(x0,x1) if s>0 else (x1,x0)
    # facing the right side (+Z) +X lies to the right
    P=[pr(c,(x,y,s*z)) for x,y in ((L,y1),(R,y1),(R,y0),(L,y0))]
    m=solve([(0,0),(W,0),(W,H),(0,H)],[(u*q,v*q) for u,v in P]);pm=abs(P[1][0]-P[0][0])*q/(x1-x0)
    return im.transform((W,H),Image.PERSPECTIVE,tuple(m),Image.BICUBIC),pm
if __name__=='__main__':
    k=float(sys.argv[2]);R=[]
    for a in sys.argv[3].split(';'):
        c,n,*v=a.split(',');v=list(map(float,v));im,pm=rect(c,n,*v,k);ImageDraw.Draw(im).text((3,3),f'{c} #{n} {pm:.0f}px/m',fill=(255,255,0),font_size=16,stroke_width=2,stroke_fill=(0,0,0));R.append(im)
    C=2 if len(R)>1 else 1;w=max(i.width for i in R);h=max(i.height for i in R);o=Image.new('RGB',(C*(w+6),-(-len(R)//C)*(h+6)))
    for i,im in enumerate(R):o.paste(im,((i%C)*(w+6),(i//C)*(h+6)))
    o.save(sys.argv[1]);print(o.size)
