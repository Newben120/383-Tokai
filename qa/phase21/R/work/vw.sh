#!/bin/bash
# vw.sh out "VIEW" [LIT] [HIDE]
P=/tmp/claude-0/s/271313613283/scratchpad; cd /home/user/383-Tokai; mkdir -p $P/c1
LIT="$3" HIDE="$4" VIEW="$2" WH=${WH:-1100x800} node qa/phase21/F/shoot.mjs --js qa/phase21/F/view.mjs --out $P/c1 > $P/c1/log-$1 2>&1; grep -m1 -A3 "Error" $P/c1/log-$1; exit 0
