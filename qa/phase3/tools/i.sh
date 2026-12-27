#!/bin/bash
# i.sh out cars views [env...]  -> interior shots, one process per car in parallel
cd /home/user/383-Tokai; O=/tmp/claude-0/s/355662375045/scratchpad/w/$1; mkdir -p $O
for c in ${2//,/ }; do CARS=$c ONLY=$3 timeout 170 node qa/phase21/F/shoot.mjs --site site --out $O --size ${SZ:-1000x750} --js qa/phase3/F/interior.mjs > $O/$c.log 2>&1 & done; wait; grep -hE "ERROR|console|Error|missing" $O/*.log | head
