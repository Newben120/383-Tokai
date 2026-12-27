"""Contact sheets of qa/phase3/F/views.mjs.  python3 -I viewsheet.py CAMS.json CAR OUT.webp COLS WIDTH DIR [DIR2]
With DIR2 every view is shown as a pair: DIR above (before), DIR2 below (after)."""
import json,sys
from PIL import Image,ImageDraw,ImageFont
cams,car,out,cols,w,*dirs=sys.argv[1:];cols,w=int(cols),int(w);V=json.load(open(cams))[car];h=w*3//4;cap=22
import glob
F=next(iter(sorted(glob.glob('/usr/share/fonts/**/*CJK*Regular*',recursive=True)+glob.glob('/usr/share/fonts/**/*ipag*.ttf',recursive=True)+glob.glob('/usr/share/fonts/**/*wqy*',recursive=True))),None)
font=ImageFont.truetype(F,15) if F else ImageFont.load_default();rows=-(-len(V)//cols);H=h*len(dirs)+cap+6
S=Image.new('RGB',(cols*(w+6)-6,rows*H),'#f4f3ee');d=ImageDraw.Draw(S)
for i,v in enumerate(V):
    x,y=(i%cols)*(w+6),(i//cols)*H;d.text((x+3,y+2),f'{car}号車　{v["label"]}',fill='#222',font=font)
    for k,D in enumerate(dirs):S.paste(Image.open(f'{D}/{car}-{v["id"]}.png').convert('RGB').resize((w,h),Image.LANCZOS),(x,y+cap+k*h))
S.save(out,quality=82,method=5)
