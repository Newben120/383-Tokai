# Listed thumbnail widths only, one at a time, no API calls: the catalogue already holds the official thumbnail address.
import json,sys,time,os,urllib.request,urllib.error
cat,out=sys.argv[1:3];jobs=[a.split(':') for a in sys.argv[3:]] # width:i,i,i
c=json.load(open(cat));os.makedirs(out,exist_ok=True);gap=8
for width,ids in jobs:
    for i in map(int,ids.split(',')):
        W=int(width)
        while W>=c[i]['w']: W={3840:1920,1920:1280,1280:960,960:500}.get(W,0)
        p=f'{out}/{i:02d}.jpg' if width!='3840' else f'{out}/{i:02d}x.jpg'
        if os.path.exists(p) or not W: continue
        u=c[i]['thumb'].split('?')[0].replace('/500px-',f'/{W}px-')
        for t in range(4):
            try:
                d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'reference-photo-fetch/1.0 (single-threaded research client)'}),timeout=120).read()
                open(p,'wb').write(d);print(i,W,len(d),time.strftime('%H:%M:%S'),flush=True);break
            except urllib.error.HTTPError as e:
                ra=float(e.headers.get('Retry-After') or 0);print(i,W,e.code,ra,time.strftime('%H:%M:%S'),flush=True)
                if e.code!=429: break
                gap=min(30,gap+6);time.sleep(max(60,ra+10))
            except Exception as e: print(i,repr(e)[:100],flush=True);time.sleep(20)
        time.sleep(gap)
print('done')
