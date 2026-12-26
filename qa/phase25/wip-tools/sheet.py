import sys
from PIL import Image,ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
ims=[]
for f in sys.argv[4:]:
    im=Image.open(f).convert('RGB');im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);ImageDraw.Draw(im).text((6,4),f.split('/')[-1],fill=(255,255,0));ims.append(im)
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
H=sum(max(i.height for i in r) for r in rows);o=Image.new('RGB',(cols*w,H));y=0
for r in rows:
    x=0
    for i in r:o.paste(i,(x,y));x+=w
    y+=max(i.height for i in r)
o.save(out)
