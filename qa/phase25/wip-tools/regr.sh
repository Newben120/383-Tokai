#!/bin/bash
# regr.sh TAG parts... : each part in its own browser, at most three at once
S=/tmp/claude-0/s/801663201691/scratchpad; cd /home/user/383-Tokai; D=$S/reg/$1; mkdir -p $D; shift
for p in "$@"; do (PART=$p OUT=$D/$p.json timeout 115 node qa/phase21/F/shoot.mjs --site site --js qa/phase21/F/regress.mjs --out $D > $D/$p.log 2>&1; echo "$p exit $?") & done; wait
$S/venv/bin/python -I - $D "$@" <<'P'
import json,sys,os
D=sys.argv[1]
for p in sys.argv[2:]:
    f=f'{D}/{p}.json'
    if not os.path.exists(f):print(p,'NO FILE');continue
    c=json.load(open(f))['checks'];bad={k:v[1] for k,v in c.items() if not v[0]};print(p,len(c),'checks,',len(bad),'failed',json.dumps(bad,ensure_ascii=False)[:1500])
P
