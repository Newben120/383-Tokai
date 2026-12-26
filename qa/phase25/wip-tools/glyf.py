"""Letters of the JNR-style car number as centre lines with a pen; fitted to the close photograph of モハ381-1030."""
import numpy as np
from shapely.geometry import LineString,Polygon,MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
from scipy.optimize import least_squares
S='/tmp/claude-0/s/801663201691/scratchpad/'
def path(p,n=14):
    """cubic chain: P0 C C P C C P ..."""
    p=np.asarray(p,float).reshape(-1,2);o=[p[0]]
    for i in range(0,len(p)-1,3):
        a,b,c,d=p[i:i+4];t=np.linspace(0,1,n+1)[1:,None];o+=list((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d)
    return np.array(o)
def pen(line,tv,th,cap='flat'):
    """stroke tv wide where it runs upright and th where it runs level"""
    k=tv/th;l=LineString([(x/k,y) for x,y in line]);g=l.buffer(th/2,cap_style=cap,join_style='round',quad_segs=10);return affinity.scale(g,k,1,origin=(0,0))
def ring(cx,cy,rx,ry,n,m=96):
    t=np.linspace(0,2*np.pi,m,endpoint=False);c,s=np.cos(t),np.sin(t);return np.stack([cx+rx*np.sign(c)*abs(c)**(2/n),cy+ry*np.sign(s)*abs(s)**(2/n)],1)
def soft(g,r):
    g=unary_union(g) if isinstance(g,list) else g
    return g.buffer(-r,quad_segs=6).buffer(r,quad_segs=6) if r>0 else g
def polys(g):return [g] if isinstance(g,Polygon) else [q for q in g.geoms if isinstance(q,Polygon)]
def raster(g,w,h,k=8):
    I=Image.new('L',(w*k,h*k));d=ImageDraw.Draw(I)
    for q in polys(g):
        d.polygon([(x*k,y*k) for x,y in q.exterior.coords],fill=255)
        for i in q.interiors:d.polygon([(x*k,y*k) for x,y in i.coords],fill=0)
    return np.asarray(I).astype(float).reshape(h,k,w,k).mean((1,3))/255
shear=lambda x:.08-.0004*(x-204)
im=np.asarray(Image.open(S+'refs/w/n381.jpg').convert('L').crop((305,808,722,858))).astype(float)
def fit(name,make,q0,box,verbose=1,scale=None):
    u0,u1=box;ph=im[:,u0:u1];s=shear((u0+u1)/2)
    def geo(q):
        g=make(q);return affinity.affine_transform(g,[1,s,0,1,-u0-s*23.5,0])
    def solve(q):
        m=gaussian_filter(raster(geo(q[:-1]),u1-u0,50),abs(q[-1]));A=np.stack([m.ravel(),np.ones(m.size)],1);C,_,_,_=np.linalg.lstsq(A,ph.ravel(),rcond=None);return m,C,(A@C-ph.ravel())
    def res(q):
        try:return np.concatenate([solve(q)[2]/10,.02*(q-q0)])
        except Exception:return np.full(ph.size+len(q0),1e3)
    q0=np.array(list(q0)+[1.0]);r=least_squares(res,q0,diff_step=.01,x_scale=scale if scale else 1.0,max_nfev=60);m,C,e=solve(r.x)
    print(name,'explained',round(1-(e**2).mean()/ph.var(),4),np.round(r.x,2).tolist())
    return r.x,ph,(m*C[0]+C[1])
