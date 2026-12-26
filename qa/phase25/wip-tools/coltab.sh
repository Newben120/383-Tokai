#!/bin/bash
# coltab.sh TAG [times] : car 3 and 1 right, car 3 left in the given lights; brightness against the orange band
S=/tmp/claude-0/s/801663201691/scratchpad; cd /home/user/383-Tokai; n=0
for t in ${2:-day evening overcast}; do TIME=$t WIDTH=1920 $S/tools/mt.sh $1_$t "3:3:38:0,0,1920,1280 f52:3:52:0,0,1920,1440" >/dev/null 2>&1; done
$S/venv/bin/python -I - $1 ${2:-day evening overcast} <<'P'
import subprocess,sys,re
S='/tmp/claude-0/s/801663201691/scratchpad/'
T=sys.argv[2:];tab={};ph={}
for t in T:
    o=subprocess.run([S+'venv/bin/python','-I',S+'tools/col.py',f'{sys.argv[1]}_{t}','3:3:38','f52:3:52'],capture_output=True,text=True).stdout;k=None
    for l in o.splitlines():
        m=re.match(r'  (.{14}) photo (.*?)   model (.*?)   ratio',l)
        if not m:k=l.split(':')[0];continue
        f=lambda s:re.findall(r'[\d.]+|nan',s)
        a,b=f(m[2]),f(m[3].replace('g/avg','').replace('r/b',''));a=f(m[2].replace('g/avg','').replace('r/b',''))
        ph[k,m[1]]=a;tab[k,m[1],t]=b
for k in ('3','f52'):
    print(k,'row'.ljust(14),'photo L r/b'.ljust(14),*[t.ljust(12) for t in T])
    for (kk,n),a in ph.items():
        if kk==k:print('  ',n,f'{a[0]:>5} {a[1]:>5}  ',*[f'{tab[k,n,t][0]:>5} {tab[k,n,t][1]:>5} ' for t in T])
P
