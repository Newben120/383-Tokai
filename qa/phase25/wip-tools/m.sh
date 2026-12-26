#!/bin/bash
# m.sh TAG "no|photo|u0,v0,u1,v1;..." : photo over model for every region
S=/tmp/claude-0/s/801663201691/scratchpad; cd /home/user/383-Tokai; D=$S/shots/$1; mkdir -p $D; W=${WIDTH:-900}; IFS=';' read -ra V <<< "$2"; N=${JOBS:-3}
for ((k=0;k<N;k++)); do s=""; for ((i=k;i<${#V[@]};i+=N)); do IFS='|' read -r no ph box <<< "${V[i]}"; s="$s;m$i|$no|qa/phase25/F/cameras/${CAM:-a5-2026-car$no}.json|$box"; done; [ -n "$s" ] && (MATCH="$s" WIDTH=$W node qa/phase21/F/shoot.mjs --site ${SITE:-site} --js qa/phase25/F/match.mjs --out $D 2>&1 | grep -v "^m[0-9]*$") & done; wait
a=(); for i in "${!V[@]}"; do IFS='|' read -r no ph box <<< "${V[i]}"; a+=("$S/refs/t/$ph.jpg:$box:$D/m$i.png"); done
$S/venv/bin/python -I - $D/sheet.png $W ${COLS:-2} "${a[@]}" <<'P'
import sys
from PIL import Image
out,W,C=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);cells=[]
for a in sys.argv[4:]:
    p,b,m=a.split(':');im=Image.open(p).convert('RGB');k=im.width/1920;b=[float(v)*k for v in b.split(',')]
    m=Image.open(m).convert('RGB');c=im.crop([round(v) for v in b]).resize(m.size,Image.LANCZOS);o=Image.new('RGB',(m.width,m.height*2+4),(255,255,0));o.paste(c,(0,0));o.paste(m,(0,m.height+4));cells.append(o)
rows=[cells[i:i+C] for i in range(0,len(cells),C)];H=[max(c.height for c in r) for r in rows];o=Image.new('RGB',(C*W+(C-1)*8,sum(H)+8*(len(H)-1)));y=0
for r,h in zip(rows,H):
    for i,c in enumerate(r):o.paste(c,(i*(W+8),y))
    y+=h+8
o.save(out);print(o.size)
P
