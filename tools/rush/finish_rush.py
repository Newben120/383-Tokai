"""Linear picture + distance -> the photograph: rain-grey distance, sheets of rain, every drop, then the film."""
import os,sys,json
sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in('../snow','../rain')]
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,zoom
from rainfall import load,rain
from grade import grade
def sheets(h,w,seed,slant=.10):
    """Uneven curtains of rain: soft noise drawn out along the fall."""
    r=np.random.default_rng(seed);a=0
    for k,(sx,sy) in enumerate(((60,14),(150,26),(380,60))):
        n=zoom(r.normal(0,1,(h//sy//6+4,w//(w//sx)+4)),(6,1),order=1);n=np.asarray(Image.fromarray(gaussian_filter(n,(2.2,.55)).astype('f4')).resize((w,h),Image.BICUBIC));a=a+n/n.std()*(.5,.35,.25)[k]
    yy,xx=np.mgrid[0:h,0:w].astype('f4');i=np.clip(xx+slant*yy,0,w-1).astype(int);return a[yy.astype(int),i]
def photo(a,z,meta,air=.0052,near=30.,col=(.40,.47,.54),curtain=.22,layers=None,seed=3,box=None,full=None,**gr):
    h,w=a.shape[:2];Z=np.minimum(z,1400.);C=np.array(col,'f4');cu=sheets(*(full[::-1] if full else (h,w)),seed)
    if box is not None:cu=cu[int(box[2]*full[1]):,int(box[0]*full[0]):][:h,:w];cu=np.pad(cu,((0,h-cu.shape[0]),(0,w-cu.shape[1])),'edge')
    k=1-np.exp(-np.maximum(Z-near,0)*air*np.clip(1+curtain*cu,.3,2.));k=k[...,None];gl=gaussian_filter(np.minimum(a,12.),(46*w/2880,46*w/2880,0)) # lamps light the rain round them
    a=a*(1-k)+k*(C*.82+gl*.22)
    for i,q in enumerate(layers or []):a=rain(a,z,meta,seed=seed+i,**q)
    return grade(a,**gr)
if __name__=='__main__':
    p,o,g=sys.argv[1:4];kw=json.loads(open(g).read());full=tuple(map(int,sys.argv[4].split('x'))) if len(sys.argv)>4 else None;bx=tuple(map(float,sys.argv[5].split(','))) if len(sys.argv)>5 and sys.argv[5] else None;meta=json.load(open(p+'.json'))
    a=load(p+'.exr');z=load(p+'_z.exr')[...,0]
    if bx: # a crop: same rain per area as the whole picture
        meta['lens']*=full[0]/a.shape[1]
        for q in kw.get('layers',[]):q['n']=int(q['n']*a.shape[0]*a.shape[1]/full[0]/full[1])
    im=Image.fromarray(photo(a,z,meta,box=bx,full=full,**kw));im.save(o,quality=97,subsampling=0) if o.endswith('jpg') else im.save(o)
