"""Linear picture + distance and sky -> the photograph: valley haze, stars, then the station's lens and film."""
import os,sys,json
sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in('../station','../snow')]
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from finish import finish
from grade import load
def stars(h,w,n,seed,gain,box):
    """Many faint, few bright; slightly different colours."""
    r=np.random.default_rng(seed);s=w/2880;a=np.zeros((h,w,3),'f4');k=int(n);x=r.random(k)*w;y=r.random(k)*h;m=gain*np.minimum((1-r.random(k))**-.85*.028,2.2);t=r.normal(0,1,k);c=np.stack([1+.22*t,1+.02*t,1-.20*t],1);sg=np.maximum(.62*s*(1+.35*np.minimum(m,1.5)),.42)
    x0,x1,y0,y1=box
    for i in range(k):
        q=int(4*sg[i]+2);xi,yi=int(x[i]),int(y[i]);A,B,C_,D=max(yi-q,0),min(yi+q+1,h),max(xi-q,0),min(xi+q+1,w);yy,xx=np.mgrid[A:B,C_:D];a[A:B,C_:D]+=(m[i]*np.exp(-((xx-x[i])**2+(yy-y[i])**2)/(2*sg[i]**2)))[...,None]*c[i]
    return a[int(y0*h):int(y0*h)+int(round((y1-y0)*h)),int(x0*w):int(x0*w)+int(round((x1-x0)*w))]
def night(a,z,full=None,box=(0,1,0,1),n=1700,seed=4,gain=.5,mist=.0035,reach=230.,tint=(.62,.80,1.12),fade=.30,**kw):
    h,w=a.shape[:2];W,H=full or (w,h);sky=np.clip(z[...,1:2],0,1);d=np.where(sky[...,0]>.98,1e4,z[...,0]/np.maximum(1-sky[...,0],.02)*1000)[...,None];k=1-np.exp(-np.maximum(d-25,0)/reach);a=a*(1-.30*k*(1-sky))+mist*k*(1-sky)*np.array(tint,'f4')
    st=stars(H,W,n,seed,gain,box)[:h,:w];st=np.pad(st,((0,h-st.shape[0]),(0,w-st.shape[1]),(0,0)));lift=np.clip(((fade+.12)-(np.arange(h)/h*(box[3]-box[2])+box[2]))/.25,.25,1)[:,None,None];a=a+st*sky**2*lift
    return finish(a,np.zeros_like(z),haze=0.,**kw)
if __name__=='__main__':
    p,o=sys.argv[1:3];kw=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
    if len(sys.argv)>4:kw['full']=tuple(map(int,sys.argv[4].split('x')))
    if len(sys.argv)>5 and sys.argv[5]:kw['box']=tuple(map(float,sys.argv[5].split(',')))
    im=Image.fromarray(night(load(p+'.exr').copy(),load(p+'_z.exr'),**kw));im.save(o,quality=95,subsampling=0) if o.endswith('jpg') else im.save(o)
