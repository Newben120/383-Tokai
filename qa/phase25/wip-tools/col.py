# col.py TAG key:car:photo ... : linear colours of body rows in the photograph and in the render TAG (same camera), relative to the orange band
import sys,numpy as np;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
from prj import pr
from PIL import Image
S='/tmp/claude-0/s/801663201691/scratchpad/'
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
rows=[('roof shoulder',3.20,1.19),('eave panel',3.00,1.36),('upper panel',2.83,1.395),('glass',2.25,1.41),('band at sill',1.79,1.424),('orange',1.64,1.424),('steel 1.40',1.40,1.40),('steel 1.20',1.20,1.355),('steel 1.05',1.05,1.33),('skirt .92',.92,1.30),('boxes .75',.75,1.09),('boxes .60',.60,1.09),('boxes .45',.45,1.09)]
tag=sys.argv[1]
for q in sys.argv[2:]:
    k,c,p=q.split(':');side=1 if len(k)==1 else -1
    A=[lin(np.asarray(Image.open(S+f'refs/t/{p}.jpg').convert('RGB'))/255.),lin(np.asarray(Image.open(S+f'shots/{tag}/{k}.png').convert('RGB'))/255.)]
    R=[]
    for n,y,z in rows:
        v=[[],[]]
        for x in np.arange(-6,6.01,.05):
            u=pr(k,[x,y,z*side])
            for i in (0,1):
                s=A[i].shape[1]/1920;a,b=int(u[0]*s),int(u[1]*s)
                if 2<a<A[i].shape[1]-3 and 2<b<A[i].shape[0]-3:v[i].append(A[i][b-1:b+2,a-1:a+2].reshape(-1,3).mean(0))
        R.append([np.median(np.array(t),0) if len(t)>8 else np.full(3,np.nan) for t in v])
    o=[r[1] for r in zip(rows,R) if r[0][0]=='orange'][0];L=np.array([.2126,.7152,.0722]);ref=[o[i]@L for i in (0,1)]
    print(q,'orange',[(np.array(o[i])).round(3).tolist() for i in (0,1)])
    for (n,y,z),r in zip(rows,R):
        f=lambda t,e:f'{t@L/e:5.2f} r/b {t[0]/max(t[2],1e-4):4.2f} g/avg {t[1]/max(t.mean(),1e-4):4.2f}'
        print(f'  {n:14s} photo {f(r[0],ref[0])}   model {f(r[1],ref[1])}   ratio {(r[1]@L/ref[1])/(r[0]@L/ref[0]):4.2f}')
