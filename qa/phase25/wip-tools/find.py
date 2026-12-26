import json,sys,time,urllib.request,urllib.error,urllib.parse
A='https://commons.wikimedia.org/w/api.php?'
def get(p):
    p={**p,'format':'json','maxlag':'5'}
    for t in range(6):
        try:
            r=urllib.request.urlopen(urllib.request.Request(A+urllib.parse.urlencode(p),headers={'User-Agent':'reference-viewer/1.0 (personal study)'}),timeout=60);d=json.load(r)
            if 'error' in d: print('err',d['error'].get('code'),flush=True);time.sleep(30);continue
            return d
        except urllib.error.HTTPError as e:
            w=float(e.headers.get('Retry-After') or 30)+5;print('HTTP',e.code,'wait',w,flush=True);time.sleep(w)
        except Exception as e: print(repr(e)[:100],flush=True);time.sleep(20)
out={}
for q in sys.argv[2:]:
    d=get({'action':'query','generator':'search','gsrnamespace':6,'gsrlimit':30,'gsrsearch':q,'prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':500})
    if not d: continue
    P=sorted((d.get('query') or {}).get('pages',{}).values(),key=lambda x:x.get('index',0));print('==',q,len(P),flush=True)
    for x in P:
        i=(x.get('imageinfo') or [{}])[0];m=i.get('extmetadata',{});out[x['title']]={'w':i.get('width'),'h':i.get('height'),'url':i.get('url'),'thumb':i.get('thumburl'),'license':m.get('LicenseShortName',{}).get('value'),'author':m.get('Artist',{}).get('value','')[:200],'page':i.get('descriptionurl')}
        print('  ',x['title'],i.get('width'),m.get('LicenseShortName',{}).get('value'),flush=True)
    json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=1);time.sleep(20)
