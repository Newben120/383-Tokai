# Single-threaded; honours Retry-After; priority order first.
import json,sys,time,urllib.request,urllib.error,os
cat,out,wait,until=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4])
order=[int(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else []
c=json.load(open(cat)); seq=order+[i for i in range(len(c)) if i not in order]
time.sleep(max(0,until-time.time()))
for i in seq:
    x=c[i]
    if os.path.splitext(x['title'])[1].lower() in('.webm','.ogg'): continue
    p=f'{out}/{i:02d}.jpg'
    if os.path.exists(p): continue
    for t in range(8):
        try:
            r=urllib.request.Request(x['url'].split('?')[0],headers={'User-Agent':'reference-photo-fetch/1.0 (single-threaded research client)'})
            with urllib.request.urlopen(r,timeout=180) as f: d=f.read()
            open(p+'.part','wb').write(d); os.rename(p+'.part',p); print(i,len(d),flush=True); break
        except urllib.error.HTTPError as e:
            ra=e.headers.get('Retry-After'); print(i,'HTTP',e.code,ra,time.strftime('%H:%M:%S'),__import__('re').sub(rb'<[^>]+>|\s+',b' ',__import__('re').sub(rb'(?s)<style.*?</style>',b'',e.read()))[:1500],flush=True)
            if e.code in(404,403): break
            time.sleep(max(float(ra or 0)+2,20*(t+1)))
        except Exception as e: print(i,repr(e),flush=True); time.sleep(15)
    time.sleep(wait)
print('done',flush=True)
