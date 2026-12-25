"""Offline-only component view renderer. Run from the Phase 1 root, e.g. python3 qa/c/check.py pass1 1:salon 2:seat."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse,unquote
from datetime import datetime,timezone,timedelta
import sys,os,json,base64,hashlib
HOME=Path(__file__).resolve().parents[2]
HERE=HOME/'qa/c'
JST=timezone(timedelta(hours=9))
def now():
 return datetime.now(JST).isoformat(timespec="seconds")
def resolve(route):
 u=urlparse(route.request.url)
 path=(HOME/unquote(u.path).lstrip('/')).resolve()
 if u.hostname!='train383.invalid' or not path.is_relative_to(HOME) or not path.is_file() or not (path.is_relative_to(HOME/'site') or path.is_relative_to(HERE)):
  return route.fulfill(status=404,body='Unavailable')
 return route.fulfill(path=path,headers={'cache-control':'no-store'})
def cases(args):
 for s in args:
  head=s.split(':')
  no0,view=head[:2]
  no=int(no0);f={'no':no,'id':view,'override':{}}
  for part in head[2:]:
   if '=' not in part:f['time']=part;continue
   k,v=part.split('=');v=float(v)
   if k in ('near','frames','lod','dest','adaptive'):f[k]=v
   else:f['override'][k]=v
  yield s.replace(':','_').replace('=','-'),f
def go(args):
 batch=args[0];out=HERE/batch
 out.mkdir(exist_ok=True,parents=True)
 w,h=int(os.getenv('W','800')),int(os.getenv('H','450'))
 bRequested=os.getenv('BOGIES','0')=='1'
 js=HOME/'site/a/index.js'
 withExterior=(js.is_file() and os.getenv('EXT','1')=='1')
 q=os.getenv('Q','standard')
 log={'agent':'train383_phase1_c','role':'C separate interior test with D environment; not the Sites release','illumination':'steady-state camera location before sampling','viewport':[w,h],'quality':q,'exteriorIncluded':withExterior,'bogiesIncluded':bRequested,'jst':now(),'tests':[],'errors':[],'console':[],
  'source':{str(p.relative_to(HOME)):hashlib.sha256(p.read_bytes()).hexdigest() for p in (HOME/'site/c').glob('*.js')}}
 def save(): (out/'results.json').write_text(json.dumps(log,indent=2,ensure_ascii=False))
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=str(HOME/'qa/browser/chromium'),headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling'])
  page=b.new_page(viewport={'width':w,'height':h},is_mobile=w<h,has_touch=w<h)
  page.route('**/*',resolve)
  def msg(m):
   if m.type in {'error','warning'}:
    log['console'].append(m.text);print(m.text[:280],flush=True)
  def err(o):
   log['errors'].append(o.stack);print(o.stack,flush=True);save()
  page.on('console',msg);page.on('pageerror',err)
  url='https://train383.invalid/qa/c/fixture.html?q='+q+('&a' if withExterior else '')+('&b' if bRequested else '')
  page.goto(url,wait_until='commit',timeout=120000);page.wait_for_function('window.cTest!==undefined',timeout=240000)
  log['init']=page.evaluate('window.cTest.init')
  print(log['init'],flush=True)
  for name,f in cases(args[1:]):
   t=now()
   a=page.evaluate('p=>window.cTest.render(p)',f)
   payload=page.evaluate('window.cTest.raw()')
   path=out/(name+'.png')
   path.write_bytes(base64.b64decode(payload.split(',',1)[1]))
   end=now()
   a.update({'name':name,'captured':t,'saved':end,'sha':hashlib.sha256(path.read_bytes()).hexdigest()})
   log['tests'].append(a)
   if os.getenv('TAG','0')=='1':
    payload=page.evaluate('p=>window.cTest.stamp(...p)',[name,t[:19],end[11:19]])
    (out/(name+'-credit.png')).write_bytes(base64.b64decode(payload.split(',',1)[1]))
   print(name,round(a['elapsed']),a['render']['calls'],a['render']['triangles'],a['gl'],flush=True)
   save()
  b.close()
 save()
if __name__=='__main__':go(sys.argv[1:])
