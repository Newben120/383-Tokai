from fit383 import *
from scipy.ndimage import map_coordinates
W=json.load(open(S+'refs/w/wins2.json'));P=json.load(open(S+'refs/w/pos383.json'));N={c:n for c,n,_ in PH};no={'f43':6,'f47':1,'f48':2,'f49':4,'f50':2,'f51':5,'f52':3}
K=200;R={}
for c in sys.argv[1:] or P:
    s,q=P[c];im=np.asarray(Image.open(S+f'refs/t/{N[c]}.jpg').convert('L')).astype(float);key=str(no.get(c,c))+('R' if s>0 else 'L')
    sal=sorted([g for g in W[key]['w'] if g[2]=='saloon']);lo=max(sal[0][0]-sal[0][1]/2-.5,-10);hi=sal[-1][0]+sal[-1][1]/2+.5;xs=np.arange(lo,hi,1/K);t=[]
    for y in np.linspace(2.45,1.9,40):
        a=[];b=[]
        for x in np.linspace(lo,hi,5):
            u,v=pr(c,(x,y,s*zf(y)));a+=[[x,1,0,0,-u*x],[0,0,x,1,-v*x]];b+=[u,v]
        h=np.linalg.lstsq(np.array(a),np.array(b),rcond=None)[0];w=h[4]*xs+1;U=(h[0]*xs+h[1])/w;V=(h[2]*xs+h[3])/w;ok=(U>1)&(U<im.shape[1]-2)&(V>1)&(V<im.shape[0]-2);r=map_coordinates(im,[V-.5,U-.5],order=1,mode='nearest');r[~ok]=np.nan;t.append(r)
    t=np.array(t);col=np.nanmax(t,0)*.5+np.nanpercentile(t,70,axis=0)*.5;obs=[]
    for g,h in zip(sal,sal[1:]):
        a,b=g[0]+g[1]/2,h[0]-h[1]/2;w=b-a;best=None
        for sh in np.arange(-.32,.32,.005):
          for dw in (-.02,.02,.06,.1):
            i0,i1=[int((v-lo)*K) for v in (a+sh-dw/2,b+sh+dw/2)];o=int(.06*K)
            if i0-o<0 or i1+o>=len(col):continue
            ins=col[i0:i1];left=col[i0-o:i0];right=col[i1:i1+o]
            if np.isnan(ins).any() or np.isnan(left).any() or np.isnan(right).any():continue
            sc=min(left.mean(),70)+min(right.mean(),70)-2*np.percentile(ins,90)-.02*abs(sh)*100
            if best is None or sc>best[0]:best=(sc,(a+b)/2,sh,w+dw)
        if best:obs.append(best)
    R[c]=(s,q[0],obs);O=np.array(obs);X=O[:,1];M=X+O[:,2];x4=q[0]
    # projective 1-D map from measured (camera) x to layout x
    def sol(I):
        A=np.c_[M[I],np.ones(len(I)),-M[I]*X[I]];return np.linalg.lstsq(A,X[I],rcond=None)[0]
    I=list(range(len(X)));f=lambda p,m:(p[0]*m+p[1])/(p[2]*m+1)
    while True:
        p=sol(I);e=f(p,M)-X;k=max(I,key=lambda i:abs(e[i]))
        if abs(e[k])<.02 or len(I)<=4:break
        I.remove(k)
    print(c,N[c],key,'pillars',np.round(X,2).tolist(),'shift',np.round(O[:,2],3).tolist(),'width',np.round(O[:,3],2).tolist(),'\n    residual',np.round(e,3).tolist(),'used',len(I),'number',round(x4,3),'->',round(float(f(p,x4)),3),flush=True)
