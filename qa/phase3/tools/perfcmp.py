import json,sys
S='/tmp/claude-0/s/355662375045/scratchpad/perf/'
def rows(f):
    d=json.load(open(S+f));L=d if isinstance(d,list) else d.get('rows') or d.get('views') or d
    return {r.get('id') or r.get('name') or r.get('label'):r for r in L} if isinstance(L,list) else L
for k in ('in-gl','gl','cpu'):
    a,b=rows('before-%s.json'%k),rows('after-%s.json'%k);print('##',k)
    for n in b:
        x,y=a.get(n),b[n]
        if not isinstance(y,dict) or not x: print(n,x,y);continue
        ms=[q for q in y if 'ms' in q.lower() or q in('median','render')];print(n.ljust(18),{q:(x.get(q),y.get(q)) for q in y if isinstance(y[q],(int,float))})
