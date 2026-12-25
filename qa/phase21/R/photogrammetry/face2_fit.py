import sys,time;pass
from bun4 import OBS,F,Ro,np,json
import bun4
from face1_edges import *
from scipy.optimize import least_squares
T0=time.time();SHAPE_K=np.array([[.842,1.269,.303],[.9,1.286,0],[1.028,1.326,0],[1.12,1.355,0],[1.24,1.389,0],[1.392,1.414,0],[1.551,1.424,0],[1.73,1.426,0],[2.04,1.426,0],[2.428,1.423,0],[2.68,1.413,0],[2.941,1.392,0],[3.045,1.376,-.203]])
class spl: # same rule as form.js spline()
    def __init__(s,x,y,m0=None,m1=None):
        x=np.asarray(x,float);y=np.asarray(y,float);d=np.diff(y)/np.diff(x);m=np.empty(len(x));m[0]=d[0] if m0 is None else m0;m[-1]=d[-1] if m1 is None else m1
        p=d[1:]*d[:-1];m[1:-1]=np.where(p>0,2*p/np.where(p>0,d[1:]+d[:-1],1),0);s.x,s.y,s.m=x,y,m
    def __call__(s,q):
        q=np.asarray(q,float);i=np.clip(np.searchsorted(s.x,q,side='left')-1,0,len(s.x)-2);u=s.x[i];l=s.x[i+1]-u;t=np.clip((q-u)/l,0,1)
        return s.y[i]+(s.y[i+1]-s.y[i])*t*t*(3-2*t)+l*t*(1-t)*((1-t)*s.m[i]-t*s.m[i+1])
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
SH=spl(SHAPE_K[:,0],SHAPE_K[:,1],.303,-.203);EAV,SOLE,CAP0,J,TOP=3.045,.842,7.30,9.16,3.444;RISE=TOP-EAV
inset=lambda x,y:np.where(x<=CAP0,0,.056*sm(CAP0,9.0,x)*np.clip((y-2.76)/(EAV-2.76),0,1)**2.6)
capE=lambda x:1.376-inset(x,EAV)
B=lambda y:np.where(y>=SOLE,SH(y)-inset(J,y),1.269+(y-SOLE)*.303)
hR=spl([0,.52,.92,1.073,1.18,1.246,1.305,1.343,1.376],[3.444,3.434,3.409,3.385,3.355,3.32,3.25,3.157,EAV],0,-4.926)
DX=np.array([0,.45,.72,.98,1.09,1.16,1.213,1.252,1.290,1.320]);DY=np.array([3.444,3.429,3.402,3.364,3.340,3.304,3.243,3.174,3.095,EAV])
KE=2*RISE
def eta(y):y=np.asarray(y,float);return np.where(y<=EAV,y,EAV+(1-np.sqrt(np.clip((TOP-y)/RISE,0,1)))*KE)
HI=np.array([3.12,3.22,3.36,3.55,3.70,3.843])
YX=np.r_[.60,.70,.82,.96,1.09,1.20,1.32,1.48,1.70,1.95,2.25,2.52,2.70,2.82,2.92,EAV,HI];X0=np.array([10.55,10.67,10.82,10.94,11.0,10.98,10.93,10.85,10.68,10.45,10.14,9.90,9.77,9.67,9.58,9.45,9.36,9.22,9.02,8.72,8.45,8.15])
YM=np.r_[.70,1.0,1.3,1.6,2.0,2.4,2.7,2.88,EAV,3.22,3.5,3.843];M0_=np.array([4.8,4.7,5,6,6,5,3.2,2.6,2.4,2.3,2.2,2.2]);N0_=np.array([2.06,2.5,2.6,2.,2.2,2.3,2.,2,2,2,2,2])
YR0=np.r_[2.35,2.6,2.75,2.9,EAV,3.22,3.5,3.843];R0_=np.array([9.16,9.2,9.16,9.0,8.7,8.3,7.9,7.6])
YW=np.r_[EAV,HI];W0_=np.array([1.376,1.357,1.32,1.22,.92,.52,0.])
XL=np.array([9.16,9.32,9.50,9.70,9.95,10.2,10.42,10.62,10.80,11.0])
L0=dict(top=[1.701,1.690,1.625,1.545,1.45,1.375,1.32,1.28,1.262,1.258],low=[1.571,1.571,1.565,1.525,1.425,1.34,1.28,1.235,1.218,1.215],black=[1.724,1.712,1.65,1.57,1.475,1.4,1.342,1.30,1.283,1.279],hull=[.842,.831,.812,.79,.76,.73,.705,.688,.683,.683])
YP=np.array([1.35,1.74,2.14,2.50,2.84]);P0_=np.array([1.112,1.128,1.139,1.126,1.095])
LN=['top','low','black','hull'];K=bun4.K;NCAM=7
sizes=[('cam',NCAM*len(K)),('pts',3*len(bun4.base)),('X',len(YX)),('M',len(YM)),('N',len(YM)),('R',len(YR0)-1),('W',len(YW)-2),('cap',2),('P',len(YP))]+[(n,len(XL)-1) for n in LN]
IX={};i=0
for n,s in sizes:IX[n]=slice(i,i+s);i+=s
NP=i
class Mod:
    def __init__(m,v):
        m.v=v;m.X=spl(YX,v[IX['X']]);m.M=spl(YM,v[IX['M']]);m.N=spl(YM,v[IX['N']]);m.R=spl(YR0,np.r_[J,v[IX['R']]],0)
        m.W=spl(YW,np.r_[1.376,v[IX['W']],0.],-.203);m.L={n:spl(XL,np.r_[L0[n][0],v[IX[n]]],0,0) for n in LN};m.P=spl(YP,v[IX['P']])
    def half(m,y):return np.where(y>EAV,m.W(eta(y)),np.where(y>=SOLE,SH(np.minimum(y,EAV)),1.269+(y-SOLE)*.303))
    def at(m,th,y):  # |th|<=pi/2 round the nose; beyond that straight back along the side
        e=eta(y);c=np.cos(np.clip(th,-1.5707,1.5707)).clip(1e-4);s=np.abs(np.sin(np.clip(th,-1.5707,1.5707)));x0=m.R(e);X=m.X(e);b=np.clip(np.abs(th)-1.5708,0,None)
        return np.stack([x0+(X-x0)*c**(2/m.N(e).clip(.8))*(b==0)-b,y+0*th,-np.sign(th)*m.half(y)*s**(2/m.M(e).clip(.8))],-1)
    def planX(m,s,y):e=eta(y);x0=m.R(e);return x0+(m.X(e)-x0)*np.clip(1-np.clip(s/m.half(y),0,1)**m.M(e),0,1)**(1/m.N(e))
    def line(m,n,th):
        y=np.full_like(th,1.4 if n!='hull' else .75)
        for _ in range(7):y=m.L[n](m.at(th,y)[...,0])
        return m.at(th,y)
def cam(v,k):p=v[IX['cam']][NCAM*K.index(k):][:NCAM];return p
def pj(v,k,X):
    p=cam(v,k);M=Ro.from_rotvec(p[3:6]).as_matrix()@R0[k];Y=(X-p[:3])@M.T;return U[k]['c']+np.exp(p[6])*Y[...,:2]/Y[...,2:]
R0={k:np.array([U[k]['right'],U[k]['down'],U[k]['ahead']]) for k in K}
TH=np.linspace(-1,1,61);TH=np.sign(TH)*np.abs(TH)**.8*1.5706;TH=np.r_[-3.4,-2.8,-2.3,-1.9,-1.7,TH,1.7,1.9,2.3,2.8,3.4];YR=np.r_[.64,.70,.76,.84,.92,1.0,1.08,1.16,1.24,1.32,1.42,1.55,1.7,1.85,2.0,2.15,2.3,2.45,2.6,2.7,2.8,2.88,2.95,3.0];TR=TOP-RISE*np.r_[.97,.92,.85,.76,.67,.58,.49,.4,.31,.22,.13,.05,.01]**2
gT,gY=np.meshgrid(TH,YR);dT,dY=np.meshgrid(TH,TR)
def poly(o,q): # distance (signed vector) from points o to polyline q
    a=q[:-1][None];d=np.diff(q,axis=0)[None];w=o[:,None]-a;t=np.clip((w*d).sum(-1)/((d*d).sum(-1)+1e-9),0,1);r=w-t[...,None]*d;n=(r*r).sum(-1);j=n.argmin(1);ii=np.arange(len(o));e=r[ii,j];dd=d[0,j];
    return (e[:,0]*dd[:,1]-e[:,1]*dd[:,0])/np.hypot(*dd.T).clip(1e-6)*1.0 if False else np.sqrt(n[ii,j]+1e-9)*np.sign(e[:,0]*dd[:,1]-e[:,1]*dd[:,0]+1e-12)
def contour(m,k,G,o):
    """signed outward distance of the read outline points from the nearest apparent contour"""
    p=cam(m.v,k);eye=p[:3];a=np.gradient(G,axis=1);b=np.gradient(G,axis=0);n=np.cross(a,b);n/=np.linalg.norm(n,axis=-1,keepdims=True).clip(1e-9)
    mid=G-[9.,2.,0];n*=np.sign((n*mid).sum(-1,keepdims=True));d=G-eye;d/=np.linalg.norm(d,axis=-1,keepdims=True);g=(n*d).sum(-1);P=[];N=[]
    for sl0,sl1 in ((np.s_[:,:-1],np.s_[:,1:]),(np.s_[:-1],np.s_[1:])):
        g0,g1=g[sl0],g[sl1];w=(g0*g1<0)&(np.abs(g0-g1)<.7);t=(g0/(g0-g1+1e-12))[w][:,None];P.append(G[sl0][w]*(1-t)+G[sl1][w]*t);N.append(n[sl0][w]*(1-t)+n[sl1][w]*t)
    P=np.concatenate(P);N=np.concatenate(N);M=Ro.from_rotvec(p[3:6]).as_matrix()@R0[k];uv=pj(m.v,k,P);q=(N@M.T)[:,:2];q/=np.linalg.norm(q,axis=1,keepdims=True).clip(1e-9)
    e=o[:,None]-uv[None];dist=(e*e).sum(-1);j=dist.argsort(1)[:,:3];ii=np.arange(len(o))[:,None];wt=1/(dist[ii,j]+4);sd=(e[ii,j]*q[j]).sum(-1);return (sd*wt).sum(1)/wt.sum(1)
base=bun4.base;OB={k:[(n,und(k,p)[0]) for n,p in OBS[k]['pts'].items()] for k in K}
L=bun4.L;fixed=bun4.fixed;LAB=[]
def res(v,full=False):
    m=Mod(v);r=[];t=[];G=np.concatenate([m.at(gT,gY),m.at(dT,dY)]);D=v[IX['pts']].reshape(-1,3)
    th=np.linspace(-1.5,1.5,90);lines={n:m.line(n,th) for n in LN};side={}
    capth=m.at(th,np.where(np.abs(th)<2,v[IX['cap']][0]+(v[IX['cap']][1]-v[IX['cap']][0])*np.abs(np.sin(th))**6,0))
    ex=lambda q,y:np.concatenate([[[6.3,y,B(y)]],q,[[6.3,y,-B(y)]]]) 
    lines['cap']=ex(capth,v[IX['cap']][1]);yy=np.linspace(1.36,2.84,24);
    for n in LN:lines[n]=ex(lines[n],L0[n][0])
    s=m.P(yy);seal=np.c_[m.planX(s,yy),yy,s]
    for k in K:
        for n,o in OB[k]:
            X=np.array(L[n])+(D[base.index('nozzle')]*[1,1,0] if n=='nozzle' else D[base.index(n[:-1])]*[1,1,1 if n[-1]=='L' else -1]);e=(pj(v,k,X)-o)/(3 if k=='a9' else 1.5);r+=[e];t+=['pt %s %s'%(k,n)]*2
        w=(3. if k=='a9' else 1.5)
        for n,g in [(n,A[k][n][::4]) for n in('top','low','black')]+[('cap',CAP.get(k,[])),('hull',HULL.get(k,[]))]:
            if len(g)==0:continue
            q=pj(v,k,lines[n]);r.append(poly(np.array(g,float),q)/w/(1.6 if n in('hull','cap') else 1.));t+=['%s %s %d'%(n,k,p[0]) for p in g]
        r.append(contour(m,k,G,np.array(SIL[k],float))/w/(1.2 if k!='s2' else np.where(np.array(SIL[k])[:,1]>740,6.,1.2)));t+=['sil %s %d,%d'%(k,*p) for p in SIL[k]]
        if k in SEAL:
            q=seal*[1,1,1 if k in('a8','a7','a5') else -1];r.append(poly(np.array(SEAL[k],float),pj(v,k,q))/w/1.6);t+=['seal %s %d'%(k,p[1]) for p in SEAL[k]]
    r=np.concatenate([np.ravel(q) for q in r])
    if full:return r,t,m
    pri=[]
    for k in K:
        p=cam(v,k);pri.append((p[6]-np.log(F[k][0]))/F[k][1])
    for b,o in(('hatch',0),('lock',0),('piv',.012),('nozzle',.012)): # fittings that sit on the skin
        X=np.array(L[b if b=='nozzle' else b+'L'])+D[base.index(b)]*(1 if b!='nozzle' else np.array([1,1,0]));pri.append((float(m.planX(np.array(abs(X[2])),np.array(X[1])))+o-X[0])/.006)
    for b in base:pri+=list(D[base.index(b)]/(np.array([.010,.008,.006]) if b.startswith(fixed) else np.array([.4,.10,.03])))
    x=v[IX['X']];sl=np.diff(x)/np.diff(YX);R=np.r_[J,v[IX['R']]];W=np.r_[1.376,v[IX['W']],0]
    pri=np.r_[pri,np.diff(sl)/.35,np.diff(v[IX['M']])/.8,np.diff(v[IX['N']])/.35,(v[IX['N']]-2.05)/.25,(v[IX['M']]-M0_)/1.5,np.diff(R)/.3,np.diff(np.diff(R)/np.diff(YR0))/1.5,np.maximum(np.diff(R[2:]),0)/.02,(W-W0_)[1:-1]/.04,(v[IX['cap']]-2.905)/.02,(v[IX['P']]-P0_)/.03,np.maximum(R[1:3]-9.30,0)/.01]
    for n in LN:
        y=np.r_[L0[n][0],v[IX[n]]];pri=np.r_[pri,np.diff(np.diff(y)/np.diff(XL))/.12]
    return np.r_[r/np.sqrt(1+(r/3)**2)**.5,pri]
if __name__=='__main__':
    v0=np.zeros(NP);xs=np.ones(NP)*.01
    for i,k in enumerate(K):
        c=U[k];v0[NCAM*i:NCAM*i+7]=[*c['eye'],0,0,0,np.log(c['f'])];d=np.linalg.norm(np.array(c['eye'])-[10,2,0]);xs[NCAM*i:NCAM*i+7]=[d*.01]*3+[.002]*3+[.01]
    v0[IX['X']]=X0;v0[IX['M']]=M0_;v0[IX['N']]=N0_;v0[IX['R']]=R0_[1:];v0[IX['W']]=W0_[1:-1];v0[IX['cap']]=2.905;v0[IX['P']]=P0_;xs[IX['M']]=.3;xs[IX['N']]=.1;xs[IX['pts']]=.02
    for n in LN:v0[IX[n]]=L0[n][1:]
    D=v0[IX['pts']].reshape(-1,3)
    for j,b in enumerate(base):
        if not b.startswith(fixed):D[j,0]=-.15
    try:v0=np.array(json.load(open('fit2.json'))['v']) if len(json.load(open('fit2.json'))['v'])==NP else v0
    except Exception:pass
    if 'seed' in sys.argv:
        o=np.array(json.load(open('fit1.json'))['v']);v0[IX['cam']]=o[IX['cam']];v0[IX['pts']]=o[IX['pts']];tail=len(LN)*(len(XL)-1);v0[-tail:]=o[-tail:]
    a=time.time();res(v0);print('eval ms',round((time.time()-a)*1000,1),'n',NP,flush=True)
    g=least_squares(res,v0,x_scale=xs,max_nfev=int(__import__('os').environ.get('N','14')));v=g.x;json.dump(dict(v=v.tolist()),open('fit2.json','w'))
    r,t,m=res(v,True);S={}
    for q,n in zip(r,t):
        f=n.split();w=(3. if f[1]=='a9' else 1.5)*(1.6 if f[0] in('hull','cap','seal') else 1.2 if f[0]=='sil' else 1);S.setdefault((f[0],f[1]),[]).append((q*w,n))
    print('cost',round(g.cost,1),'nfev',g.nfev,round(time.time()-T0),'s')
    for key,l in S.items():
        a=np.array([q for q,_ in l]);wst=max(l,key=lambda z:abs(z[0]));print('%-6s %-3s rms %5.2f px  worst %5.1f %s'%(*key,np.sqrt((a*a).mean()),*wst))
    for k in K:p=cam(v,k);print(k,'eye',p[:3].round(2),'f',round(np.exp(p[6])))
    for n in('X','M','N','R','W','cap','P',*LN):print(n,v[IX[n]].round(3).tolist())
    D=v[IX['pts']].reshape(-1,3)
    for b,d in zip(base,D):print('  %-7s'%b,(d*1000).round(0))
