from design import *
# final forms, millimetres, x to the right, y down from the middle height of the figures
import sys
from glyf import *
def four(st=ST):
    sx,by,ax=7.6,34.2,-16.2;tv,th=face.TV*st,face.TH*st;T,F=face.TOP,face.FOOT
    g=soft([pen(np.array([[sx,T],[sx,F]]),tv*.97,tv*.97),pen(np.array([[-19.8,by],[19.8,by]]),th*1.04,th*1.04),pen(np.array([[sx-3.4,T],[ax,by]]),tv*.86,th*1.12)],.9)
    return affinity.scale(affinity.translate(face.norm(g.intersection(Polygon([(-20,T),(20,T),(20,F),(-20,F)])),0),0,-.5),.083,.097,origin=(0,0))
out={}
for ch in '01348モハサクロ-・':
    g=four() if ch=='4' else shape_of(ch,*SCALE[ch],ST);g=affinity.scale(g,1000,-1000,origin=(0,0)).simplify(.07);ps=g.geoms if hasattr(g,'geoms') else [g];d=''
    for p in ps:
        for r in [p.exterior,*p.interiors]:
            c=np.round(np.array(r.coords)[:-1],1);d+='M'+'L'.join(f'{x:g} {y:g}' for x,y in c)+'Z'
    out[ch]=d;b=g.bounds;print(ch,len(d),np.round(b,1).tolist(),'n',sum(len(p.exterior.coords) for p in ps))
json.dump(out,open(S+'refs/w/number-face.json','w'),ensure_ascii=False)
