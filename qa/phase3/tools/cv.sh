#!/bin/bash
# cv.sh out "views;..." – several free cameras split over up to 4 processes
S=/tmp/claude-0/s/355662375045/scratchpad; IFS=';' read -ra V <<< "$2"; n=${#V[@]}; k=${JOBS:-3}; mkdir -p $S/w/$1
for ((i=0;i<k;i++)); do L=""; for ((j=i;j<n;j+=k)); do L="$L${V[j]};"; done; [ -n "$L" ] && VIEW="$L" $S/tools/v.sh $1 & done; wait
