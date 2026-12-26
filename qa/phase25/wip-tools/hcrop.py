import sys
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/801663201691/scratchpad/'
f,x0,y0,x1,y1,w=sys.argv[1],*map(int,sys.argv[2:7]);im=Image.open(f).convert('RGB').crop((x0,y0,x1,y1));k=w/(x1-x0);im=im.resize((w,int((y1-y0)*k)));d=ImageDraw.Draw(im)
st=int(sys.argv[7]) if len(sys.argv)>7 else 100
for v in range((x0//st+1)*st,x1,st):d.line([((v-x0)*k,0),((v-x0)*k,8)],fill=(255,0,255));d.text(((v-x0)*k+2,0),str(v),fill=(255,0,255))
for v in range((y0//st+1)*st,y1,st):d.line([(0,(v-y0)*k),(8,(v-y0)*k)],fill=(255,0,255));d.text((10,(v-y0)*k-6),str(v),fill=(255,0,255))
im.save(S+'shots/x.png');print(im.size)
