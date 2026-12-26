from fit383 import *
from scipy.ndimage import map_coordinates
P=json.load(open(S+'refs/w/pos383.json'));N={c:n for c,n,_ in PH}
RIB=dict(zip(['2','3','4','5','6','f43','f47','f48','f49','f50','f51','f52'],[(1.112,1.296),(1.124,1.304),(1.122,1.304),(1.122,1.304),(1.12,1.302),(1.098,1.284),(1.122,1.306),(1.096,1.28),(1.112,1.3),(1.084,1.272),(1.075,1.262),(1.1,1.286)]))
K=2000;X=np.arange(-.46,.46,1/K);Y=np.arange(.075,-.075,-1/K)   # metres about the middle of "383"
def rectify(c):
    s,q=P[c];im=np.asarray(Image.open(S+f'refs/t/{N[c]}.jpg').convert('L')).astype(float);x0,y0=q[:2];a,b=RIB[c];k=(b-a)/.1825
    # one projective map from three by three points
    src=[];dst=[]
    for i in np.linspace(-.46,.46,5):
        for j in (-.075,0,.075):
            y=y0+j*k;u,v=pr(c,(x0+s*i,y,s*zf(y)));src.append((i,j));dst.append((u,v))
    A=[];B=[]
    for (i,j),(u,v) in zip(src,dst):A+= [[i,j,1,0,0,0,-u*i,-u*j],[0,0,0,i,j,1,-v*i,-v*j]];B+=[u,v]
    h=np.append(np.linalg.lstsq(np.array(A),np.array(B),rcond=None)[0],1).reshape(3,3)
    gx,gy=np.meshgrid(X,Y);w=h[2,0]*gx+h[2,1]*gy+1;u=(h[0,0]*gx+h[0,1]*gy+h[0,2])/w;v=(h[1,0]*gx+h[1,1]*gy+h[1,2])/w
    r=map_coordinates(im,[v-.5,u-.5],order=3,mode='nearest');bg=np.median(r[60:240],axis=0);t=np.poly1d(np.polyfit(X,np.percentile(r[60:240],70,axis=0),2))(X)
    r=(r-t);return r/abs(np.percentile(r[50:250],3))
if __name__=='__main__':
    G={'・モハ':['2','4','f48','f49','f50'],'サハ':['3','5','f51','f52'],'・クモハ':['6','f43'],'クロ':['f47']}
    rows=[]
    for g,l in G.items():
        R=[rectify(c) for c in l];np.save(S+f'refs/w/st_{list(G).index(g)}.npy',np.mean(R,axis=0));rows+=[np.mean(R,axis=0)]+R
    h=len(rows);C=Image.new('L',(len(X)//2*2+8,(h+1)//2*154))
    for i,r in enumerate(rows):C.paste(Image.fromarray(np.uint8(np.clip(150+r*120,0,255))).resize((len(X)//2,150)),((i%2)*(len(X)//2+8),i//2*154))
    d=ImageDraw.Draw(C)
    for i in range(h):
        for k in (-3.5,-2.5,-1.5,1.5,2.5):d.line([((i%2)*(len(X)//2+8)+(k*.1075+.46)*K/2,i//2*154),((i%2)*(len(X)//2+8)+(k*.1075+.46)*K/2,i//2*154+150)],fill=0)
    C.save(S+'shots/x.png');print(C.size)
