#!/bin/bash
# reg.sh OUT : regression parts, up to 4 at a time
cd /home/user/383-Tokai; R=$1; mkdir -p $R
run(){ n=$1; shift; s=$(date +%s); "$@" > $R/$n.log 2>&1; echo "$n exit $? $(( $(date +%s)-s ))s" >> $R/summary.txt; }
export -f run; export R; : > $R/summary.txt
printf '%s\n' \
 "run geometry env PART=geometry OUT=$R/geometry.json node qa/phase21/F/shoot.mjs --site site --js qa/phase21/F/regress.mjs --out $R/g" \
 "run inside env PART=inside OUT=$R/inside.json node qa/phase21/F/shoot.mjs --site site --js qa/phase21/F/regress.mjs --out $R/i" \
 "run controls env PART=controls OUT=$R/controls.json node qa/phase21/F/shoot.mjs --site site --js qa/phase21/F/regress.mjs --out $R/c" \
 "run rolls env PART=rolls OUT=$R/rolls.json node qa/phase21/F/shoot.mjs --site site --js qa/phase21/F/regress.mjs --out $R/r" \
 "run mechanics env OUT=$R/mech.json node --import ./qa/phase25/F/three.mjs qa/b/mechanics.mjs" \
 "run joints node --import ./qa/phase25/F/three.mjs qa/phase25/F/joints.mjs $R/clearance.json" \
 "run floats node --import ./qa/phase25/F/three.mjs qa/phase25/F/floats.mjs" \
 "run poke env LIMIT=1 node qa/phase21/F/shoot.mjs --site site --js qa/phase25/F/poke.mjs --out $R/p" \
 | xargs -P 4 -I{} bash -c '{}'
