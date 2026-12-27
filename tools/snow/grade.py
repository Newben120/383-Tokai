"""Linear EXR -> finished picture: glare, filmic curve, split tone, vignette, grain."""
import sys,numpy as np,json
from scipy.ndimage import gaussian_filter,zoom
from PIL import Image
def load(p):
    import bpy
    im=bpy.data.images.load(p);im.colorspace_settings.name='Non-Color' if False else im.colorspace_settings.name;w,h=im.size;a=np.empty(w*h*4,'f4');im.pixels.foreach_get(a);return a.reshape(h,w,4)[::-1,:,:3].astype('f4')
def curve(x,toe=.0,con=1.,white=5.5):
    # Hable-type shoulder with adjustable contrast around mid grey
    x=np.maximum(x,0);g=.18;x=g*(x/g)**con;A,B,C,D,E,F=.22,.30,.10,.20,.012,.30;f=lambda v:((v*(A*v+C*B)+D*E)/(v*(A*v+B)+D*F))-E/F;return np.clip(f(x*2.)/f(white),0,1)
def grade(a,ex=1.,con=1.12,sat=1.12,bloom=.09,thr=1.6,streak=.05,shadow=(.93,1.0,1.10),high=(1.05,1.0,.93),vig=.32,grain=.013,white=5.5,seed=1,orange=1.0,wb=(1,1,1),bars=False,sharp=.35):
    h,w=a.shape[:2];a=np.nan_to_num(a,posinf=60)*np.array(wb,'f4')*ex;s=w/2560.
    if sharp:lum=a.mean(-1,keepdims=True);bl=gaussian_filter(lum,(1.1*max(s,.5),)*2+(0,));a=np.maximum(a*(1+sharp*np.clip((lum-bl)/(bl+.05),-.4,.4)),0)
    hi=np.minimum(np.maximum(a-thr,0),24.)
    q=4 if w>1600 else 2;sm=hi[:h//q*q,:w//q*q].reshape(h//q,q,w//q,q,3).mean((1,3))
    gl=sum(k*gaussian_filter(sm,(r*s/q*1.,r*s/q*1.,0)) for r,k in((10,.42),(34,.32),(110,.26)))
    st=gaussian_filter(np.maximum(sm-3.,0),(1.2*s*2/q,150*s/q,0))*np.array([.75,.9,1.15],'f4')
    up=lambda v:np.stack([np.asarray(Image.fromarray(v[...,c]).resize((w,h),Image.BICUBIC)) for c in range(3)],-1)
    a=a+bloom*4*up(gl)+streak*14*up(st)
    L=(a*[.2126,.7152,.0722]).sum(-1,keepdims=True)
    y=curve(a,con=con,white=white);l=(y*[.2126,.7152,.0722]).sum(-1,keepdims=True)
    y=l+(y-l)*sat
    t=np.clip(l,0,1);sh=np.array(shadow,'f4');hg=np.array(high,'f4');y=y*(sh*(1-t)**1.6+hg*(1-(1-t)**1.6))
    yy,xx=np.mgrid[0:h,0:w];r=((xx/w-.5)**2*1.15+(yy/h-.5)**2*.95)**.5/.70;y=y*(1-vig*np.clip(r,0,1.3)**2.6)[...,None]
    y=np.clip(y,0,1);y=np.where(y<=.0031308,12.92*y,1.055*y**(1/2.4)-.055)
    g=np.random.default_rng(seed).normal(0,1,(h,w)).astype('f4');g=gaussian_filter(g,.55*max(s,.6));g/=g.std();y=y+(grain*g*(1-.45*np.abs(2*l[...,0]-1)))[...,None]
    return (np.clip(y,0,1)*255+.5).astype('u1')
if __name__=='__main__':
    p=sys.argv[1];o=sys.argv[2];kw=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
    im=Image.fromarray(grade(load(p),**kw));im.save(o,quality=95,subsampling=0) if o.endswith('jpg') else im.save(o)
