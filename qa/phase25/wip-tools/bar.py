import numpy as np
from scipy.optimize import least_squares
M=lambda x,y:np.array([x,y])
# measured poses: elbow, head pivot, tie top (photo 36 right, photo 50 left; left heights less .065)
obs=[(M(8.464,4.404),M(7.519,4.993),M(8.542,4.253)),(M(8.528,4.165),M(7.489,4.561),M(8.600,4.050))]
P0=M(7.62,3.72);T0=M(8.18,3.69)
def pose(q,al):
    bx,by,tx,ty,a,u,c,ph,D=q
    K=M(bx+a*np.cos(al),by+a*np.sin(al));d=M(tx,ty)-K;L=np.hypot(*d);cs=np.clip((c*c+L*L-D*D)/(2*c*L),-1,1)
    lug=np.arctan2(d[1],d[0])+np.arccos(cs)   # branch: lug on the outer side
    be=lug-ph;return K,K+u*M(np.cos(be),np.sin(be)),K+c*M(np.cos(lug),np.sin(lug)),be
def res(v):
    q=v[:9];r=[]
    for (K,H,G),al in zip(obs,v[9:11]):
        k,h,g,_=pose(q,al);r+=list((k-K)*4)+list((h-H)*4)+list((g-G)*2)
    hs=[pose(q,al)[1] for al in np.linspace(v[11],v[12],12)]
    xs=np.array([h[0] for h in hs]);r+=list((xs-xs.mean())*18);r+=[(hs[0][1]-3.739)*60,(hs[-1][1]-5.15)*20]
    k,h,g,be=pose(q,v[11]);r+=[(k[1]-3.735)*6,(v[11]-.0)*1]
    r+=list((q[:2]-P0)*3)+list((q[2:4]-T0)*3)+[(q[6]-.15)*3];return np.array(r)
best=None
for br in (2.6,3.4,-2.6,3.7):
    x0=np.array([7.62,3.72,8.18,3.69,1.04,1.11,.15,br,.6,.69,.46,.0,1.0])
    r=least_squares(res,x0,max_nfev=2000)
    print(br,round(r.cost,4),r.x.round(4))
    if best is None or r.cost<best.cost:best=r
q=best.x[:9]
for al in np.linspace(best.x[11],best.x[12],9):
    k,h,g,be=pose(q,al);print(round(al,3),k.round(3),h.round(3),g.round(3),round(np.degrees(be),1))
