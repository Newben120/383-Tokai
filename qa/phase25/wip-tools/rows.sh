#!/bin/bash
# rows.sh CAR PHOTO OUT "x0,x1 x0,x1 ..." [Z] [SCALE] : rectified strips of one car stacked
S=/tmp/claude-0/s/801663201691/scratchpad; cd $S/shots; f=(); i=0
for r in $4; do $S/venv/bin/python -I $S/tools/rect.py $1 $2 ${5:-1.15} $r,${Y0:-.15},${Y1:-.95} ${6:-470} row_$3_$i.png ${G:-.6} > /dev/null; f+=(row_$3_$i.png); i=$((i+1)); done
$S/venv/bin/python -I $S/tools/sheet.py $3.png 1 1880 "${f[@]}"
