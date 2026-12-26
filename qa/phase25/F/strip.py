"""Join the six true-side renders (same camera for each car) into one picture of the whole set.
   python3 qa/phase25/F/strip.py DIR_WITH_PNG_OR_WEBP OUT.webp [WIDTH]"""
import math,sys
from pathlib import Path
from PIL import Image
D,O=Path(sys.argv[1]),sys.argv[2];W=int(sys.argv[3]) if len(sys.argv)>3 else 3600
# coupling planes of each car in its own frame (metres): lower end, upper end
E={1:(-10.8575,11.36),2:(-10.65,10.65),3:(-10.65,10.65),4:(-10.65,10.65),5:(-10.65,10.65),6:(-10.80,10.60)}
def car(n,s):
    f=next(p for p in (D/f'side{n}-{s}.png',D/f'side{n}-{s}.webp') if p.exists());im=Image.open(f).convert('RGB')
    k=im.height/(2*(60-1.38)*math.tan(math.radians(5.7/2)));px=lambda x:im.width/2+(x-.1)*k*(1 if s=='right' else -1)
    a,b=sorted(map(px,E[n]));return im.crop((round(a),0,round(b),im.height))
rows=[]
for s,order in (('left',[1,2,3,4,5,6]),('right',[6,5,4,3,2,1])):
    for three in (order[:3],order[3:]):
        c=[car(n,s) for n in three];r=Image.new('RGB',(sum(i.width for i in c),c[0].height));x=0
        for i in c:r.paste(i,(x,0));x+=i.width
        rows.append(r)
w=max(r.width for r in rows);out=Image.new('RGB',(w,sum(r.height for r in rows)),(160,178,190))
y=0
for r in rows:out.paste(r,(0,y));y+=r.height
out.resize((W,round(out.height*W/w)),Image.LANCZOS).save(O,quality=86)
