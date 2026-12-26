#!/bin/bash
# v.sh OUTDIR COLS "views;..."  — splits the views over three browsers and makes one sheet
S=/tmp/claude-0/s/801663201691/scratchpad; cd /home/user/383-Tokai; D=$S/shots/$1; mkdir -p $D; C=$2; IFS=';' read -ra V <<< "$3"; N=${JOBS:-3}
for ((k=0;k<N;k++)); do s=""; for ((i=k;i<${#V[@]};i+=N)); do s="$s;${V[i]}"; done; [ -n "$s" ] && (VIEW="$s" node qa/phase21/F/shoot.mjs --site ${SITE:-site} --js qa/phase25/F/view.mjs --out $D ${CPU:+--cpu} 2>&1 | grep -v "^[a-zA-Z0-9_-]*$") & done; wait
f=(); for v in "${V[@]}"; do f+=("$D/${v%%|*}.png"); done
$S/venv/bin/python -I $S/tools/sheet.py $D/sheet.png $C ${CELL:-640} "${f[@]}"
