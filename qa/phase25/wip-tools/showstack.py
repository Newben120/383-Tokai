from design import *
from stack import *
W=['・モハ383-10','サハ383-5','・クモハ383-10','クロ383-7'];SETS=[['f48','f49','f50','4'],['f52','3','5'],['f43','6'],['f47']]
C=Image.new('RGB',(1840,4*3*150+0))
for i,(w,l) in enumerate(zip(W,SETS)):
    r=np.mean([rectify(c) for c in l],axis=0);n=1840
    L=letters(w);g=unary_union([affinity.translate(s,x,0) for ch,x,s in L]);px=affinity.affine_transform(g,[K,0,0,-K,.46*K,.075*K])
    m=gaussian_filter(raster(px,n,len(Y),1),(5,5));im=Image.fromarray(np.uint8(np.clip(150+r[:,:n]*120,0,255))).convert('RGB').resize((n,300))
    a=im.crop((0,0,1000,300)).resize((920,276));b=Image.fromarray(np.uint8(np.clip(150-m*140,0,255))).convert('RGB').crop((0,0,1000,300)).resize((920,276));o=im.copy();d=ImageDraw.Draw(o)
    for poly in (px.geoms if hasattr(px,'geoms') else [px]):
        for ring_ in [poly.exterior,*poly.interiors]:d.line([tuple(p) for p in ring_.coords],fill=(255,40,40),width=2)
    o=o.crop((0,0,1000,300)).resize((920,276));y=i*440;C.paste(a.resize((920,215)),(0,y));C.paste(b.resize((920,215)),(920,y));C.paste(o.resize((920,215)),(0,y+218))
C.save(S+'shots/x.png')
