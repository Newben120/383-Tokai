# fitk.py NAME SIDE WxH "u,v,x,y[,z];..." [k0] -> camera with radial distortion; v empty = only u counts. refs/NAME.k.json
import json,sys,numpy as np
from scipy.optimize import least_squares
R='/tmp/claude-0/s/801663201691/scratchpad/refs/'
ys=[.882,1.03,1.06,1.12,1.2,1.3,1.4,1.5,1.6,1.7,2.0,2.4,2.6,2.8,2.92,3.0,3.045,3.112];zs=[1.284,1.284,1.291,1.309,1.334,1.365,1.391,1.409,1.419,1.4235,1.426,1.4205,1.4115,1.398,1.385,1.367,1.354,1.331]
n,s,size,pts=sys.argv[1],int(sys.argv[2]),[int(v) for v in sys.argv[3].split('x')],sys.argv[4];W,H=size;P=[];w=[]
for q in pts.split(';'):
    v=q.split(',');y=float(v[3]);z=float(v[4]) if len(v)>4 else float(np.interp(y,ys,zs));P.append([float(v[0] or 0),float(v[1] or 0),float(v[2]),y,s*z]);w.append([v[0]!='',v[1]!=''])
P=np.array(P);w=np.array(w,float)
def proj(p,X):
    ex,ey,ez,yaw,pit,rol,f,k=p;fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-s*np.cos(yaw)*np.cos(pit)]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
    q=X-np.array([ex,ey,ez]);z=q@fw;a=f*(q@r)/z;b=-f*(q@u)/z;d=1+k*(a*a+b*b)/(W/2)**2;return np.c_[W/2+a*d,H/2+b*d]
res=lambda p:((proj(p,P[:,2:5])-P[:,:2])*w).ravel()
g=[]
for ex in (23,16,8,0,-8,-16):
    for ez in (9,13):
        for f in (2100,3600):g.append([ex,2.0,s*ez,float(np.arctan2(-ex*.75,ez)),0,0,f,0])
best=None
for q in g:
    try:r=least_squares(res,q,loss='soft_l1',f_scale=1.5,x_scale=[10,2,10,.3,.1,.02,3000,.02],max_nfev=300)
    except Exception:continue
    if best is None or r.cost<best.cost:best=r
p=best.x;e=res(p).reshape(-1,2);print('eye',p[:3].round(3),'deg',np.degrees(p[3:6]).round(3),'f',p[6].round(1),'k',p[7].round(4),'rms',np.sqrt((e**2).sum()/w.sum()).round(2))
print(' '.join(f'({a[2]:g},{a[3]:g}:{b[0]:.1f},{b[1]:.1f})' for a,b in zip(P,e)))
json.dump({'p':p.tolist(),'size':size,'side':s},open(R+n+'.k.json','w'))
