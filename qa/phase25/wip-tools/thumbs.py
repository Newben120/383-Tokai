# Official thumbnail addresses at a listed width, 50 titles per API request; then fetched one at a time, stops at the first 429.
import json,sys,time,os,urllib.request,urllib.parse,urllib.error
cat,out,width=sys.argv[1],sys.argv[2],int(sys.argv[3]);order=[int(v) for v in sys.argv[4].split(',')]
UA={'User-Agent':'reference-photo-fetch/1.0 (single-threaded research client)'}
get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=120).read()
c=json.load(open(cat));os.makedirs(out,exist_ok=True)
seq=[i for i in order if not os.path.exists(f'{out}/{i:02d}.jpg')]
url={}
for k in range(0,len(seq),40):
    t={c[i]['title']:i for i in seq[k:k+40]}
    q=urllib.parse.urlencode(dict(action='query',prop='imageinfo',iiprop='url|size',iiurlwidth=width,format='json',maxlag=5,titles='|'.join(t)))
    r=json.loads(get('https://commons.wikimedia.org/w/api.php?'+q));norm={n['to']:n['from'] for n in r['query'].get('normalized',[])}
    for p in r['query']['pages'].values():
        ti=norm.get(p['title'],p['title'])
        if 'imageinfo' in p: url[t[ti]]=p['imageinfo'][0]['thumburl']
    time.sleep(2)
print(len(url),next(iter(url.values()),None),flush=True)
for i in seq:
    if i not in url: print(i,'no url');continue
    if '/thumb/' not in url[i]: print(i,'smaller than the width; skipped',c[i]['w']);continue
    try: d=get(url[i].split('?')[0]);open(f'{out}/{i:02d}.jpg','wb').write(d);print(i,len(d),flush=True)
    except urllib.error.HTTPError as e: print(i,e.code,e.headers.get('Retry-After'),flush=True);time.sleep(max(60,float(e.headers.get('Retry-After') or 0)+5)) if e.code==429 else None
    time.sleep(8)
print('done')
