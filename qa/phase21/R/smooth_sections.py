"""Smooths the section tables of site/a/kuro-section.js between 2.5 and 3.3 m without moving the skin more than
a few millimetres: least squares on the third difference of the surface along the height.
  python qa/phase21/R/smooth_sections.py LAMBDA OUT.json    (numpy, scipy; LAMBDA .05 was used)
Applied once to the tables as they stood in commit 366e478."""
import re,numpy as np,sys,json
from scipy.optimize import least_squares
src=open('site/a/kuro-section.js').read()
def tab(n):
    s=re.search(r'const %s=spline\((\[\[.*?\]\])\);'%n,src).group(1);return [list(map(float,re.findall(r'-?[\d.]+',q))) for q in re.findall(r'\[([^\[\]]+)\]',s.replace('SOLE','.842').replace('EAVES','3.045').replace('TOP','3.444'))]
EAVES,TOP=3.045,3.444;RISE=TOP-EAVES
eta=lambda y:np.where(y<=EAVES,y,EAVES+(1-np.sqrt(np.clip((TOP-y)/RISE,0,1)))*2*RISE)
def spl(x,y,fix={}):
    d=np.diff(y)/np.diff(x);m=np.zeros(len(x));m[0],m[-1]=d[0],d[-1];a,b=d[:-1],d[1:];ok=a*b>0;m[1:-1][ok]=2*a[ok]*b[ok]/(a[ok]+b[ok])
    for i,v in fix.items():m[i]=v
    def f(q):
        i=np.clip(np.searchsorted(x,q,side='left')-1,0,len(x)-2);u,v,a_,b_=x[i],y[i],x[i+1],y[i+1];l=a_-u;t=np.clip((q-u)/l,0,1)
        return v+(b_-v)*t*t*(3-2*t)+l*t*(1-t)*((1-t)*m[i]-t*m[i+1])
    return f
T={n:tab(n) for n in('Xs','Ms','Ns','Rs','Ws','SHAPE')}
def mk(n,vals=None):
    t=T[n];x=np.array([p[0] for p in t]);y=np.array([p[1] for p in t]) if vals is None else vals
    return spl(x,y,{i:p[2] for i,p in enumerate(t) if len(p)>2})
for n in('Xs','Ms','Ns','Rs'):
    f=mk(n);have=[p[0] for p in T[n]];T[n]=sorted(T[n]+[[round(q,3),float(f(np.array([q]))[0])] for q in np.arange(2.64,3.21,.08) if min(abs(q-h) for h in have)>.02],key=lambda p:p[0])
wall,Ws=mk('SHAPE'),mk('Ws')
Y=np.arange(2.30,3.341,.02);E=eta(Y);W=np.where(Y>EAVES,Ws(E),wall(np.minimum(Y,EAVES)))
phi=np.radians(np.array([0,8,16,24,32,40,47,53,58,62,65,68,71,74,77,80]));CX=8.0
def rho(tabs):
    X,M,N,R=[f(E)[:,None] for f in tabs];lo=np.zeros((len(Y),len(phi)));hi=np.full_like(lo,4.)
    c,s=np.cos(phi)[None],np.sin(phi)[None];w=W[:,None]
    for _ in range(34):
        r=(lo+hi)/2;x=CX+r*c;z=r*s;q=np.where(x>R,np.power(np.clip((x-R)/(X-R),0,9),N)+np.power(z/w,M)-1,np.power(z/w,M)-1);inside=q<0;lo=np.where(inside,r,lo);hi=np.where(inside,hi,r)
    return (lo+hi)/2
names=('Xs','Ms','Ns','Rs');keys={n:[i for i,p in enumerate(T[n]) if 2.5<p[0]<3.30] for n in names}
p0=np.concatenate([[T[n][i][1] for i in keys[n]] for n in names]);sc=np.concatenate([[{'Xs':.004,'Ms':.15,'Ns':.05,'Rs':.03}[n]]*len(keys[n]) for n in names])
def tabs(p):
    out=[];k=0
    for n in names:
        v=np.array([q[1] for q in T[n]]);v[keys[n]]=p[k:k+len(keys[n])];k+=len(keys[n]);out.append(mk(n,v))
    return out
def unpack(p):
    out={};k=0
    for n in names:out[n]=p[k:k+len(keys[n])];k+=len(keys[n])
    return out
WT=(Y[2:-1,None]<3.21)*np.where(phi>np.radians(69),.4,1.)[None];B=rho(tabs(p0));D3=lambda r:np.diff(r,3,axis=0)/.02**3
lam=float(sys.argv[1])
def res(q):
    r=rho(tabs(p0+q*sc));return np.concatenate([((r-B)/.004).ravel(),(lam*D3(r)*WT).ravel(),.05*q])
s=least_squares(res,np.zeros(len(p0)),max_nfev=14,diff_step=1e-3);r=rho(tabs(p0+s.x*sc))
c=lambda r:np.diff(r,2,axis=0)/.02**2
print('lam',lam,'shift mm rms %.2f max %.2f'%(1e3*np.sqrt(np.mean((r-B)**2)),1e3*np.abs(r-B).max()),'3rd rms before %.1f after %.1f'%(np.sqrt(np.mean(D3(B)**2)),np.sqrt(np.mean(D3(r)**2))),'curv max change/step before %.2f after %.2f'%(np.abs(np.diff(c(B),axis=0)).max(),np.abs(np.diff(c(r),axis=0)).max()))
i=np.unravel_index(np.abs(r-B).argmax(),r.shape);print('max at y',Y[i[0]],'phi',np.degrees(phi[i[1]]))
json.dump({n:[[T[n][i][0],round(float(v),d)] for i,v in zip(keys[n],unpack(p0+s.x*sc)[n])] for n,d in zip(names,(4,3,3,4))},open(sys.argv[2],'w'))
