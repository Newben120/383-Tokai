# like fit.py, but the heights of the horizontal lines (points with the same y) may move, held by a weak prior
import json,sys,numpy as np
from scipy.optimize import least_squares
sys.argv=[sys.argv[0]]+sys.argv[1:];d=json.load(open(sys.argv[1]));sig=float(sys.argv[2]) if len(sys.argv)>2 else .05
W,H=d['size'];P=np.array(d['pts'],float);ys=sorted(set(P[:,3]));xs=sorted(set(P[:,2]));iy=[ys.index(v) for v in P[:,3]];ix=[xs.index(v) for v in P[:,2]]
p0=json.load(open(sys.argv[1].replace('.json','.cam.json')))['p'];s=d.get('side',1)
def proj(p,X):
    ex,ey,ez,yaw,pit,rol,f=p
    fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw)
    r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol);q=X-np.array([ex,ey,ez]);z=q@fw;return np.c_[W/2+f*(q@r)/z,H/2-f*(q@u)/z]
n=len(ys);m=len(xs)
def split(v):
    X=P[:,2:5].copy();X[:,1]+=v[7:7+n][iy];X[:,0]+=v[7+n:][ix];return v[:7],X
def res(v):
    p,X=split(v);return np.r_[(proj(p,X)-P[:,:2]).ravel(),v[7:7+n]/sig,v[7+n:]/.04]
r=least_squares(res,np.r_[p0,np.zeros(n+m)],x_scale=np.r_[10,2,10,.3,.1,.02,3000,np.full(n+m,.05)],max_nfev=5000)
p,X=split(r.x);e=proj(p,X)-P[:,:2];print('eye',p[:3].round(2),'f',p[6].round(0),'rms px',np.sqrt((e**2).mean()).round(2))
print('heights',{y:round(float(y+q),3) for y,q in zip(ys,r.x[7:7+n])});print('x',{x:round(float(x+q),3) for x,q in zip(xs,r.x[7+n:])})
