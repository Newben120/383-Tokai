"""Linear picture + distance -> the photograph: station haze, lens blur and fringing, halation, film curve and grain."""
import sys,json,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../snow'))
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
from grade import load,grade
def finish(a,z,haze=.017,reach=80.,tint=(.80,.92,1.),soft=.65,ca=.00045,hal=.055,**kw):
    h,w=a.shape[:2];s=w/2536;z=np.minimum(z[...,:1],400.);k=1-np.exp(-np.maximum(z-9.,0)/reach);a=a*(1-.35*k)+haze*k*np.array(tint,'f4')
    a=np.stack([gaussian_filter(a[...,c],max(soft*s,.01)) for c in range(3)],-1)
    if ca: # red and blue focus at slightly different sizes toward the corners
        yy,xx=np.mgrid[0:h,0:w].astype('f4');cx,cy=(w-1)/2,(h-1)/2
        for c,g in((0,1+ca),(2,1-ca)):a[...,c]=map_coordinates(a[...,c],[(yy-cy)*g+cy,(xx-cx)*g+cx],order=1,mode='nearest')
    hi=np.minimum(np.maximum(a.mean(-1)-1.4,0),12.);a[...,0]+=hal*gaussian_filter(hi,16*s)*2.2;a[...,1]+=hal*gaussian_filter(hi,9*s)*.7 # light scattered back through the film base
    return grade(a,**kw)
if __name__=='__main__':
    p,o=sys.argv[1:3];kw=json.loads(sys.argv[3]) if len(sys.argv)>3 else {};im=Image.fromarray(finish(load(p+'.exr'),load(p+'_z.exr'),**kw));im.save(o,quality=95,subsampling=0) if o.endswith('jpg') else im.save(o)
