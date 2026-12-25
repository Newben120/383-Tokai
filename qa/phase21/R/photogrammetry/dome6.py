"""Kumoha383 white dome: fit of the cross-section and of the rounding towards the face to
the outlines in dome6_trace.json (photographs A6, A101, A7, A205; cameras cams6.json)."""
import json,numpy as np,sys
from scipy.interpolate import CubicHermiteSpline
from scipy.optimize import least_squares
import os
P=os.path.dirname(os.path.abspath(__file__))+'/'
cams=json.load(open(P+'cams6.json'));tr={k:np.array(v) for k,v in json.load(open(P+'dome6_trace.json')).items()};tr['a205']=tr['a205'][2:];tr['a6']=tr['a6'][1:];tr['a101']=tr['a101'][:-1];tr['a7']=tr['a7'][2:-1]
E=3.045
def pchip(xs,ys):
    from scipy.interpolate import PchipInterpolator as PI
    return PI(np.array(xs),np.array(ys),extrapolate=True)
smooth=lambda a,b,x:(lambda v:v*v*(3-2*v))(np.clip((x-a)/(b-a),0,1))
low=pchip([0,.51,.85,1.04,1.12,1.221,1.282,1.325,1.358,1.376],[3.37,3.357,3.335,3.311,3.288,3.242,3.196,3.149,3.105,E])
WR=9.793;XE=10.401;ME=2.60;NE=1.72;Be=1.355
narrow=lambda x:(1.376-Be)*smooth(8.0,9.30,x)
plan=lambda s,m=ME:WR+(XE-WR)*np.clip(1-np.clip(s/Be,0,1)**m,0,1)**(1/NE)
yb=np.array([E,3.125,3.188,3.216,3.250,3.297,3.345,3.385,3.412,3.428,3.4365,3.44]);b0=np.array([0,.0135,.0245,.031,.048,.103,.206,.309,.44,.70,1.06,1.45])
ys=np.r_[np.linspace(E,3.36,40),np.linspace(3.365,3.4395,30)]
X=np.arange(5.5,10.44,.03);S=np.arange(0,1.381,.02)
zn=np.array([1.355,1.325,1.285,1.235,1.182,1.11,1.0,.72,.36,0]);yn=np.array([E,3.112,3.198,3.294,3.350,3.376,3.390,3.410,3.430,3.440])
def model(p):
    q=dict(zip(names,p))
    y=yn.copy();z=zn.copy();z[1:6]+=[q['z1'],q['z2'],q['z3'],q['z4'],q['z5']];y[5]+=q['y5'];y[6]+=q['y6'];y[7]+=q['y7'];y[8]+=q['yc'];y[9]+=q['yc']
    gate=pchip(z[::-1],y[::-1])
    e=1.376-narrow(X)[:,None];top=(1-smooth(4.2,8.9,X)[:,None])*low(np.minimum(1.376,S[None]*1.376/e))+smooth(4.2,8.9,X)[:,None]*gate(np.minimum(Be,S[None]*Be/e))
    top[S[None].repeat(len(X),0)>e]=E
    zz=np.linspace(0,Be,200);yy=gate(zz);half=np.interp(ys,yy[::-1],zz[::-1])
    bk=b0.copy();bk[1:]*=np.exp(np.interp(yb[1:],[3.125,3.25,3.345,3.44],[q['b1'],q['b2'],q['b3'],q['b4']]));back=pchip(yb,bk)(ys)
    t=S[None]*Be/np.maximum(half[:,None],1e-3);front=plan(np.minimum(t,Be),ME+q['m']*smooth(E,3.3,ys)[:,None])-back[:,None]*(1-q['g']*np.clip(t/Be,0,1)**4*smooth(E,3.3,ys)[:,None]);front[t>Be]=0
    H=np.empty_like(top)
    for j in range(len(S)):
        f=np.minimum.accumulate(front[:,j]);H[:,j]=np.interp(-X,-f,ys,left=E,right=3.44)
    return np.minimum(H,top),gate,(yb,bk)
def pts(H):
    XX,SS=np.meshgrid(X,S,indexing='ij');m=H>E+1e-4
    a=np.c_[-XX[m]+.044,H[m],SS[m]];b=a*[1,1,-1]
    u=np.linspace(0,Be,60);c=np.c_[-plan(u)+.044,np.full(60,E),u]
    return np.vstack([a,b,c,c*[1,1,-1]])
def res(p,full=False):
    H,_,_=model(p);Q=pts(H);out={}
    for k,T in tr.items():
        c=cams[k];d=Q-c['eye'];w=d@c['ahead'];uv=np.c_[c['c'][0]+c['f']*(d@c['right'])/w,c['c'][1]+c['f']*(d@c['down'])/w]
        r=[]
        tol=max(3.,.02*c['f']/w.mean())
        for u,v,nx,ny in T:
            dx=uv-[u,v];l=dx@[-ny,nx];o=dx@[nx,ny];m=np.abs(l)<tol
            i=np.where(m)[0]
            if len(i)<1:r.append((np.nan,0,0,0));continue
            j=i[o[i].argmax()];r.append((o[j]*w[j]/c['f']*100,*Q[j]))
        out[k]=np.array(r)
    if full:return out
    v=np.concatenate([np.nan_to_num(o[:,0],nan=0) for o in out.values()])
    return v
names=['z1','z2','z3','z4','z5','y5','y6','y7','yc','b1','b2','b3','b4','g','m'];p0=np.zeros(len(names))
if __name__=='__main__':
    o=res(p0,True)
    for k in o:print(k,'rms',round(float(np.sqrt(np.nanmean(o[k][:,0]**2))),2),' '.join(f'{a:.1f}({-x:.1f},{z:.1f})' for a,x,y,z in o[k][::2]))
    reg=np.array([60,60,60,90,60,60,60,60,60,1.6,1.4,1.2,1.2,.8,.5])
    f=lambda p:np.r_[np.clip(res(p),-8,8),p*reg]
    s=least_squares(f,p0,diff_step=.004,x_scale=np.array([.02]*9+[.3]*4+[.3,.5]),loss='soft_l1',f_scale=1.5,max_nfev=25)
    print({n:round(float(v),4) for n,v in zip(names,s.x)});o=res(s.x,True)
    for k in o:print(k,'rms',round(float(np.sqrt(np.nanmean(o[k][:,0]**2))),2),' '.join(f'{a:.1f}({-x:.1f},{z:.1f})' for a,x,y,z in o[k][::2]))

    H,gate,(yy,bk)=model(s.x);q=dict(zip(names,s.x));z=zn.copy();y=yn.copy();z[1:6]+=s.x[:5];y[5]+=s.x[5];y[6]+=s.x[6];y[7]+=s.x[7];y[8:]+=s.x[8]
    print('gate',[[round(a,4),round(b,4)] for a,b in zip(z[::-1],y[::-1])]);print('back',[[round(float(a),4),round(float(b),4)] for a,b in zip(yy,bk)])
