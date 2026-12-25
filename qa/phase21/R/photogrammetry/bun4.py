from reg1 import *
import io,contextlib
exec(open('bun1.py').read().split("K=list(OBS)")[0].split("from reg1 import *")[1])
OBS['s2']['pts'].update(stepR=(1132.5,953),pivR=(364,725),pivL=(332,722))
F={'a9':(1655,.015),'s7':(2273,.015),'s2':(12200,.015),'a8':(21750,.02),'h9':(20781,.05),'a7':(9920*1.3,.25),'a5':(3093*1.15,.12)}
FULL={'a9','s7','s2','a8'}
K=list(OBS);names=sorted({n for q in OBS.values() for n in q['pts']});base=sorted({n[:-1] if n!='nozzle' else n for n in names})
def pt(D,n):
    if n=='nozzle':return np.array(L[n])+D[n]*[1,1,0]
    return np.array(L[n])+D[n[:-1]]*[1,1,1 if n[-1]=='L' else -1]
S0={}
for k,q in OBS.items():
    with contextlib.redirect_stdout(io.StringIO()):S0[k]=solve(k,q)
    e=np.array(S0[k]['eye']);t=np.array([9.8,1.9,0]);S0[k]['eye']=t+(e-t)*F[k][0]/S0[k]['f'] ;S0[k]['f']=F[k][0]
M0={k:np.array([S0[k]['right'],S0[k]['down'],S0[k]['ahead']]) for k in K}
NC=10
def unpack(v):
    C={k:v[NC*i:NC*i+NC] for i,k in enumerate(K)};D={b:v[NC*len(K)+3*j:NC*len(K)+3*j+3] for j,b in enumerate(base)};return C,D
def proj(k,p,X):
    M=Ro.from_rotvec(p[3:6]).as_matrix()@M0[k];Y=(X-p[:3])@M.T;W,H=OBS[k]['size'];z=Y[...,:2]/Y[...,2:];r=z*np.exp(p[6]);q=1+p[9]*((r/ (W/2))**2).sum(-1,keepdims=True);return np.array([W,H])/2+p[7:9]*100+r*q
fixed=('rail','step','seal')
FS=dict(dx=.4,dy=.05,out=.012)
def fun(v,full=False):
    C,D=unpack(v);r=[];tab=[]
    for k in K:
        for n,o in OBS[k]['pts'].items():
            e=proj(k,C[k],pt(D,n))-o;tab.append((k,n,e));z=e/(3 if k=='a9' else 1.5);r+=list(z/np.sqrt(1+(z@z)/9)**.5)
        r+=list(C[k][7:9]*100/(8 if k in FULL else 200));r.append((C[k][6]-np.log(F[k][0]))/F[k][1]);r.append(C[k][9]/(.02 if k in('a9','s7') else .003))
    for b in base:r+=list(D[b]/(np.array([.010,.008,.006]) if b.startswith(fixed) else np.array([.4,.05,.012])))
    return tab if full else np.array(r)
if __name__=='__main__':
    v0=np.concatenate([np.r_[S0[k]['eye'],0,0,0,np.log(S0[k]['f']),0,0,0] for k in K]+[np.zeros(3*len(base))])
    xs=np.concatenate([np.array([S0[k]['f']/2000]*3+[.01,.01,.01,.05,1,1,.01]) for k in K]+[np.full(3*len(base),.03)])
    g=least_squares(fun,v0,x_scale=xs,max_nfev=400);C,D=unpack(g.x);T=fun(g.x,True)
    for k in K:
        e=np.array([t[2] for t in T if t[0]==k]);print(k,'eye',C[k][:3].round(2),'f',round(np.exp(C[k][6])),'pp',(C[k][7:9]*100).round(0),'k',C[k][9].round(3),'rms',round(float(np.sqrt((e**2).sum(1).mean())),2),' '.join('%s(%.1f,%.1f)'%(n,*q) for (kk,n,q) in T if kk==k and np.hypot(*q)>3))
    J=g.jac;cov=np.linalg.pinv(J.T@J)
    for j,b in enumerate(base):
        i=NC*len(K)+3*j;s=np.sqrt(np.diag(cov)[i:i+3])*1000;d=D[b]*1000;print('  %-8s'%b,'dx %5.0f±%.0f  dy %5.0f±%.0f  out %5.0f±%.0f'%(d[0],s[0],d[1],s[1],d[2],s[2]))
    out={}
    for k in K:
        p=C[k];M=Ro.from_rotvec(p[3:6]).as_matrix()@M0[k];W,H=OBS[k]['size'];out[k]=dict(no=1,eye=p[:3].tolist(),right=M[0].tolist(),down=M[1].tolist(),ahead=M[2].tolist(),f=float(np.exp(p[6])),c=[W/2+p[7]*100,H/2+p[8]*100],k1=float(p[9]),size=[W,H],photo=OBS[k]['photo'])
    json.dump(out,open('cams1b.json','w'))
