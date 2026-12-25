"""Nagoya-end camera (A101, coupled, 2008) from features of the side plane.
The crew door is taken to be the same part as on the Kuro (its proportions agree
within 1 %); its position along the car is solved together with the camera.
python tail_solve.py shape.json cams.json out.json"""
import sys,json,numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
S=np.array(json.load(open(sys.argv[1])));B=lambda y:np.interp(y,S[:,0],S[:,1])
# n, du (toward the cab, from door centre; None = height only), y, px, py (None = not read)
P=[('leaf rear',-.220,2.35,707.4,None),('bar rear',-.2685,2.35,703.8,None),('pocket rear',-.331,2.35,700.2,None),
('leaf front',.220,2.35,738.7,None),('bar front',.2685,2.35,742.6,None),('pocket front',.331,2.35,746.1,None),
('seal top',0,2.873,723,319.8),('step',0,1.123,728.9,474.1),
('pocket top r',-.306,2.541,702.0,350.2),('pocket top f',.306,2.541,744.5,348.9),
('pocket low r',-.306,1.337,704.6,455.0),('pocket low f',.306,1.337,746.6,456.9),
('glass top',0,2.790,None,327.8),('glass low',0,2.053,None,392.4),('glass rear',-.169,2.42,711.7,None),('glass front',.169,2.42,735.3,None),
('black foot',-.40,1.724,None,421.9),('orange top',-.40,1.701,None,423.9),('orange low',-.40,1.571,None,434.4),('thin low',-.40,1.522,None,438.6),
('cap',-.40,2.905,None,320.0),('cap f',.75,2.905,None,317.4)]
# Window pillars (2.00 m apart on every record of this class) and the paint edge along the car: absolute x.
G=[('pillar %+.2f'%x,x,2.30,u,None) for x,u in [(7.25,92.1),(5.25,134.3),(3.25,180.3),(1.25,237.5),(-.75,298.8),(-2.75,372.5),(-4.75,460.6)]]
G+=[('band',None,1.701,u,v) for u,v in [(100,400.9),(200,405.0),(540,417.8),(600,419.6)]]
def X(D):return np.array([[-(D+(p[1])),p[2],-B(p[2])] for p in P])
def proj(v,X):
    r=R.from_rotvec(v[:3]).as_matrix();c=(X-v[3:6])@r.T;f=np.exp(v[6]);return np.c_[480+f*c[:,0]/c[:,2],360+f*c[:,1]/c[:,2]]
def look(e,t):
    z=np.subtract(t,e);z=z/np.linalg.norm(z);x=np.cross(z,[0,1,0]);x/=np.linalg.norm(x);return np.array([x,np.cross(z,x),z])
T=json.load(open(sys.argv[2]));px=np.array([[p[3] or np.nan,p[4] or np.nan] for p in P])
FAR=[] # passenger-door posts etc. can be added once their x is independently known
def fun(v):
    e=(proj(v,X(v[7]))-px);roll=np.degrees(np.arcsin(R.from_rotvec(v[:3]).as_matrix()[0][1]))
    return np.r_[np.nan_to_num(e).ravel(),along(v),roll/2]
def along(v):
    out=[]
    for n,x,y,u,w in G:
        if x is not None:out.append(proj(v,np.array([[x,y,-B(y)]]))[0,0]-u)
        else:
            xs=np.linspace(9.5,-8.5,25);q=proj(v,np.c_[xs,0*xs+y,0*xs-B(y)]);o=np.argsort(q[:,0]);out.append(np.interp(u,q[o,0],q[o,1])-w)
    return np.array(out)
best=None;t=T['tail']
r0=np.array([t['right'],t['down'],t['ahead']])
for e in (t['eye'],[-20,2.8,-14],[-17,2.8,-9]):
    m=look(e,[-6,2.0,-1.3]) if e is not t['eye'] else r0
    r=least_squares(fun,np.r_[R.from_matrix(m).as_rotvec(),e,np.log(t['f']),9.3],loss='soft_l1',f_scale=1,max_nfev=150,x_scale=[.01,.01,.01,1,.3,1,.05,.1])
    d=((X(9.3)-r.x[3:6])@R.from_rotvec(r.x[:3]).as_matrix()[2]).min();print('  start',np.round(e,1),'->',r.x[3:].round(2),'cost',round(r.cost,1),'depth',round(d,1))
    if d>0 and r.x[5]<0 and (best is None or r.cost<best.cost):best=r
v=best.x;e=proj(v,X(v[7]))-px
print('door x',round(v[7],3),'eye',v[3:6].round(2),'f',round(np.exp(v[6]),1),'rms',round(float(np.sqrt(np.nanmean(e**2))),2))
J=best.jac;C=np.linalg.pinv(J.T@J)*max(best.cost*2/(np.isfinite(e).sum()+3),.1);print('sigma eye',np.sqrt(np.diag(C))[3:8].round(2))
for p,q in zip(P,e):print('  %-13s %6.2f %6.2f'%(p[0],*q))
for g,q in zip(G,along(v)):print('  %-13s %6.2f'%(g[0],q))
r=R.from_rotvec(v[:3]).as_matrix()
T['tail']=dict(no=6,eye=v[3:6].tolist(),right=r[0].tolist(),down=r[1].tolist(),ahead=r[2].tolist(),f=float(np.exp(v[6])),vfov=float(2*np.degrees(np.arctan(360/np.exp(v[6])))))
json.dump(T,open(sys.argv[3],'w'))
