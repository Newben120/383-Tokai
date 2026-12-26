import numpy as np
from scipy.optimize import least_squares
from scipy.optimize import brentq
M=lambda x,y:np.array([x,y])
# K, H, G of photo 36 (right) and photo 50 (left, heights less .065)
obs=[(M(8.431,4.403),M(7.519,4.993),M(8.563,4.257)),(M(8.505,4.171),M(7.489,4.561),M(8.639,4.044))]
def fwd(v,al):
    bx,by,a,u,tx,ty,c,ph,D=v;K=M(bx+a*np.cos(al),by+a*np.sin(al));d=M(tx,ty)-K;L=np.hypot(*d)
    cs=(c*c+L*L-D*D)/(2*c*L);pen=max(0,abs(cs)-.98);g=np.arctan2(d[1],d[0])+np.arccos(np.clip(cs,-.98,.98));be=g-ph
    return K,K+u*M(np.cos(be),np.sin(be)),K+c*M(np.cos(g),np.sin(g)),be,pen
A=np.linspace(0,1,16)
def res(w,full=False):
    v=w[:9];r=[]
    for (K,H,G),al in zip(obs,w[9:11]):
        k,h,g,_,p=fwd(v,al);r+=list((k-K)*6)+list((h-H)*6)+list((g-G)*4)+[p*50]
    hs=[fwd(v,w[11]+(w[12]-w[11])*t) for t in A];x=np.array([h[1][0] for h in hs]);y=np.array([h[1][1] for h in hs])
    r+=list((x-x.mean())*W)+[h[4]*50 for h in hs]+[(y[0]-3.739)*60,(y[-1]-5.1)*30]+list(np.minimum(np.diff(y)-.03,0)*50)
    r+=[(v[0]-7.62)*4,(v[1]-3.70)*10,(v[4]-8.10)*3,(v[5]-3.71)*3,(v[6]-.19)*8,(v[7]-2.81)*1.5,(hs[0][0][1]-3.79)*4];return np.array(r)
for W in (3,8):
  best=None
  for tx in (8.0,8.15,8.3):
    for D in (.5,.6,.7):
      for a0 in (.0,.1):
        w0=[7.62,3.70,1.03,1.11,tx,3.70,.19,2.81,D,.70,.47,a0,.85]
        try:r=least_squares(res,w0,max_nfev=3000)
        except Exception:continue
        if best is None or r.cost<best.cost:best=r
  v=best.x[:9];print('W',W,'cost',round(best.cost,3),dict(zip('bx by a u tx ty c ph D'.split(),v.round(4).tolist())))
  for t in np.linspace(0,1,8):
    al=best.x[11]+(best.x[12]-best.x[11])*t;k,h,g,be,p=fwd(v,al);print(round(np.degrees(al),1),'K',k.round(3),'H',h.round(3),'G',g.round(3),'beta',round(np.degrees(be),1),'pen',round(p,3))
  print('at obs',[[q.round(3).tolist() for q in fwd(v,al)[:3]] for al in best.x[9:11]])
