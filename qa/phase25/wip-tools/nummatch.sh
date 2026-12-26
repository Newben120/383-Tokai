#!/bin/bash
cd /home/user/383-Tokai; S=/tmp/claude-0/s/801663201691/scratchpad
TIME=morning LOD0=1 WIDTH=720 MATCH="$(cat $S/refs/w/match.txt)" timeout 175 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/match.mjs --out $S/shots/num | tail -1
$S/venv/bin/python -I - <<'P'
import json
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/801663201691/scratchpad/';J=json.load(open(S+'refs/w/boxes.json'))
c=Image.new('RGB',(3*640,4*350))
for i,(k,n,a,b,d,e) in enumerate(J):
    p=Image.open(S+f'refs/t/{n}.jpg').convert('RGB').crop((a,b,d,e)).resize((320,171),3).resize((320,171));m=Image.open(S+f'shots/num/{k}.png').convert('RGB').resize((90,48),4).resize((320,171),3);m2=Image.open(S+f'shots/num/{k}.png').convert('RGB').resize((320,171),1)
    x,y=(i%3)*640,(i//3)*350
    c.paste(p,(x,y));c.paste(m,(x,y+172));c.paste(m2,(x+320,y+172));ImageDraw.Draw(c).text((x+330,y+10),f'{k} photo {n} / model same px / model',fill='white',font_size=16)
    dr=ImageDraw.Draw(c)
    for g in range(0,320,40):dr.line([(x+g,y),(x+g,y+343)],fill=(255,0,0,),width=1)
c.save(S+'shots/x.png')
P
