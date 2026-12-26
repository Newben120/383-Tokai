#!/bin/bash
# mt.sh TAG "key:car:photo:u0,v0,u1,v1[:gamma] ..." : photo over model for any solved camera
S=/tmp/claude-0/s/801663201691/scratchpad; cd /home/user/383-Tokai; D=$S/shots/$1; mkdir -p $D; C=($2)
for ((k=0;k<3;k++)); do s=""; for ((i=k;i<${#C[@]};i+=3)); do IFS=: read f c p b g <<<"${C[$i]}"; [[ ${#f} == 1 ]] && j=qa/phase25/F/cameras/a5-2026-car$f.json || { j=$S/refs/$f.cam.json; [[ $f == *.k ]] && j=$S/refs/$f.json; }; s="$s;$f|$c|$j|$b"; done; [ -n "$s" ] && (LOD0=${LOD0-1} TIME=${TIME:-day} MATCH="$s" WIDTH=${WIDTH:-1200} TWEAK="$TWEAK" timeout 110 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/match.mjs --out $D >/dev/null 2>&1) & done; wait
$S/venv/bin/python -I - $D "${C[@]}" <<'P'
import sys
from PIL import Image
S='/tmp/claude-0/s/801663201691/scratchpad';D=sys.argv[1];ims=[]
for q in sys.argv[2:]:
    f,c,p,b,*g=q.split(':');g=float(g[0]) if g else .7;b=list(map(int,b.split(',')))
    m=Image.open(f'{D}/{f}.png').convert('RGB');im=Image.open(f'{S}/refs/t/{p}.jpg').convert('RGB');k=im.width/1920
    ims+=[im.crop([int(v*k) for v in b]).resize(m.size,Image.LANCZOS).point(lambda v:min(255,int((v/255)**g*255))),m]
o=Image.new('RGB',(max(i.width for i in ims),sum(i.height+4 for i in ims)),(255,255,0));y=0
for i in ims:o.paste(i,(0,y));y+=i.height+4
o.save(D+'/sheet.png');print(o.size)
P
