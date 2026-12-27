import sys
from PIL import Image,ImageDraw,ImageFont
# sheet.py out cols w h files...
out,cols,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);fs=sys.argv[5:]
rows=(len(fs)+cols-1)//cols;S=Image.new('RGB',(cols*w,rows*h),'black');d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGB');im.thumbnail((w,h));x,y=(i%cols)*w,(i//cols)*h;S.paste(im,(x,y));d.rectangle((x,y,x+130,y+14),fill='black');d.text((x+3,y+2),f.split('/')[-1],fill='yellow')
S.save(out,quality=92)
