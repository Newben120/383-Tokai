#!/bin/bash
# uf.sh TAG "car..." : right side running gear, photo over model for each car, 1920 px wide
S=/tmp/claude-0/s/801663201691/scratchpad; cd /home/user/383-Tokai; D=$S/shots/$1; mkdir -p $D; C=(${2:-1 2 3 4 5 6}); declare -A B=([1]=860 [2]=880 [3]=860 [4]=860 [5]=860 [6]=860)
for ((k=0;k<3;k++)); do s=""; for ((i=k;i<${#C[@]};i+=3)); do c=${C[$i]}; s="$s;m$c|$c|qa/phase25/F/cameras/a5-2026-car$c.json|${U0:-0},${B[$c]},${U1:-1920},$((B[$c]+300))"; done; [ -n "$s" ] && (LOD0=1 TIME=${TIME:-evening} MATCH="$s" WIDTH=${WIDTH:-1920} TWEAK="${TWEAK}" timeout 110 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/match.mjs --out $D 2>&1 | grep -v "^m[0-9]$") & done; wait
U0=${U0:-0} U1=${U1:-1920} $S/venv/bin/python -I - $D "${C[@]}" <<'P'
import sys,os
from PIL import Image
S='/tmp/claude-0/s/801663201691/scratchpad';D=sys.argv[1];P={'1':'34','2':'36','3':'38','4':'35','5':'37','6':'33'};B={'2':880}
u0,u1=int(os.environ['U0']),int(os.environ['U1']);g=lambda v:min(255,int((v/255)**.62*255));ims=[]
for c in sys.argv[2:]:
    m=Image.open(f'{D}/m{c}.png').convert('RGB');b=B.get(c,860);p=Image.open(f'{S}/refs/t/{P[c]}.jpg').convert('RGB').crop((u0,b,u1,b+300)).resize(m.size,Image.LANCZOS).point(g);ims+=[p,m]
o=Image.new('RGB',(ims[0].width,sum(i.height+4 for i in ims)),(255,255,0));y=0
for i in ims:o.paste(i,(0,y));y+=i.height+4
o.save(D+'/sheet.png');print(o.size)
P
