# crop.py OUT WIDTH  img:x0,y0,x1,y1(fractions of 1920-wide coords) ...
import sys
from PIL import Image,ImageOps
out,w=sys.argv[1],int(sys.argv[2]);ims=[]
for a in sys.argv[3:]:
    p,b=a.rsplit(':',1);im=Image.open(p).convert('RGB');k=im.width/1920;b=[float(v)*k for v in b.split(',')]
    c=im.crop([int(v) for v in b]);ims.append(c.resize((w,round(c.height*w/c.width)),Image.LANCZOS))
h=max(i.height for i in ims);o=Image.new('RGB',(w*len(ims)+6*(len(ims)-1),h))
for k,i in enumerate(ims):o.paste(i,(k*(w+6),0))
o.save(out);print(o.size)
