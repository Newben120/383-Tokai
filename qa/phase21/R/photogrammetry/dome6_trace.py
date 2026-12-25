"""Outline points for dome6.py: hand-placed guides, snapped to the strongest edge within 6 px.
Run in a folder holding refs/img/NN.jpg (the photographs are not redistributed)."""
import cv2,numpy as np,json
P=dict(a6=('39',[(142,460),(148,440),(154,420),(160,400),(166,385),(172,373),(180,365),(190,358.5),(205,355),(220,352.5),(240,350.5),(260,349),(290,346.5),(320,345),(340,344),(400,343.5),(460,343.5),(520,346),(560,348),(600,351),(640,355),(660,358),(700,370),(740,385),(775,400)]),
a101=('17',[(1290,520.5),(1340,521),(1380,522),(1410,524.5),(1430,525.4),(1448,526.4),(1460,528.6),(1470,531.8),(1472.5,534),(1480.7,546.6),(1487,559),(1493.4,577),(1499,598)]),
a7=('26',[(1114,471),(1149.5,463),(1204,457.5),(1259,452),(1313.7,450.4),(1423,446.5),(1489,445),(1560,444.8),(1627,447.5),(1695,451.5),(1735,455),(1762,458.3),(1779,462.6),(1792,469.4),(1802.5,479),(1812.6,497),(1821,517),(1831,547.5),(1841,583)]),
a205=('44',[(123.7,318.5),(125,290),(129,265.5),(144,243.4),(175,228.4),(236.8,212.4),(325,193),(413.7,184),(484,181.5),(555,186),(626,195),(696.6,208),(767,225.7)]))
out={};ims=[]
for k,(n,p) in P.items():
    im=cv2.imread(f'refs/img/{n}.jpg');g=cv2.GaussianBlur(im,(0,0),1.0).astype(np.float32);p=np.array(p,float)
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];m=40 if k!='a101' else 30;t=np.linspace(0,d[-1],m)
    from scipy.interpolate import PchipInterpolator as PI
    Q=np.c_[PI(d,p[:,0])(t),PI(d,p[:,1])(t)];T=np.c_[PI(d,p[:,0]).derivative()(t),PI(d,p[:,1]).derivative()(t)];T/=np.hypot(*T.T)[:,None]
    N=np.c_[T[:,1],-T[:,0]] # outward: up / left / right of a left-to-right walk
    r=6 if k!='a101' else 4;R=[];s=np.arange(-r,r+.01,.25)
    for q,nv in zip(Q,N):
        pts=q[None]+s[:,None]*nv[None];v=cv2.remap(g,pts[:,0].astype(np.float32)[None],pts[:,1].astype(np.float32)[None],cv2.INTER_LINEAR)[0]
        dv=np.abs(v[4:]-v[:-4]).sum(1);c=s[2:-2];w=dv*np.exp(-(c/(r*.7))**2);R.append(c[w.argmax()])
    R=np.array(R);R2=np.array([np.median(R[max(0,i-1):i+2]) for i in range(len(R))]);R=np.where(np.abs(R-R2)>1.5,R2,R)
    E=Q+R[:,None]*N;out[k]=[[*map(float,e),*map(float,nv)] for e,nv in zip(E,N)]
    x0,y0=(E.min(0)-15).astype(int);x1,y1=(E.max(0)+15).astype(int);c=im[max(0,y0):y1,max(0,x0):x1];z=950/(x1-x0);c=cv2.resize(c,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC)
    for u,v in E:cv2.circle(c,(int((u-max(0,x0)+.5)*z),int((v-max(0,y0)+.5)*z)),2,(0,0,255),-1)
    ims.append(c)
json.dump(out,open('dome6_trace.json','w'));cv2.imwrite('c1/t6.png',np.vstack(ims))
