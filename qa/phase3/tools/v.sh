#!/bin/bash
# v.sh out  with VIEW env -> free cameras
cd /home/user/383-Tokai; O=/tmp/claude-0/s/355662375045/scratchpad/w/$1; mkdir -p $O
timeout 170 node qa/phase21/F/shoot.mjs --site ${SITE:-site} --out $O ${CPU:+--cpu} --js qa/phase25/F/view.mjs > $O/v.log 2>&1; grep -hE "ERROR|console|Error|missing" $O/v.log | head
