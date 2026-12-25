"""Lift every feature seen in both photographs to 3-D (car symmetric about z=0)."""
import json,sys,numpy as np
from scipy.optimize import least_squares
J=json.load(open(sys.argv[1]));Cv=json.load(open(__file__.replace('lift.py','curves.json')))
def pj(c,X):
    d=np.asarray(X)-np.array(c['eye']);z=d@c['ahead'];return np.array([480+c['f']*(d@c['right'])/z,360+c['f']*(d@c['down'])/z])
out={}
for k,c in Cv.items():
    if k=='note':continue
    N=np.array(c['nose'],float);S=np.r_[0,np.cumsum(np.hypot(*np.diff(N,axis=0).T))];rows=[]
    at=lambda s:np.array([np.interp(s,S,N[:,0]),np.interp(s,S,N[:,1])])+(np.minimum(s,0)*(N[1]-N[0])/S[1])
    for p in c['end']:
        sg=1 if p[0]<711 else -1;best=None
        for s0 in np.linspace(0,S[-1],7):
            z0=abs(p[0]-711)/137
            def r(v):   # side photo sees z<0; mirror there
                X=np.array([v[0],v[1],v[2]]);e=pj(J['end'],[X[0],X[1],sg*X[2]])-p;n=pj(J['nose'],[X[0],X[1],-X[2]])-at(v[3]*10)
                return np.r_[e,n,.02*min(0,S[-1]-v[3]*10)]
            q=least_squares(r,[10,1.5,z0,s0/10])
            if best is None or q.cost<best.cost:best=q
        rows.append([*best.x[:3].round(3).tolist(),round(float(np.sqrt(2*best.cost)),2),sg])
    out[k]=rows;print(k)
    for a in rows:print('   x %.3f y %.3f z %.3f  res %.2f %s'%(a[0],a[1],a[2],a[3],'L' if a[4]>0 else 'R'))
json.dump(out,open(sys.argv[2],'w'))
