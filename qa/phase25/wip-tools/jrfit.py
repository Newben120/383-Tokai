from PIL import Image
import numpy as np, json
from scipy.optimize import least_squares
S='/tmp/claude-0/s/801663201691/scratchpad/'
a=np.asarray(Image.open(S+'refs/w/jrc.png'))[...,3]/255.;H,W=a.shape
def edgeY(x,lo,hi):
    c=a[lo:hi,int(x)];i=np.where(np.diff(np.sign(c-.5))!=0)[0]
    if not len(i):return None
    i=i[0];return lo+i+(.5-c[i])/(c[i+1]-c[i])+.5
def edgeX(y,lo,hi):
    c=a[int(y),lo:hi];i=np.where(np.diff(np.sign(c-.5))!=0)[0]
    if not len(i):return None
    i=i[0];return lo+i+(.5-c[i])/(c[i+1]-c[i])+.5
def bez(p,t):t=t[:,None];return (1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]
def fit(V,Hz,pts):
    # V=(x, y guess) with a vertical tangent, Hz=(x guess, y) with a horizontal one
    pts=np.array(pts);sy=np.sign(Hz[1]-V[1]);sx=np.sign(V[0]-Hz[0]);t=np.linspace(0,1,400)
    def P(q):return np.array([[V[0],q[0]],[V[0],q[0]+sy*q[2]],[q[1]+sx*q[3],Hz[1]],[q[1],Hz[1]]])
    def res(q):
        c=bez(P(q),t);return np.sqrt(((pts[:,None]-c[None])**2).sum(2).min(1)+1e-9)
    dy=abs(Hz[1]-V[1])*.55;dx=abs(V[0]-Hz[0])*.55;r=least_squares(res,[V[1],Hz[0],dy,dx]);print(np.round(P(r.x)).tolist(),'max err',round(res(r.x).max(),2));return P(r.x)
def samp(xs,ys,xr,yr):
    p=[(x+.5,edgeY(x,*yr)) for x in xs]+[(edgeX(y,*xr),y+.5) for y in ys];return [q for q in p if None not in q]
R={}
R['Jo_r']=fit((2006,1530),(996,2082),samp(range(1020,1800,40),range(1560,1920,20),(1400,2100),(1700,2082)))
R['Jo_l']=fit((0,1530),(990,2082),samp(range(200,980,40),range(1580,1920,20),(0,500),(1700,2082)))
R['Ji_l']=fit((522,1440),(996,1614),samp(range(640,980,20),range(1470,1580,10),(400,800),(1500,1700)))
R['Ji_r']=fit((1491,1440),(996,1614),samp(range(1000,1370,20),range(1450,1570,10),(1250,1600),(1500,1700)))
R['Ro_t']=fit((3840,630),(3440,0),samp(range(3480,3700,20),range(100,600,20),(3500,3839),(0,400)))
R['Ro_b']=fit((3840,630),(3440,1288),samp(range(3480,3700,20),range(680,1200,20),(3500,3839),(900,1400)))
R['Ri_t']=fit((3340,650),(3220,471),samp(range(3235,3300,5),range(490,640,8),(3200,3500),(440,600)))
R['Ri_b']=fit((3340,650),(3220,832),samp(range(3235,3300,5),range(660,820,8),(3200,3500),(700,900)))
json.dump({k:v.tolist() for k,v in R.items()},open(S+'refs/w/jr.json','w'))
