from face import *
from prj import pr
Z=np.array(json.load(open(S+'refs/w/z.json')));zf=lambda y:np.interp(y,Z[:,0],Z[:,1])
PH=[('1',34,.02),('2',36,-.02),('3',38,.0),('4',35,.25),('5',37,.2),('6',33,.2),('f43',43,.05),('f47',47,-.2),('f48',48,-.3),('f49',49,.2),('f50',50,-.1),('f51',51,-.2),('f52',52,-.25)]
def project(c,g,side):
    f=lambda x,y,z=None:tuple(np.array([pr(c,(a,b,side*zf(b))) for a,b in zip(np.atleast_1d(x),np.atleast_1d(y))]).T)
    import shapely
    return shapely.transform(g,lambda a:np.array([pr(c,(x,y,side*zf(y))) for x,y in a]))
def group(chars,xs,q,side):
    """q: x0,y0 (centre of the group),H,W,pitch,stroke"""
    x0,y0,H,W,p,st=q[:6];o=[]
    for ch,k in zip(chars,xs):
        g=make(ch,st,st);g=g.simplify(.004);o.append(affinity.affine_transform(g,[side*W,0,0,H,x0+side*k*p,y0-H/2]))
    return unary_union(o)
if __name__=='__main__':
    from rec import rect
    D={'1':(.266,1),'2':(.112,1),'3':(.318,1),'4':(.233,1),'5':(.267,1),'6':(.30,1),'f43':(.321,-1),'f47':(-.145,-1),'f48':(.163,-1),'f49':(.087,-1),'f50':(-.197,-1),'f51':(.484,-1),'f52':(-.004,-1)}
    tiles=[]
    for c,n,_ in PH:
        x,s=D[c];t=pr(c,(x,1.208,s*1.40));x=min(np.arange(x-.25,x+.25,.004),key=lambda a:abs(pr(c,(a,1.208,s*zf(1.208)))[0]-t[0]));im=np.asarray(Image.open(S+f'refs/t/{n}.jpg').convert('L')).astype(float)
        pts=np.array([pr(c,(x+a,b,s*zf(b))) for a in (-.166,.166) for b in (1.138,1.28)]);u0,v0=np.floor(pts.min(0)).astype(int)-1;u1,v1=np.ceil(pts.max(0)).astype(int)+1;ph=im[v0:v1,u0:u1]
        quad=Polygon([(pr(c,(x+a,b,s*zf(b)))[0]-u0,pr(c,(x+a,b,s*zf(b)))[1]-v0) for a,b in ((-.166,1.138),(.166,1.138),(.166,1.28),(-.166,1.28))]);W8=raster(quad,u1-u0,v1-v0)>.5
        def solve(q):
            g=affinity.translate(project(c,group('383',(-1,0,1),q,s),s),-u0,-v0);m=gaussian_filter(raster(g,u1-u0,v1-v0,8),abs(q[6]));A=np.stack([m.ravel(),np.ones(m.size),np.tile(np.arange(u1-u0),v1-v0)],1);C,_,_,_=np.linalg.lstsq(A[W8.ravel()],ph[W8],rcond=None);return m,(A@C).reshape(ph.shape),C
        q0=np.array([x,1.208,.1,.1,.109,1.,.7])
        def res(q):return np.concatenate([(solve(q)[1]-ph)[W8]/ph[W8].std(),(q-q0)/np.array([.05,.03,.02,.02,.01,.3,.3])*.5])
        best=None
        for dx in (-.025,.0,.025):
            r=least_squares(res,q0+np.array([dx,0,0,0,0,0,0]),diff_step=[.03,.003,.02,.02,.02,.05,.05],x_scale=[.02,.01,.01,.01,.01,.2,.2],max_nfev=30)
            if best is None or r.cost<best.cost:best=r
        m,f,C=solve(best.x);print(c,n,np.round(best.x,4).tolist(),'expl',round(1-((f-ph)[W8]**2).mean()/ph[W8].var(),3),flush=True)
        t=np.concatenate([ph,f],0).clip(0,255);tiles.append(Image.fromarray(t.astype('uint8')).resize((t.shape[1]*12,t.shape[0]*12),3))
    w=max(t.width for t in tiles)+6;h=max(t.height for t in tiles)+6;o=Image.new('L',(w*5,h*3))
    for i,t in enumerate(tiles):o.paste(t,((i%5)*w,(i//5)*h))
    o.save(S+'shots/x.png');print(o.size)
