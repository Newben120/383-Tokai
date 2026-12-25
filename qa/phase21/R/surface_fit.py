"""Fit one plan-section family to every curve read in both Nagano-end photographs.
 x = x0+(X(y)-x0)*cos(t)^(2/n(y)),  z = b(y)*sin(t)^(2/m(y));  cameras refined together."""
import json,sys,numpy as np
from scipy.optimize import least_squares
from scipy.interpolate import PchipInterpolator as P
from scipy.spatial.transform import Rotation as R
J=json.load(open(sys.argv[1]));C=json.load(open('curves.json'))
SH=P([.842,.9,1.028,1.12,1.24,1.392,1.551,1.73,2.04,2.428,2.68,2.941,3.045],[1.269,1.286,1.326,1.355,1.389,1.414,1.424,1.426,1.426,1.423,1.413,1.392,1.376])
b=lambda y:np.where(y<.842,1.269+(y-.842)*.303,SH(np.clip(y,.842,3.045)))
pr=[(k,*v) for k,v in J['profile'].items()];pr=[p for p in pr if .6<p[2]<2.95 and p[0] not in('sign centre',)]
yk=np.array([.60,.68,.80,.96,1.11,1.21,1.27,1.45,1.80,2.2,2.55,2.82,2.90,3.0]);
arr=sorted((p[2],p[1]) for p in pr);xk0=np.interp(yk,[a[0] for a in arr],[a[1] for a in arr]);xk0[-1]=9.62;xk0[0]=10.45
mk=np.array([.68,1.0,1.3,1.6,2.2,2.6,2.9]);
def camv(c):return np.r_[R.from_matrix(np.array([c['right'],c['down'],c['ahead']])).as_rotvec(),c['eye'],np.log(c['f'])]
cn,ce=camv(J['nose']),camv(J['end'])
def pj(v,X):
    r=R.from_rotvec(v[:3]).as_matrix();c=(X-v[3:6])@r.T;f=np.exp(v[6]);return np.stack([480+f*c[:,0]/c[:,2],360+f*c[:,1]/c[:,2]],1)
names=[k for k in C if k not in('note','skirt crease','skirt foot')]
obs=[];
for k in names:
    for w in('nose','end'):
        for p in C[k].get(w,[]):
            if w=='nose' and p[0]>(300 if k=='roof line' else 372 if k!='hull edge' else 330):continue
            obs.append((k,w,p))
nk=6;tk=np.linspace(0,1.45,nk)
y0={'roof line':[2.9]*6,'black foot':[1.27,1.275,1.3,1.35,1.45,1.65],'orange top':[1.25,1.255,1.28,1.33,1.43,1.64],'orange low':[1.21,1.215,1.24,1.29,1.4,1.55],'hull edge':[.68,.68,.69,.70,.73,.84],'pane foot':[1.3,1.3,1.33,1.4,1.5,1.7]}
# pane inner: a pillar curve, param by y -> t
def unpack(p):
    i=0;a=p[:7]/S;i=7;e=p[7:14]/S;i=14
    xk=p[i:i+len(yk)];i+=len(yk);m=p[i:i+len(mk)];i+=len(mk);n=p[i:i+len(mk)];i+=len(mk);x0=p[i];i+=1
    yc={};
    for k in y0:yc[k]=p[i:i+nk];i+=nk
    pil=p[i:i+5];i+=5;return a,e,xk,m,n,x0,yc,pil,p[i:]
S=np.array([300,300,300,1,1,1,100]);ypil=np.array([1.4,1.75,2.2,2.6,2.85])
def surf(t,y,xk,m,n,x0):
    X=P(yk,xk)(np.clip(y,.6,3));M=np.interp(y,mk,m);N=np.interp(y,mk,n);t=np.clip(t,1e-4,1.5707)
    return np.stack([x0+(X-x0)*np.cos(t)**(2/N),y,-b(y)*np.sin(t)**(2/M)],1)
def res(p,full=False):
    a,e,xk,m,n,x0,yc,pil,q=unpack(p);r=[]
    for i,(k,w,uv) in enumerate(obs):pass
    out=np.zeros((len(obs),2))
    for k in names:
        for w in('nose','end'):
            I=[i for i,o in enumerate(obs) if o[0]==k and o[1]==w]
            if not I:continue
            qq=q[I];o=np.array([obs[i][2] for i in I],float)
            if k=='pane inner':y=qq*2.2;t=np.interp(y,ypil,pil);sg=np.ones(len(I))
            else:t=qq;y=P(tk,yc[k],extrapolate=True)(np.clip(t,0,1.5));sg=np.where((w=='end')&(o[:,0]>711),-1,1)
            X=surf(t,y,xk,m,n,x0);X[:,2]*=-1 if w=='end' else 1;X[:,2]*=sg
            if w=='end':X[:,2]*=1
            out[I]=pj(a if w=='nose' else e,X)-o
    if full:return out
    # centre line silhouette in the side view
    cen=[(v[0],v[1]) for k,v in J['profile'].items() if .6<v[1]<2.95 and k!='sign centre']
    c=[(P(yk,xk)(y)-x)/.012 for x,y in cen]
    pri=np.r_[(a-cn)/np.array([.01,.01,.01,.5,.3,6,.1]),(e-ce)/np.array([.01,.01,.01,6,.15,.5,.1])]
    sm=np.r_[np.diff(m,2)/.5,np.diff(n,2)/.25,(m-3.5)/3,(n-2)/.6,(x0-9.295)/.001]
    s2=np.concatenate([np.diff(v,2)/.12 for v in yc.values()])
    return np.r_[out.ravel(),c,pri*.5,sm*.6,s2*.5]
q0=[]
for k,w,uv in obs:
    if k=='pane inner':
        q0.append(np.interp(uv[1],[260,480],[2.85,1.4])/2.2 if w=='end' else np.interp(uv[1],[190,430],[2.85,1.4])/2.2)
    elif w=='end':q0.append(np.arcsin(min(.97,abs(uv[0]-711)/195))*.8)
    else:q0.append(np.interp(uv[0],[112,425],[.1,1.45]))
p0=np.r_[cn*S,ce*S,xk0,np.full(len(mk),3.),np.full(len(mk),2.),9.3,np.concatenate([y0[k] for k in y0]),[.75,.8,.85,.8,.72],q0]
if len(sys.argv)>3:
    old=np.array(json.load(open(sys.argv[3]))['p']);p0[:14+len(yk)+2*len(mk)]=old[:14+len(yk)+2*len(mk)]
s=least_squares(res,p0,loss='soft_l1',f_scale=1.5,x_scale='jac',max_nfev=22)
a,e,xk,m,n,x0,yc,pil,q=unpack(s.x);o=res(s.x,True)
print('cost',s.cost,'x0',x0)
print('X',list(zip(yk,xk.round(3))));print('m',list(zip(mk,m.round(2))));print('n',list(zip(mk,n.round(2))))
for k in names:
    for w in('nose','end'):
        I=[i for i,z in enumerate(obs) if z[0]==k and z[1]==w]
        if I:print('%-11s %-5s rms %.2f'%(k,w,np.sqrt((o[I]**2).sum(1).mean())),' '.join('%.1f,%.1f'%tuple(v) for v in o[I]))
for k in yc:
    y=yc[k];X=surf(tk,y,xk,m,n,x0);print(k,X.round(3).tolist())
print('pillar',surf(pil,ypil,xk,m,n,x0).round(3).tolist())
print('eyes',a[3:].round(2),cn[3:].round(2),e[3:].round(2),ce[3:].round(2))
json.dump(dict(p=s.x.tolist(),a=a.tolist(),e=e.tolist()),open(sys.argv[2],'w'))
