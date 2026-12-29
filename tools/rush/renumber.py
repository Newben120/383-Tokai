"""The outbound set cannot be A4 as well: repaint its car numbers as A8, using the digit 8 already on the transfer sheet."""
import numpy as np
from scipy.ndimage import zoom
# (box of an 8, box of the 4 it replaces): x0,x1,y0,y1 on the 2048 x 1024 sheet, row 0 at the bottom of the texture
E8=(351,419,23,99);JOBS=[((351,419,23,99),(571,639,23,99)),((388,456,156,232),(608,676,156,232)),((353,421,289,365),(573,641,289,365)),((324,392,422,498),(672,739,422,498)),((290,357,555,631),(637,705,555,631)),((425,493,688,764),(645,713,688,764)),(E8,(1445,1541,725,854)),(E8,(1527,1570,890,949))]
def renumber(px):
    assert px.shape[:2]==(1024,2048);a=px[...,3];out=px.copy()
    for s,d in JOBS:
        g=a[s[2]-2:s[3]+2,s[0]-2:s[1]+2];w,h=d[1]-d[0]+4,d[3]-d[2]+4;assert g.max()>.9 and a[d[2]:d[3],d[0]:d[1]].max()>.9;k=px[d[2]:d[3],d[0]:d[1]];ink=k[k[...,3]>.95][:,:3].mean(0);g=np.clip(zoom(g,(h/g.shape[0],w/g.shape[1]),order=1),0,1)[:h,:w]
        R=out[d[2]-2:d[3]+2,d[0]-2:d[1]+2];R[...,:3]=ink;R[...,3]=0;R[:g.shape[0],:g.shape[1],3]=g
    return out
def repaint(objs):
    """Give the objects of one formation its own transfer sheets."""
    import bpy
    done={}
    for o in objs:
        for sl in getattr(o,'material_slots',[]):
            m=sl.material
            if not m or not m.name.startswith('A/decal'):continue
            for q in m.node_tree.nodes:
                if q.type=='TEX_IMAGE' and q.image and tuple(q.image.size)==(2048,1024):
                    k=q.image.name
                    if k.endswith('A8'):continue
                    if k not in done:
                        im=q.image;a=np.empty(2048*1024*4,'f4');im.pixels.foreach_get(a);n=bpy.data.images.new(k+'A8',2048,1024,alpha=True);n.colorspace_settings.name=im.colorspace_settings.name;n.alpha_mode=im.alpha_mode;n.pixels.foreach_set(renumber(a.reshape(1024,2048,4)).ravel());n.pack();done[k]=n
                    q.image=done[k]
    return len(done)
