import json,collections,re,sys
S='/tmp/claude-0/s/801663201691/scratchpad/perf/'
a,b=[json.load(open(S+f'brk-{t}.json')) for t in ('base','new')]
for v in a:
    print('==',v);
    for c in '123456':
        A=sum(x[0] for k,x in a[v].items() if k[0]==c);B=sum(x[0] for k,x in b[v].items() if k[0]==c)
        ma=sum(x[1] for k,x in a[v].items() if k[0]==c);mb=sum(x[1] for k,x in b[v].items() if k[0]==c)
        d=sorted(((b[v].get(k,[0,0])[0]-a[v].get(k,[0,0])[0],k) for k in set(a[v])|set(b[v]) if k[0]==c),key=lambda t:-abs(t[0]))[:int(sys.argv[1])]
        print(' car',c,int(A),int(B),'mesh',ma,mb,' '.join(f'{k[2:]}:{int(x):+d}' for x,k in d if abs(x)>800))
