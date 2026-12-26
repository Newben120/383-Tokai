from fit383 import *
import face
def shape_of(ch,w,h,st):
    if ch in '・-':
        n=np.linspace(0,2*np.pi,40)[:-1]
        if ch=='・':return Polygon(np.c_[np.cos(n)*w/2,np.sin(n)*h/2])
        r=min(w,h)*.3;return Polygon([(-w/2+r,-h/2+r),(w/2-r,-h/2+r),(w/2-r,h/2-r),(-w/2+r,h/2-r)]).buffer(r)
    g=face.glyph(ch,st);a,b,c,d=g.bounds;g=affinity.translate(g,-(a+c)/2,-(b+d)/2);return affinity.scale(g,w,h,origin=(0,0))
