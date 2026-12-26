#!/bin/bash
# Before/after picture set of Phase 2.5 (same cameras for both versions), written as webp.
#   PY=python3 TMP=/tmp/gal qa/phase25/F/gallery.sh SITE_DIR OUT_DIR [sides]     (needs Pillow)
# Phase 2.1 for comparison: git worktree add /tmp/p21 a1edb6b ; then SITE_DIR=/tmp/p21/site
PY=${PY:-python3}; W=${TMP:-/tmp/gal}; cd "$(dirname "$0")/../../.."; mkdir -p $2 $W
# The first picture of a fresh browser still shows the opening state of the lamps: "zz" is taken for that and thrown away.
run(){ v=${2%%;*};WH=$3 VIEW="zz|${v#*|};$2" node qa/phase21/F/shoot.mjs --site $SITE --js qa/phase25/F/view.mjs --out $W/$TAG 2>&1 | grep -iv "^[a-z0-9_-]*$"; }
SITE=$1; TAG=$(basename $2); mkdir -p $W/$TAG
sd=""; for n in 1 2 3 4 5 6; do sd="$sd;side$n-right|$n|0.1,2.55,60|0.1,2.45,0|5.7|morning;side$n-left|$n|0.1,2.55,-60|0.1,2.45,0|5.7|day"; done
A="front1|1|19,1.9,-3.6|9,1.9,0|22|day|scene;front6|6|-19,1.9,3.8|-9,1.9,0|22|day|scene;quarter1|1|26,2.6,-7.5|3,2.0,0|15|day|scene;quarter6|6|-26,2.4,8.5|-3,1.9,0|15|evening|scene;night1|1|22,2.0,-9|3,1.6,0|28|night|scene;set|3|128,9,-27|6,1.4,0|13|day|scene"
B="roof2|2|14,8,9|2,3.2,0|34|day|scene;under1|1|1.5,1.05,6.5|1.5,.9,0|38|overcast|scene;under4|4|-1,1.05,-6.5|-1,.9,0|38|overcast|scene;bogie2|2|7.2,1.0,4.6|7.2,.72,0|36|morning|scene;joint23|3|10.8,2.2,7|10.8,1.9,0|36|overcast|scene;panto2|2|11.6,5.2,4.4|8.0,3.9,0|34|overcast|scene"
C="sign2|2|-6.1,2.95,3.6|-6.5,2.86,1.3|24|morning;door2|2|8.0,2.1,-5.0|8.4,1.95,-1.4|40|day|scene;crew1out|1|8.6,2.0,-4.6|8.35,1.9,-1.3|40|overcast|scene;crew6out|6|-8.2,2.0,4.6|-8.0,1.9,1.3|40|overcast|scene;endwall3|3|15.5,2.4,1.6|10.4,2.0,0|38|overcast"
if [[ $3 == sides ]]; then run x "${sd#;}" 2000x500; else (run x "$A" 1500x950)& (run x "$B" 1500x950)& (run x "$C" 1500x950; SET=door=1 run x "door2open|2|7.2,2.1,-4.6|8.4,1.95,-1.4|44|day|scene" 1500x950; run x "crew1in|1|7.2,2.05,.25|8.4,1.95,-1.3|62|day|in;crew6in|6|-7.0,2.05,-.25|-8.0,1.95,1.3|62|day|in" 1500x950)& wait; fi
rm -f $W/$TAG/zz.png
$PY - $W/$TAG $2 <<'P'
import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.png'):Image.open(f).convert('RGB').save(sys.argv[2]+'/'+os.path.basename(f)[:-4]+'.webp',quality=86)
P
[[ $3 == sides ]] && $PY qa/phase25/F/strip.py $W/$TAG $2/set-sides.webp
exit 0
