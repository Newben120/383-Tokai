#!/bin/bash
# ul.sh TAG "keys" : left side underfloor, photo over model. keys f47:1 f50:2 f52:3 f49:4 f51:5 f43.k? (f43:6)
S=/tmp/claude-0/s/801663201691/scratchpad; cd /home/user/383-Tokai; D=$S/shots/$1; mkdir -p $D
C=(${2:-f47:1 f50:2 f52:3 f49:4}); V0=${V0:-850}; V1=${V1:-1200}; U0=${U0:-0}; U1=${U1:-1920}
for ((k=0;k<3;k++)); do s=""; for ((i=k;i<${#C[@]};i+=3)); do IFS=: read f c <<<"${C[$i]}"; s="$s;$f|$c|$S/refs/$f.cam.json|$U0,$V0,$U1,$V1"; done; [ -n "$s" ] && (LOD0=1 TIME=${TIME:-day} MATCH="$s" WIDTH=${WIDTH:-1920} TWEAK="$TWEAK" timeout 110 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/match.mjs --out $D 2>&1 | grep -v "^f[0-9]*$") & done; wait
$S/venv/bin/python -I - $D $U0 $U1 $V0 $V1 "${C[@]}" <<'P'
import sys
from PIL import Image
S='/tmp/claude-0/s/801663201691/scratchpad';D=sys.argv[1];u0,u1,v0,v1=map(int,sys.argv[2:6]);g=lambda v:min(255,int((v/255)**.5*255));ims=[]
for q in sys.argv[6:]:
    f,c=q.split(':');m=Image.open(f'{D}/{f}.png').convert('RGB');p=Image.open(f'{S}/refs/t/{f[1:3]}.jpg').convert('RGB').crop((u0,v0,u1,v1)).resize(m.size,3).point(g);ims+=[p,m.point(lambda v:min(255,int((v/255)**.7*255)))]
o=Image.new('RGB',(ims[0].width,sum(i.height+4 for i in ims)),(255,255,0));y=0
for i in ims:o.paste(i,(0,y));y+=i.height+4
o.save(D+'/sheet.png');print(o.size)
P
