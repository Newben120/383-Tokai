# overlay height lines of a seat back (its own frame) on a photograph with a fitted camera
import sys,math
from PIL import Image,ImageDraw
def proj(cam,tgt,vf,W,H):
    sub=lambda a,b:[a[i]-b[i] for i in range(3)];cr=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
    n=lambda v:[x/math.sqrt(sum(q*q for q in v)) for x in v]
    f=n(sub(tgt,cam));r=n(cr(f,[0,1,0]));u=cr(r,f);k=H/2/math.tan(math.radians(vf)/2)
    def P(p):
        d=sub(p,cam);z=sum(d[i]*f[i] for i in range(3));return (W/2+k*sum(d[i]*r[i] for i in range(3))/z,H/2-k*sum(d[i]*u[i] for i in range(3))/z)
    return P
tag,photo,cam,tgt,vf,seats,phi,drop,front,half,out=sys.argv[1:12]
im=Image.open(photo).convert('RGB');W,H=im.size;P=proj(eval(cam),eval(tgt),float(vf),W,H);d=ImageDraw.Draw(im)
phi=float(phi);drop=float(drop);front=float(front);half=float(half)
for (x,z,s) in eval(seats):
  for i in range(0,76,5):
    y=i/100;px=[]
    for q in (-half,0,half):
      X=x+s*(-.143+front*math.cos(phi)-y*math.sin(phi));Y=1.12+.433-drop+y*math.cos(phi)+front*math.sin(phi);px.append(P([X,Y,z+q]))
    d.line(px,fill=(255,60,60) if i%10 else (255,255,0),width=2);d.text(px[2],f'{y:.2f}',fill=(255,255,255))
im.save(out,quality=88)
