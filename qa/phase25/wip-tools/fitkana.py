from fit383 import *
from stack import rectify,RIB,P,N
import face,shapely
WORD={'2':'・モハ383-5','4':'・モハ383-105','f48':'・モハ383-10','f49':'・モハ383-107','f50':'・モハ383-7','3':'サハ383-5','5':'サハ383-105','f51':'サハ383-110','f52':'サハ383-7','6':'・クモハ383-5','f43':'・クモハ383-10','f47':'クロ383-7'}
X0={'・':-.42,'モ':-.32,'ハ':-.214,'サ':-.32,'ク':-.43,'ロ':-.214,'-':.193,'1':.255,'0':.335}
def shape_of(ch,w,h,st):
    if ch in '・-':
        n=np.linspace(0,2*np.pi,40)[:-1]
        if ch=='・':return Polygon(np.c_[np.cos(n)*w/2,np.sin(n)*h/2])
        r=min(w,h)*.3;return Polygon([(-w/2+r,-h/2+r),(w/2-r,-h/2+r),(w/2-r,h/2-r),(-w/2+r,h/2-r)]).buffer(r)
    g=face.glyph(ch,st);a,b,c,d=g.bounds;g=affinity.translate(g,-(a+c)/2,-(b+d)/2);return affinity.scale(g,w,h,origin=(0,0))
out={}
import sys
for c,word in WORD.items():
    if len(sys.argv)>1 and c not in sys.argv[1:]:continue
    s,q=P[c];im=np.asarray(Image.open(S+f'refs/t/{N[c]}.jpg').convert('L')).astype(float);a,b=RIB[c];k=(b-a)/.1825;x0,y0=q[0],q[1]
    def proj(g):return shapely.transform(g,lambda p:np.array([pr(c,(x0+s*x,y0+k*y,s*zf(y0+k*y))) for x,y in p]))
    def render(g,box,bl):
        u0,v0,u1,v1=box;return gaussian_filter(raster(affinity.translate(proj(g),-u0,-v0),u1-u0,v1-v0,6),bl)
    def box(x,w,h):
        uv=np.array([pr(c,(x0+s*(x+i),y0+k*j,s*zf(y0+k*j))) for i in(-w,w) for j in(-h,h)]);return (*np.floor(uv.min(0)).astype(int),*np.ceil(uv.max(0)).astype(int))
    fig=unary_union([affinity.translate(affinity.scale(face.make(ch,1.04,1.04),W0,H0,origin=(0,0)),o*P0,-H0/2) for ch,o in zip('383',(-1,0,1))]) if False else unary_union([affinity.translate(shape_of(ch,.083 if ch!='1' else .02,.097,1.04),o*.1075,0) for ch,o in zip('383',(-1,0,1))])
    B=box(0,.17,.06);u0,v0,u1,v1=B;ph=im[v0:v1,u0:u1]
    bl=min((.3,.4,.5,.6,.7),key=lambda t:(lambda m:np.linalg.lstsq(np.c_[m.ravel(),np.ones(m.size)],ph.ravel(),rcond=None)[1][0])(render(fig,B,t)))
    m=render(fig,B,bl);C=np.linalg.lstsq(np.c_[m.ravel(),np.ones(m.size)],ph.ravel(),rcond=None)[0];out[c]={}
    for ch in word:
        if ch in '3857' or ch in out[c]:continue
        w0,h0={'・':(.026,.026),'-':(.032,.014),'1':(.0175,.097),'0':(.083,.097),'モ':(.085,.066),'ハ':(.088,.058),'サ':(.083,.066),'ク':(.078,.068),'ロ':(.084,.060)}[ch]
        X=X0[ch]
        if ch=='・' and 'ク' in word:X=-.53
        if ch=='ク' and 'ロ' in word:X=-.32
        B=box(X,w0/2+.012,h0/2+.016);u0,v0,u1,v1=B;ph=im[v0:v1,u0:u1]
        free=ch in '・-'
        def res(t):
            t=[(t[0]-1)*.1,(t[1]-1)*.1,t[2],t[3]]
            g=affinity.translate(shape_of(ch,w0*t[2],h0*t[3],1.04),X+t[0],t[1]);m=render(g,B,bl)*C[0];e=ph-m;gy,gx=np.mgrid[:e.shape[0],:e.shape[1]];A=np.c_[gx.ravel(),gy.ravel(),np.ones(e.size)];e=e.ravel()-A@np.linalg.lstsq(A,e.ravel(),rcond=None)[0]
            return np.concatenate([e/ph.std(),[(t[0])/.02,t[1]/.02,(t[2]-1)/.25,(t[3]-1)/.25]])
        best=None
        for dx in(-.012,0,.012):
            r=least_squares(res,[1+dx/.1,1,1,1],diff_step=[.03,.03,.04,.04],x_scale=[.1,.1,.1,.1],max_nfev=12)
            r.x_abs=r.x
            if best is None or r.cost<best.cost:best=r
        t=best.x;e=res(t)[:-4];t=[(t[0]-1)*.1,(t[1]-1)*.1,t[2],t[3]];out[c][ch]=[X+t[0],t[1],w0*t[2],h0*t[3],1-(e**2).mean()]
    print(c,word,'blur',bl,{a:np.round(b,3).tolist() for a,b in out[c].items()},flush=True)
json.dump(out,open(S+'refs/w/kana383_'+'_'.join(sys.argv[1:])+'.json','w'))
