from design import *
from scipy.optimize import least_squares
im=np.asarray(Image.open(S+'refs/t/42.jpg').convert('L')).astype(float);print(im.shape)
u0,v0,u1,v1=1378,778,1436,808;ph=im[v0:v1,u0:u1]
def four(sx,by,ax,st=1.04):
    tv,th=face.TV*st,face.TH*st;T,F=face.TOP,face.FOOT
    g=soft([pen(np.array([[sx,T],[sx,F]]),tv*.97,tv*.97),pen(np.array([[-19.8,by],[19.8,by]]),th*1.04,th*1.04),pen(np.array([[sx-3.4,T],[ax,by]]),tv*.86,th*1.12)],.9)
    return face.norm(g.intersection(Polygon([(-20,T),(20,T),(20,F),(-20,F)])),0)
def word(p4,x4):
    o=[]
    for ch,x in place('クハ383-4'):
        if ch=='4':g=affinity.scale(affinity.translate(four(*p4),0,-.5),.083,.097,origin=(0,0));x=x4
        else:g=shape_of(ch,*SCALE[ch],ST)
        o.append(affinity.translate(g,x,0))
    return unary_union(o)
def solve(t):
    ox,oy,a,b,c,d,h,bl,sx,by,ax,x4=t
    g=shapely.transform(word((sx*10,by*10,ax*10),x4*.284),lambda p:np.array([((ox*10+a*110*x+b*20*y)/(1+h*.2*x),(oy*10+c*20*x-d*120*y)/(1+h*.2*x)) for x,y in p]));m=gaussian_filter(raster(g,u1-u0,v1-v0,6),bl*.6)
    k=raster(g.convex_hull.buffer(1.3),u1-u0,v1-v0,3)>.5
    gy,gx=np.mgrid[:v1-v0,:u1-u0];A=np.c_[m[k],np.ones(k.sum()),gx[k],gy[k]];C=np.linalg.lstsq(A,ph[k],rcond=None)[0];e=A@C-ph[k];return m,k,C,e
import shapely
def res(t):
    m,k,C,e=solve(t);r=np.zeros(1500);r[:len(e)]=e/ph[k].std();return np.r_[r,(t[7]-1)/.4,(t[8]-.76)/.2,(t[9]-3.3)/.25,(t[10]+1.6)/.25,(t[11]-1)/.03,t[6]*.5,max(0,C[0])*.1]
best=None
for ox in (2.72,2.8):
  for b in (1.3,1.7):
    if 1:
        r=least_squares(res,[ox,1.44,.51,b,-.29,.95,.01,1,.76,3.3,-1.6,1],diff_step=.02,x_scale=[.1,.1,.05,.1,.1,.1,.2,.2,.1,.2,.1,.02],max_nfev=25);m,k,C,e=solve(r.x);ex=1-(e**2).mean()/ph[k].var()
        if C[0]<0 and (best is None or ex>best[0]):best=(ex,r.x);print(round(ex,3),np.round(r.x,3).tolist(),flush=True)
m,k,C,e=solve(best[1]);gy,gx=np.mgrid[:v1-v0,:u1-u0];f=C[0]*m+C[1]+C[2]*gx+C[3]*gy
t=np.concatenate([ph,f],0);t=(t-t.min())/(t.max()-t.min())*255;Image.fromarray(t.astype('uint8')).resize((t.shape[1]*24,t.shape[0]*24),3).save(S+'shots/x.png')
