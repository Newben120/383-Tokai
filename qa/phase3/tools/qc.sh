#!/bin/bash
# the 7 geometry tests in parallel (4 at once); prints exit codes and last lines
cd /home/user/383-Tokai; O=/tmp/claude-0/s/355662375045/scratchpad/qc; mkdir -p $O
printf '%s\n' basic audit24 gents24 sweep24 pair-gap24 shadow-bounds24 mesh-validity24 | xargs -P4 -I{} sh -c "node --no-warnings --experimental-loader ./qa/c/resolve.mjs qa/c/{}.mjs > $O/{}.txt 2>&1; echo {} exit \$?"
git checkout -q -- $(git ls-files "qa/c/*.json")
