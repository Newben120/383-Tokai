#!/bin/bash
# ov1.sh "a5,a9 s2,s7"  each word is one parallel render job
P=/tmp/claude-0/s/271313613283/scratchpad; cd /home/user/383-Tokai
for g in $1; do ( CAMS=$P/cams1f.json ONLY=$g node qa/phase21/F/shoot.mjs --js qa/phase21/R/overlay.mjs --out $P/n1 --size 960x720 > $P/n1/log-$g 2>&1; grep -m1 -A3 Error $P/n1/log-$g ) & done; wait
cd $P; venv/bin/python - $(echo "$1"|tr ', ' '  ') <<'Y'
import cv2,numpy as np,sys
B=dict(a5=(900,330,1810,1110),a9=(0,60,1600,1440),a7=(1060,320,1790,1090),s7=(80,470,900,1110),a8=(180,280,1660,1230),h9=(850,440,1370,1040),s2=(190,150,1500,1280))
for k in sys.argv[1:]:
    p=cv2.imread('u1-%s.png'%k);m=cv2.imread('n1/%s.png'%k);x0,y0,x1,y1=B[k];p=p[y0:y1,x0:x1];m=m[y0:y1,x0:x1];z=1280/(x1-x0)
    p,m=[cv2.resize(q,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC) for q in(p,m)]
    e=cv2.Canny(cv2.GaussianBlur(m,(5,5),0),24,60);o=p.copy();o[e>0]=(255,255,0);cv2.imwrite('n1/ov-%s.png'%k,np.hstack([o,m]));cv2.imwrite('n1/pm-%s.png'%k,np.hstack([p,m]))
Y
