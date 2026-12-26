import sys,re,time,html,urllib.request,urllib.error,urllib.parse
for t in sys.argv[1:]:
    u='https://commons.wikimedia.org/wiki/'+urllib.parse.quote(t.replace(' ','_'),safe=':/(),')
    try: b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'reference-viewer/1.0 (personal study)'}),timeout=60).read().decode()
    except urllib.error.HTTPError as e: print('##',t,e.code,e.headers.get('Retry-After'),flush=True);time.sleep(30);continue
    print('##',t)
    c=sorted({html.unescape(x) for x in re.findall(r'href="/wiki/(Category:[^"]+)" title',b)});f=[]
    for x in re.findall(r'<a href="/wiki/(File:[^"]+)"',b):
        x=urllib.parse.unquote(x)
        if x not in f:f.append(x)
    print(' cats',[urllib.parse.unquote(x)[9:] for x in c][:60]);print(' files',len(f),[x[5:] for x in f][:120],flush=True);time.sleep(25)
