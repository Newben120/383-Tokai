import numpy as np
from scipy.optimize import least_squares
M=lambda x,y:np.array([x,y])
obs=[(M(8.464,4.404),M(7.519,4.993),M(8.57,4.24)),(M(8.528,4.165),M(7.489,4.561),M(8.61,4.06))]
def ik(bx,by,a,u,hx,hy):
    d=M(hx-bx,hy-by);L=np.hypot(*d);al=np.arctan2(d[1],d[0])-np.arccos(np.clip((L*L+a*a-u*u)/(2*L*a),-1,1))
    K=M(bx+a*np.cos(al),by+a*np.sin(al));return al,np.arctan2(hy-K[1],hx-K[0])%(2*np.pi),K
ys=np.linspace(3.739,5.1,15)
def G(v,hy):
    bx,by,a,u,hx,tx,ty,c,ph,D=v;al,be,K=ik(bx,by,a,u,hx,hy);return K,K+c*M(np.cos(be+ph),np.sin(be+ph)),al,be
def res(v,w=25):
    bx,by,a,u,hx,tx,ty,c,ph,D=v;r=[]
    for (K,H,g),dy in zip(obs,(0,0)):
        k,q,*_=G(v,H[1]);r+=list((k-K)*3)+[(hx-H[0])*3]+list((q-g)*2)
    r+=[(np.hypot(*(G(v,y)[1]-[tx,ty]))-D)*w for y in ys]
    r+=[(bx-7.62)*3,(by-3.70)*14,(tx-8.13)*2.5,(ty-3.73)*2.5,(c-.16)*2];return np.array(r)
if __name__=='__main__':
    for ph in (2.2,2.6,3.0):
        r=least_squares(res,[7.62,3.72,1.05,1.12,7.5,8.0,3.65,.16,ph,.7],max_nfev=5000);v=r.x;print(round(r.cost,4),dict(zip('bx by a u hx tx ty c ph D'.split(),v.round(4))))
    for y in ys[::2]:
        k,g,al,be=G(v,y);print(round(y,3),k.round(3),g.round(3),'len err mm',round((np.hypot(*(g-v[5:7]))-v[9])*1000,1),round(np.degrees(al),1),round(np.degrees(be),1))
    print('at obs',[ (G(v,o[1][1])[0].round(3).tolist(),G(v,o[1][1])[1].round(3).tolist()) for o in obs])
