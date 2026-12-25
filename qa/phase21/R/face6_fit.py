"""Gangway-face skin from the four-photo bundle, in two stages.
1 below the eaves  x(y,z) = J + (X(y)-J)*(1-(|z|/B(y))^m(y))^(1/n(y)),  B = body section + dB(y)
2 white dome       y(x,z) = E + (a^-3 + h^-3 - R^-3)^(-1/3), a = crown(z)-E, h = lift(distance behind the face)
python face6_fit.py shape.json bundle6.json edges6.json out.json"""
import sys,json,collections,numpy as np
from scipy.optimize import least_squares
from scipy.interpolate import PchipInterpolator as PI
S=np.array(json.load(open(sys.argv[1])));F=json.load(open(sys.argv[2]));E=json.load(open(sys.argv[3]));EAVES,TOP=3.045,3.440
B0=lambda y:np.interp(y,S[:,0],S[:,1])
E['Bcap']=[p for p in E['Bcap'] if p[0]<630]+[[720,463.1],[740,470],[760,476.6],[780,485.3],[800,493]]
E['Ccap']=[p for p in E['Ccap'] if not 200<p[0]<262 and p[0]>150];E['Acap']=[p for p in E['Acap'] if 1100<p[0]<1470 and not 1190<p[0]<1215]
E['Dr']=[p for p in E['Dr'] if not(600<p[1]<650 or 670<p[1]<700 or 735<p[1]<775)];E['Ar']=[p for p in E['Ar'] if not 774<p[1]<802]
E['Bl']=[p for p in E['Bl'] if not(752<p[1]<815)];E['Clip']=[p for p in E['Clip']];E['Cl']=[p for p in E['Cl'] if not 690<p[1]<745]
CK=dict(A='a101',B='a6',C='a205',D='a7')
def cam(n,X):
    c=F['cams'][n];q=(np.atleast_2d(X)-c['eye'])@np.array([c['right'],c['down'],c['ahead']]).T;return np.c_[c['c'][0]+c['f']*q[:,0]/q[:,2],c['c'][1]+c['f']*q[:,1]/q[:,2]]
YX=np.array([.65,.77,.90,1.20,1.55,1.90,2.40,2.88,EAVES]);YM=np.array([.70,1.2,1.7,2.4,EAVES]);YB=np.array([.65,.90,1.12,1.34,1.70,2.2,2.6,2.92,EAVES])
nX,nM,nB=len(YX),len(YM),len(YB);cut=np.cumsum([1,nX,nM,nM,nB])
def parts(v):return v[0],PI(YX,v[1:cut[1]]),PI(YM,v[cut[1]:cut[2]]),PI(YM,v[cut[2]:cut[3]]),PI(YB,v[cut[3]:cut[4]]),v[cut[4]:]
def Bw(v,y):return B0(y)+parts(v)[4](np.clip(y,.65,EAVES))
def surf(v,y,z):
    J,X,m,n,_,_=parts(v);y=np.clip(y,.65,EAVES);t=np.clip(abs(z)/Bw(v,y),0,1);return J+(X(y)-J)*np.maximum(1-t**m(y),0)**(1/n(y))
TT=1-np.linspace(1,0,80)**2.2
pts=[(n,p) for n,p in F['pairs'].items() if not n.startswith(('skirt','blade','head','up in up','up out up','door top'))]+[('M '+n,[*p,0]) for n,p in F['mid'].items() if not n.startswith(('blade','door top'))]+[(n,p) for n,p in F['one'].items() if n.startswith(('sign','shield','frame','rear'))]
Q=np.array([p for _,p in pts],float);Q[:,2]=abs(Q[:,2])
NS=26;YS=np.linspace(.70,2.98,NS)
def res(v,full=False):
    J=v[0];_,X,m,n,dB,yc=parts(v);o=[(surf(v,Q[:,1],Q[:,2])-Q[:,0])/.008];t=['pt '+n for n,_ in pts]
    b=Bw(v,YS)[:,None];Z=TT[None]*b;Y=np.repeat(YS[:,None],80,1);Xs=surf(v,Y.ravel(),Z.ravel())
    for name,s in (('Ar',1),('Bl',-1),('Cl',-1),('Dr',1)):
        uv=cam(CK[name[0]],np.c_[-Xs,Y.ravel(),s*Z.ravel()]).reshape(NS,80,2);ix=uv[:,:,0].argmax(1) if s>0 else uv[:,:,0].argmin(1)
        ue,ve=uv[np.arange(NS),ix].T;k=np.argsort(ve);g=np.array(E[name]);o.append((np.interp(g[:,1],ve[k],ue[k])-g[:,0])*((g[:,1]>ve.min())&(g[:,1]<ve.max())));t+=['%s %d'%(name,q) for q in g[:,1]]
    # the paint edge under the white cap: level, yc[0] on the face to yc[1] on the side
    C=[]
    for s in (-1,1):
        z=TT*Bw(v,2.9);y=yc[0]+(yc[1]-yc[0])*TT**6;C.append(np.c_[-surf(v,y,z),y,s*z])
    C.append(np.c_[np.linspace(-J,-8.45,25),np.full(25,yc[1]),np.full(25,Bw(v,yc[1]))]);C.append(np.c_[np.linspace(-J,-8.45,25),np.full(25,yc[1]),-np.full(25,Bw(v,yc[1]))])
    for name in ('Acap','Bcap','Ccap','Dcap'):
        near=C[:2]+([C[2]] if name[0] in 'BC' else [C[3]]);uv=cam(CK[name[0]],np.concatenate(near));k=np.argsort(uv[:,0]);g=np.array(E[name]);o.append(np.interp(g[:,0],uv[k,0],uv[k,1])-g[:,1]);t+=['%s %d'%(name,q) for q in g[:,0]]
    o=np.concatenate(o)
    if full:return o,t
    return np.r_[o,np.diff(v[1:cut[1]],2)/.05,np.diff(v[cut[1]:cut[2]])/.8,np.diff(v[cut[2]:cut[3]])/.5,v[cut[3]:cut[4]]/.025,np.diff(v[cut[3]:cut[4]])/.03,(yc-[2.885,2.905])/.015,(J-9.72)/.15]
v0=np.r_[9.72,[10.46,10.52,10.54,10.545,10.545,10.53,10.48,10.42,10.38],np.full(nM,3.8),np.full(nM,2.1),np.zeros(nB),2.885,2.905]
sc=np.r_[.1,np.full(nX,.02),np.full(nM,.5),np.full(nM,.3),np.full(nB,.01),.01,.01]
lo=np.r_[9.3,np.full(nX,10.1),np.full(nM,1.7),np.full(nM,1.2),np.full(nB,-.12),2.8,2.85];hi=np.r_[10.1,np.full(nX,10.75),np.full(nM,9),np.full(nM,4),np.full(nB,.06),2.95,2.95]
r=least_squares(res,v0,bounds=(lo,hi),loss='soft_l1',x_scale=sc,max_nfev=60);v=r.x;print('stage 1 cost',round(r.cost,1))
# --- stage 2
ZK=np.array([.0,.35,.70,1.0,1.15,1.25,1.32]);HK=np.array([0,.08,.143,.20,.25,.30,.34,.37,.385,.3935])
beav=float(Bw(v,EAVES))
def crown(w,z):return np.where(abs(z)<w[-1],PI(np.r_[ZK*w[-1]/ZK[-1]],np.r_[TOP,w[:5],EAVES])(np.minimum(abs(z),w[-1])),EAVES)
def back(w,h):return PI(HK,np.r_[0,np.cumsum(np.abs(w[5:5+len(HK)-1]))])(np.clip(h,0,HK[-1]))
def lift(w,t):
    h=np.linspace(0,HK[-1],400);return np.interp(t,back(w,h)+h*1e-7,h)
R0=TOP-EAVES
def dome(w,x,z):
    k=w[-1]/beav;a=np.maximum(crown(w,z)-EAVES,1e-5);z0=np.clip(abs(z)/k,0,beav-1e-6);h=np.maximum(lift(w,surf(v,np.full_like(z,EAVES),z0)-x),1e-5);h=np.minimum(h,R0-1e-6)
    return EAVES+np.maximum(a**-3+h**-3-R0**-3,1e-12)**(-1/3)
def domex(w,y,z):
    a=crown(w,z)-EAVES;h=np.maximum((y-EAVES)**-3-a**-3+R0**-3,1e-9)**(-1/3);t=back(w,h);return surf(v,np.full_like(z,EAVES),abs(z)*beav/w[-1])-t
TP=[p for n,p in F['pairs'].items() if n.startswith(('up in up','up out up','door top'))]+[[*F['mid']['door top'],0]];TN=[n for n in F['pairs'] if n.startswith(('up in up','up out up','door top'))]+['M door top'];TP=np.array(TP)
gx=np.concatenate([np.linspace(0,.5,28)**1.0,np.linspace(.55,1.9,14)]);gz=np.sin(np.linspace(-1,1,61)*np.pi/2)
def outline(name):
    g=np.array(E[name]);k=9;N=[]
    for i in range(len(g)):
        q=g[max(0,i-k):i+k+1];q=q-q.mean(0);d=np.linalg.svd(q)[2][0];nn=np.array([d[1],-d[0]]);N.append(nn)
    N=np.array(N);cen={'A':(1300,640),'B':(400,600),'C':(400,420),'D':(1450,700)}[name[0]];N*=np.sign(((g-cen)*N).sum(1))[:,None];return g,N
OL={}
for nme in ('Ar','Atop','Bl','Btop','Cl','Ctop','Dr','Dtop'):
    g,N=outline(nme);lim={'A':603,'B':448,'C':334,'D':588}[nme[0]];lft={'Atop':1105,'Dtop':1100}.get(nme,0);rt={'Ctop':700,'Btop':760}.get(nme,1e9);s=(g[:,1]<lim-6)&(g[:,0]>lft)&(g[:,0]<rt);OL[nme]=(g[s],N[s])
def res2(w,full=False):
    zz=np.repeat((gz*w[-1]*.9999)[None],len(gx),0);xf=surf(v,np.full(zz.size,EAVES),np.minimum(abs(zz.ravel())*beav/w[-1],beav)).reshape(zz.shape);xx=xf-gx[:,None];P=np.c_[-xx.ravel(),dome(w,xx.ravel(),zz.ravel()),zz.ravel()]
    o=[(domex(w,TP[:,1],TP[:,2])-TP[:,0])/.008];t=['pt '+n for n in TN]
    for nme,(g,N) in OL.items():uv=cam(CK[nme[0]],P);o.append((uv@N.T).max(0)-(g*N).sum(1));t+=['%s %d,%d'%(nme,*q) for q in g]
    o=np.concatenate(o)
    if full:return o,t
    d=np.diff(np.r_[TOP,w[:5],EAVES]);return np.r_[o,np.maximum(d,0)*500,(np.diff(d/np.diff(ZK)))/1.2,(w[-1]-beav+.02)/.02,np.diff(np.log(np.abs(w[5:14])/np.diff(HK)+.02))/1.0]
def joint(q):
    global v,beav
    v=q[:len(v0)];beav=float(Bw(v,EAVES));return np.r_[res(v),res2(q[len(v0):])]
v1=v.copy();v1[nX]=10.41;w0=np.r_[[3.432,3.402,3.350,3.292,3.20],[.01,.012,.03,.05,.08,.12,.2,.2,.3],1.345]
n1=len(v0);r2=least_squares(joint,np.r_[v1,w0],loss='soft_l1',x_scale=np.r_[sc,np.full(5,.01),np.array([.01,.01,.02,.03,.05,.08,.1,.1,.2]),.01],bounds=(np.r_[lo,np.full(5,3.05),np.full(9,1e-3),1.2],np.r_[hi,np.full(5,3.44),np.full(9,.9),1.40]),max_nfev=35)
joint(r2.x);w=r2.x[n1:];o,t=res(v,True);o2,t2=res2(w,True);o=np.r_[o,o2];t=t+[k.replace('pt ','top ') for k in t2]
print('joint cost',round(r2.cost,1),'J',v[0].round(3),'edge half width',w[-1].round(3),'(body',round(beav,3),')')
for k,a in (('X',np.c_[YX,v[1:cut[1]]]),('m',np.c_[YM,v[cut[1]:cut[2]]]),('n',np.c_[YM,v[cut[2]:cut[3]]]),('dB',np.c_[YB,v[cut[3]:cut[4]]]),('crown',np.c_[ZK*w[-1]/ZK[-1],np.r_[TOP,w[:5],EAVES]]),('back',np.c_[HK+EAVES,np.r_[0,np.cumsum(w[5:14])]])):print(k,a.round(3).tolist())
J,X,m,n,dB,yc=parts(v)
G=collections.defaultdict(list)
for a,b in zip(t,o):G[a.split()[0]].append((a,b))
for k,e in G.items():q=np.array([b for _,b in e]);print('  %-5s n=%d rms %.2f mean %.2f'%(k,len(e),np.sqrt((q**2).mean()),q.mean()),' '.join('%s:%.1f'%(a.split(' ',1)[1],b) for a,b in ([q for q in e if abs(q[1])>1.3] if k=='pt' else e if k=='top' else e[::max(1,len(e)//10)])))
json.dump(dict(J=J,X=np.c_[YX,v[1:cut[1]]].tolist(),m=np.c_[YM,v[cut[1]:cut[2]]].tolist(),n=np.c_[YM,v[cut[2]:cut[3]]].tolist(),dB=np.c_[YB,v[cut[3]:cut[4]]].tolist(),cap=yc.tolist(),edge=w[-1],crown=np.c_[ZK*w[-1]/ZK[-1],np.r_[TOP,w[:5],EAVES]].tolist(),back=np.c_[HK+EAVES,np.r_[0,np.cumsum(w[5:14])]].tolist()),open(sys.argv[4],'w'))
