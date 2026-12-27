#!/bin/bash
# one browser at a time: before and after alternate so that a drift of the machine hits both alike
cd /home/user/383-Tokai; S=/tmp/claude-0/s/355662375045/scratchpad; O=$S/perf; mkdir -p $O; : > $O/log
for v in before after; do SITE=$([ $v = before ] && echo $S/before/site || echo /tmp/claude-0/s/355662375045/scratchpad/perfsite)
for k in in-gl gl cpu; do js=qa/phase25/F/perf.mjs; c=; [ $k = in-gl ] && js=qa/phase3/F/perf-in.mjs; [ $k = cpu ] && c=--cpu
s=$(date +%s); RUNS=5 OUT=$O/$v-$k.json node qa/phase21/F/shoot.mjs --site $SITE --js $js --out $O/x --size 896x640 $c > $O/$v-$k.log 2>&1; echo "$v $k exit $? $(( $(date +%s)-s ))s" >> $O/log; done; done; echo done >> $O/log
