"""Draw falling rain over a finished linear picture: every drop is a short streak in its true perspective, hidden behind nearer things."""
import os,sys,json,numpy as np
from scipy.ndimage import gaussian_filter
def load(p):
    import bpy
    im=bpy.data.images.load(p);im.colorspace_settings.name='Linear Rec.709';w,h=im.size;a=np.empty(w*h*4,'f4');im.pixels.foreach_get(a);return a.reshape(h,w,4)[::-1,:,:3].astype('f4')
def rain(a,z,meta,n=60000,near=2.2,far=45.,power=.9,shutter=1/90.,fall=(4.2,6.8),wind=(.8,0.),gain=1.,lum=(.62,.70,.78),seed=1,size=(.0011,.0024),fog=.0,maxw=9.):
    h,w=a.shape[:2];r=np.random.default_rng(seed);k=meta['lens']/36*w;d=near+(far-near)*r.random(n)**(1/(1+power));u=r.uniform(-.06,1.06,n)*w;v=r.uniform(-.15,1.1,n)*h;D=r.uniform(*size,n);V=r.uniform(*fall,n)
    pan=(meta['pan'] or 0)/meta['d']*k # the camera turns: still drops sweep across at every distance
    L=np.stack([wind[0]*shutter*k/d+pan*r.uniform(.96,1.04,n),V*shutter*k/d],1);foc=meta['focus'];N=meta['fstop'];f=meta['lens']/1000;coc=np.abs(d-foc)/d*f*f/(N*(foc-f))/.036*w
    px=D*k/d;wd=np.minimum(np.sqrt(px**2+coc**2+max(.8,w/1900)**2),maxw*w/2880);ln=np.hypot(L[:,0],L[:,1]);al=np.clip(px/wd,0,1)*np.clip(D*22/(np.maximum(ln,1)*d/k),.02,.6)*gain*r.uniform(.4,1.3,n)
    acc=np.zeros(h*w,'f4');m=np.maximum(2,(ln/np.maximum(.8,wd*.5)).astype(int));order=np.argsort(wd);zf=z.ravel()
    lv=np.clip(np.round(np.log2(np.maximum(wd,1.))*2).astype(int),0,9)
    for q in range(10): # same-width streaks share one blur
        i=np.where(lv==q)[0]
        if not len(i):continue
        c=np.zeros(h*w,'f4')
        for j in np.array_split(i,max(1,int(m[i].sum()/4e6))):
            mm=m[j];t=np.arange(mm.sum())-np.repeat(np.cumsum(mm)-mm,mm);t=(t+.5)/np.repeat(mm,mm);x=np.repeat(u[j],mm)+(t-.5)*np.repeat(L[j,0],mm);y=np.repeat(v[j],mm)+(t-.5)*np.repeat(L[j,1],mm);W=np.repeat(al[j]*ln[j]/mm,mm)*np.minimum(1,np.minimum(t,1-t)*6);dz=np.repeat(d[j],mm)
            x0=np.floor(x-.5).astype(int);y0=np.floor(y-.5).astype(int);fx=x-.5-x0;fy=y-.5-y0
            for ax,ay,ww in((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):
                X=x0+ax;Y=y0+ay;g=(X>=0)&(X<w)&(Y>=0)&(Y<h);I=(Y[g]*w+X[g]);vis=zf[I]>dz[g];c+=np.bincount(I[vis],weights=(W[g]*ww[g])[vis],minlength=h*w).astype('f4')
        sg=2**(q/2)*.40;c=c.reshape(h,w);acc+=(gaussian_filter(c,sg) if sg>.45 else c).ravel()
    A=np.clip(acc.reshape(h,w,1),0,.75);loc=gaussian_filter(np.minimum(a,3.),(40*w/2880,40*w/2880,0));col=np.array(lum,'f4')*.75+loc*.6
    if fog:zz=np.minimum(z,400.)[...,None];T=np.exp(-zz*fog);a=a*T+np.array(lum,'f4')*(1-T)*.8
    return a*(1-A)+col*A
if __name__=='__main__':
    from PIL import Image
    p,out,rk,gk=sys.argv[1:5];sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../snow'));from grade import grade
    a=load(p+'.exr');z=load(p+'_z.exr')[...,0];a=rain(a,z,json.load(open(p+'.json')),**json.loads(rk));im=Image.fromarray(grade(a,**json.loads(gk)));im.save(out,quality=95,subsampling=0) if out.endswith('jpg') else im.save(out)
