import sys,json,numpy as np;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
from PIL import Image,ImageDraw,ImageFilter
from scipy.optimize import minimize
from scipy.ndimage import gaussian_filter
from prj import pr
S='/tmp/claude-0/s/801663201691/scratchpad/'
Z=np.array(json.load(open(S+'refs/w/z.json')));zf=lambda y:np.interp(y,Z[:,0],Z[:,1])
J=json.load(open(S+'refs/w/jr.json'))
def bz(p,rev=False):
    p=np.array(p);t=np.linspace(0,1,24)[:,None];c=(1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3];return c[::-1] if rev else c
P=np.concatenate([[[0,831],[522,831]],bz(J['Ji_l']),bz(J['Ji_r'],True),[[1491,0]],bz(J['Ro_t'],True),bz(J['Ro_b']),[[3258,1288],[3840,2021],[3187,2021],[2240,832]],bz(J['Ri_b'],True),bz(J['Ri_t']),[[2006,471]],bz(J['Jo_r']),bz(J['Jo_l'],True)])/3840
def dense(P,n=6):
    Q=np.concatenate([P,P[:1]]);return np.concatenate([Q[i]+(Q[i+1]-Q[i])*np.linspace(0,1,n,endpoint=False)[:,None] for i in range(len(P))])
P=dense(P);AS=2082/3840
def run(c,n,guess,box,side,off=0):
    im=np.asarray(Image.open(S+f'refs/t/{n}.jpg').convert('RGB')).astype(float);u0,v0,u1,v1=box;ph=im[v0:v1,u0:u1]
    def model(q):
        x,y,w,h,s=q;X=x+side*(P[:,0]-.5)*w+off;Y=y+(.5-P[:,1]/AS)*h
        pts=[pr(c,(a,b,side*zf(b))) for a,b in zip(X,Y)];k=8;I=Image.new('L',((u1-u0)*k,(v1-v0)*k));ImageDraw.Draw(I).polygon([((a-u0)*k,(b-v0)*k) for a,b in pts],fill=255)
        m=np.asarray(I).astype(float).reshape(v1-v0,k,u1-u0,k).mean((1,3))/255;return gaussian_filter(m,abs(s))
    def solve(q):
        m=model(q);A=np.stack([m.ravel(),np.ones(m.size)],1);C,_,_,_=np.linalg.lstsq(A,ph.reshape(-1,3),rcond=None);r=ph.reshape(-1,3)-A@C;return m,C,(r**2).mean()
    best=None
    for h0 in (guess[3],guess[3]*.9):
        r=minimize(lambda q:solve(q)[2],[guess[0],guess[1],guess[2],h0,.6],method='Nelder-Mead',options={'maxiter':700,'initial_simplex':None,'xatol':1e-5,'fatol':1e-4})
        if best is None or r.fun<best.fun:best=r
    m,C,e=solve(best.x);var=ph.reshape(-1,3).var(0).mean();print(f'#{n}',np.round(best.x,4),'aspect',round(best.x[2]/best.x[3],3),'explained',round(1-e/var,4),'ink',np.round(C[0]+C[1]),'ground',np.round(C[1]))
    fit=(m[...,None]*C[0]+C[1]).clip(0,255);k=12
    o=np.concatenate([ph,fit],1).astype('uint8');return Image.fromarray(o).resize((o.shape[1]*k,o.shape[0]*k),0)
sh=10.4+.5+10.8575
a=run('2',36,(-10.22,1.207,.20,.108),(1738,862,1796,906),1,sh)
b=run('f43',43,(8.45,1.207,.20,.108),(125,832,160,858),-1) if len(sys.argv)>1 else None

im=np.asarray(Image.open(S+'refs/t/36.jpg').convert('RGB')).astype(float)
for y in (1.70,1.72,1.74,1.76,1.78,1.80):
    u,v=pr('2',(-10.31+sh,y,zf(y)));print('belt y',y,np.round([u,v]),np.round(im[int(v),int(u)-6:int(u)+7].mean(0)))
