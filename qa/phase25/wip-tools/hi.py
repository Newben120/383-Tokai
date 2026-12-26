import json,sys,time,urllib.request,re
S='/tmp/claude-0/s/801663201691/scratchpad';C=json.load(open(S+'/refs/catalog.json'))
for a in sys.argv[1:]:
    n=int(a);t=C[n]['thumb'].split('?')[0]
    u=re.sub(r'/500px-','/3840px-',t) if C[n]['w']>3840 else C[n]['url'].split('?')[0]
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'reference-viewer/1.0 (personal study)'}),timeout=60);b=r.read();open(f'{S}/refs/hi/{n}.jpg','wb').write(b);print(n,'ok',len(b),flush=True)
    except Exception as e:print(n,e,u[:120],flush=True)
    time.sleep(12)
