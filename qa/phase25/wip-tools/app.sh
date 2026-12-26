#!/bin/bash
# app.sh TAGDIR COLS "tag|view|car|time|quality;..."  (SITE, WH, CPU, CELL)
S=/tmp/claude-0/s/801663201691/scratchpad; cd /home/user/383-Tokai; D=$S/shots/$1; mkdir -p $D; IFS=';' read -ra V <<< "$3"; N=${JOBS:-3}
for ((k=0;k<N;k++)); do s=""; for ((i=k;i<${#V[@]};i+=N)); do s="$s;${V[i]}"; done; [ -n "$s" ] && (APP="$s" timeout 175 node qa/phase21/F/shoot.mjs --site ${SITE:-site} --js qa/phase25/F/app.mjs --out $D ${CPU:+--cpu} 2>&1 | grep APP) & done; wait
f=(); for v in "${V[@]}"; do f+=("$D/${v%%|*}.png"); done
$S/venv/bin/python -I $S/tools/sheet.py $D/sheet.png $2 ${CELL:-640} "${f[@]}"
