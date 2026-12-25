"""Recover the camera of each licensed photograph from car-local points.
Principal point is held at the frame centre (Commons previews, crop unknown).
Usage: python solve.py points3d.json cameras.json [photo ...]
"""
import sys,json,numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
d=json.load(open(sys.argv[1]));out={}
W,H=960,720
def proj(v,X):
    r=R.from_rotvec(v[:3]).as_matrix();c=(X-v[3:6])@r.T   # camera: x right, y down, z ahead
    f=np.exp(v[6]);return np.c_[W/2+f*c[:,0]/c[:,2],H/2+f*c[:,1]/c[:,2]],c[:,2]
def proj_roll(v):
    r=R.from_rotvec(v[:3]).as_matrix();return np.degrees(np.arcsin(r[0][1]))
def look(eye,tgt):
    z=np.subtract(tgt,eye);z=z/np.linalg.norm(z);x=np.cross(z,[0,1,0]);x/=np.linalg.norm(x);y=np.cross(z,x);return np.array([x,y,z])
for k,p in d.items():
    if sys.argv[3:] and k not in sys.argv[3:]:continue
    X=np.array([q['xyz'] for q in p['points']]);x=np.array([q['px'] for q in p['points']]);w=np.array([q.get('w',[1,1]) for q in p['points']],float)
    prior=p.get('prior',{})  # {"eyeY":[value,sigma]} when an independent horizon reading exists
    s=1 if p['no']==1 else -1;best=None
    for dist in (6,10,16,28,50):
        for yaw in ((8,20,35) if k=='end' else (90,) if k=='nose' else (45,60,75)):
            a=np.radians(yaw);side=p['side'];eye=np.array([s*(10+dist*np.cos(a))*(1 if k!='tail' else .9),2.0,side*dist*np.sin(a)])
            m=look(eye,X.mean(0));v0=np.r_[R.from_matrix(m).as_rotvec(),eye,np.log(150*dist)]
            fun=lambda v:np.r_[((proj(v,X)[0]-x)*w).ravel(),(v[4]-prior['eyeY'][0])/prior['eyeY'][1] if 'eyeY' in prior else 0,proj_roll(v)/p.get('rollSigma',1.)]
            try:r=least_squares(fun,v0,loss='soft_l1',f_scale=2,max_nfev=800)
            except Exception:continue
            if (proj(r.x,X)[1]>0).mean()>.99 and (best is None or r.cost<best.cost):best=r
    v=best.x;e=(proj(v,X)[0]-x)*(w>0)
    print(k,'roll',round(float(proj_roll(v)),2),'eye',v[3:6].round(2),'f(px)',round(np.exp(v[6]),1),'vfov',round(2*np.degrees(np.arctan(H/2/np.exp(v[6]))),2),'rms px',round(float(np.sqrt((e**2).sum(1).mean())),2))
    for q,ee in zip(p['points'],e):print('   %-22s %6.1f %6.1f'%(q['n'],*ee))
    rot=R.from_rotvec(v[:3]).as_matrix()
    out[k]=dict(no=p['no'],eye=v[3:6].tolist(),right=rot[0].tolist(),down=rot[1].tolist(),ahead=rot[2].tolist(),f=float(np.exp(v[6])),vfov=float(2*np.degrees(np.arctan(H/2/np.exp(v[6])))))
json.dump(out,open(sys.argv[2],'w'),indent=1)
