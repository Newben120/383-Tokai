#!/bin/bash
# ov6.sh outdir [only]
P=/tmp/claude-0/s/271313613283/scratchpad; cd /home/user/383-Tokai; mkdir -p $P/$1
CAMS=$P/cams6.json ONLY=$2 node qa/phase21/F/shoot.mjs --js qa/phase21/R/overlay.mjs --out $P/$1
L=${2:-a101,a6,a205,a7}
[[ $L == *a101* ]] && $P/venv/bin/python $P/cmp6.py $1 a101 17 1080,500,1520,1060
[[ $L == *a6* ]] && $P/venv/bin/python $P/cmp6.py $1 a6 39 90,320,890,1120
[[ $L == *a205* ]] && $P/venv/bin/python $P/cmp6.py $1 a205 44 40,150,1100,1120
[[ $L == *a7* ]] && $P/venv/bin/python $P/cmp6.py $1 a7 26 1050,400,1890,1440
true
