# grid.py IMG x0 y0 x1 y1 OUT [scale] [step] : crop with pixel rulers (coordinates of the full picture)
import sys
from PIL import Image,ImageDraw
f,x0,y0,x1,y1,out=sys.argv[1],*map(int,sys.argv[2:6]),sys.argv[6];k=float(sys.argv[7]) if len(sys.argv)>7 else 3;s=int(sys.argv[8]) if len(sys.argv)>8 else 20
im=Image.open(f).convert('RGB').crop((x0,y0,x1,y1));im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS);d=ImageDraw.Draw(im,'RGBA')
for x in range(-(-x0//s)*s,x1,s):d.line([((x-x0)*k,0),((x-x0)*k,im.height)],fill=(255,255,0,110 if x%(5*s) else 230));d.text(((x-x0)*k+2,2),str(x),fill=(0,255,255)) if x%(2*s)==0 else 0
for y in range(-(-y0//s)*s,y1,s):d.line([(0,(y-y0)*k),(im.width,(y-y0)*k)],fill=(255,255,0,110 if y%(5*s) else 230));d.text((2,(y-y0)*k+1),str(y),fill=(0,255,255)) if y%(2*s)==0 else 0
im.save(out)
