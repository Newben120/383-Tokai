from fit383 import *
from rec import rect
D={'2':(-.06,1),'3':(.168,1),'4':(.0975,1),'5':(.1035,1),'6':(.152,1),'f43':(.41,-1),'f47':(-.267,-1),'f48':(.25,-1),'f49':(-.022,-1),'f50':(-.29,-1),'f51':(.57,-1),'f52':(-.09,-1)}
N={c:n for c,n,_ in PH};out={}
for c,(x,s) in D.items():
    im=np.asarray(Image.open(S+f'refs/t/{N[c]}.jpg').convert('L')).astype(float);best=None
    # coarse search: every offset of the drawn figures against the picture, darkest match wins
    q0=np.array([x,1.214,.0967,.0832,.1075,1.,.5]);uv=np.array([pr(c,(x+a,b,s*zf(b))) for a in (-.17,.17) for b in (1.155,1.272)]);a0=np.floor(uv.min(0)).astype(int);a1=np.ceil(uv.max(0)).astype(int);tw,th=a1-a0
    t=gaussian_filter(raster(affinity.translate(project(c,group('383',(-1,0,1),q0,s),s),-a0[0],-a0[1]),tw,th,8),.55);tt=t-t.mean();hit=(0,)
    for dy in range(-4,5):
        for dx in range(-14,15):
            w=im[a0[1]+dy:a0[1]+dy+th,a0[0]+dx:a0[0]+dx+tw];w=w-w.mean();v=-(w*tt).sum()/np.sqrt((w*w).sum()*(tt*tt).sum())
            if v>hit[0]:hit=(v,dx,dy)
    um=(uv[:,0].min()+uv[:,0].max())/2;scale=(pr(c,(x+.1,1.21,s*zf(1.21)))[0]-pr(c,(x,1.21,s*zf(1.21)))[0])/.1;x=x+hit[1]/scale;ys=(pr(c,(x,1.26,s*zf(1.26)))[1]-pr(c,(x,1.16,s*zf(1.16)))[1])/.1;Y=1.214+hit[2]/ys;print(c,'match',np.round(hit,2),end=' ')
    for x1 in (x,):
        B=[(-.19,Y-.08),(.19,Y-.08),(.19,Y+.07),(-.19,Y+.07)];uv=np.array([pr(c,(x1+a,b,s*zf(b))) for a,b in B]);u0,v0=np.floor(uv.min(0)).astype(int)-1;u1,v1=np.ceil(uv.max(0)).astype(int)+1;ph=im[v0:v1,u0:u1]
        def solve(q):
            g=affinity.translate(project(c,group('383',(-1,0,1),q,s),s),-u0,-v0);m=gaussian_filter(raster(g,u1-u0,v1-v0,6),abs(q[6]));k=K
            A=np.stack([m[k],np.ones(k.sum()),np.where(k)[1]],1);C,_,_,_=np.linalg.lstsq(A,ph[k],rcond=None);e=A@C-ph[k];return m,C,k,e
        K=raster(affinity.translate(project(c,group('383',(-1,0,1),[x1,Y,.0967,.0832,.1075,1.],s),s),-u0,-v0).convex_hull.buffer(1.),u1-u0,v1-v0,4)>.5
        q0=np.array([x1,Y,.0967,.0832,.1075,1.,.5]);sg=np.array([.03,.012,.002,.002,.003,.15,.15])
        def res(q):
            m,C,k,e=solve(q);r=np.full(600,0.);v=e/ph[k].std();r[:min(600,len(v))]=v[:600];return np.concatenate([r,(q-q0)/sg*.6,[max(0,C[0]+10)*.5]])
        r=least_squares(res,q0,diff_step=[.03,.002,.02,.02,.02,.05,.05],x_scale=[.01,.005,.003,.003,.003,.1,.1],max_nfev=14)
        m,C,k,e=solve(r.x);ex=1-(e**2).mean()/ph[k].var()
        if C[0]<0 and(best is None or ex>best[0]):best=(ex,r.x)
    out[c]=(s,best[1].tolist());print(c,N[c],np.round(best[1],4).tolist(),'expl',round(best[0],3),flush=True)
json.dump(out,open(S+'refs/w/pos383.json','w'))
