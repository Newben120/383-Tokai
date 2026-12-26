# file page -> direct link, licence and author; then the picture itself (one request at a time, waits as asked)
import sys,re,time,html,json,urllib.request,urllib.error,urllib.parse
H={'User-Agent':'reference-viewer/1.0 (personal study)'}
def get(u,n=5):
    for t in range(n):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=90).read()
        except urllib.error.HTTPError as e:
            w=float(e.headers.get('Retry-After') or 20);print('  HTTP',e.code,'wait',w,flush=True)
            if e.code in(403,404) or w>300:return None
            time.sleep(w+15)
        except Exception as e:print('  ',repr(e)[:90],flush=True);time.sleep(20)
for a in sys.argv[1:]:
    out,title=a.split('=',1);b=get('https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(title.replace(' ','_'),safe='(),'))
    if not b:print('## no page',title,flush=True);continue
    b=b.decode();L=[html.unescape(x) for x in re.findall(r'(https://(?:upload|thumb)\.wikimedia\.org/[^"\s<>]+)',b)];L=[re.sub(r'\?.*','',x) for x in L if '/commons/' in x]
    full=[x for x in L if '/thumb/' not in x];th=sorted({x for x in L if '/thumb/' in x},key=lambda x:int((re.search(r'/(\d+)px-',x) or [0,0])[1]))
    lic=re.findall(r'(CC[ -]BY[^<",;]{0,12}|CC0|Public domain|PD-[a-z]+)',b)
    print('##',title,'| full',full[:1],'| thumbs',[re.search(r'/(\d+)px-',x)[1] for x in th if re.search(r'/(\d+)px-',x)][-5:],'|',sorted(set(lic))[:5],flush=True)
    time.sleep(12)
    u=full[0] if title.lower().endswith('.svg') else ([x for x in th if '/1920px-' in x or '/1280px-' in x] or th or full)[-1]
    d=get(u)
    if d:open(out,'wb').write(d);print('  saved',out,len(d),u[-60:],flush=True)
    time.sleep(12)
