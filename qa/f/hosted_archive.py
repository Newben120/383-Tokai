"""Exercise the actual private release tar over HTTP sockets, not the request-intercepted test harness. Does not claim signed-in iPhone or authenticated live production."""
from pathlib import Path as P
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from datetime import datetime,timezone,timedelta
from functools import partial
from hashlib import sha256
import sys,tarfile,threading,json,os
R=P(__file__).resolve().parents[2];tar=P(sys.argv[1]).resolve();OUT=R/'qa/f'/sys.argv[2];OUT.mkdir(exist_ok=True,parents=True);utc=lambda:datetime.now(timezone(timedelta(hours=9))).isoformat()
started=utc();err=[];refs=[];checks=[]
def ok(title,v):checks.append({'test':title,'pass':bool(v)});print(title,v,flush=True);assert v,title
class H(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with TemporaryDirectory(prefix='383-release-') as tmp:
 base=P(tmp)
 with tarfile.open(tar) as z:
  for m in z.getmembers():
   if not m.name.startswith('dist/') or m.isdir():continue
   f=(base/m.name).resolve()
   if not m.isfile() or not f.is_relative_to(base/'dist'):raise ValueError('invalid release entry')
   f.parent.mkdir(exist_ok=True,parents=True);f.write_bytes(z.extractfile(m).read())
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(base/'dist')));thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start();uri='http://127.0.0.1:'+str(server.server_address[1])
 try:
  with sync_playwright() as w:
   b=w.chromium.launch(executable_path=str(R/'qa/browser/chromium'),headless=True,args=['--disable-dev-shm-usage']);p=b.new_page(viewport={'width':393,'height':852},is_mobile=True,has_touch=True,device_scale_factor=1,locale='ja-JP');p.on('pageerror',lambda e:err.append(str(e)));p.on('response',lambda r:refs.append((urlsplit(r.url).hostname,urlsplit(r.url).path,r.status)));p.set_default_timeout(120000)
   p.goto(uri+'/index.html?view=rear&car=6&sky=evening&render=cpu',wait_until='domcontentloaded');s=p.evaluate("async()=>{const u=window.unit=await(await import('./main.js')).exhibition;return [u.state.selected,u.state.view,u.state.time,u.renderer.isSoftwareRenderer,u.stats().draw]}");ok('Actual HTTP delivery restores car 6, rear, dusk and live CPU 3D.',s[:4]==[6,'rear','evening',True] and s[4]>0)
   p.locator('#loading').wait_for(state='hidden');p.locator('#views').tap();p.locator('[data-preset="cabRegistered"]:visible').first.tap();ok('Touching the registered cab opens actual car 1.',p.evaluate("unit.state.view==='cabRegistered'&&unit.state.selected===1"))
   p.goto(uri+'/rolls.html');ok('All 49 original reel stops have pictures.',p.locator('article img').count()==49);p.locator('#scope').select_option('実物資料確認済み');real=p.locator('article:visible').count();ok('Disclosure separates actual from all 49.',0<real<49)
   media={}
   if p.locator('#roll-film').count():
    p.locator('details summary').first.tap()
    v=p.evaluate("async()=>{const v=document.querySelector('#roll-film');v.muted=true; const wait=t=>new Promise((ok,ng)=>{const id=setTimeout(()=>ng(Error('media timeout:'+t)),10000);v.addEventListener(t,()=>{clearTimeout(id);ok()},{once:true});v.addEventListener('error',()=>ng(Error('media error:'+v.error?.code)),{once:true})});const loaded=wait('loadedmetadata');v.load();await loaded;const done=wait('seeked');v.currentTime=8.2;await done;const c=document.createElement('canvas');c.width=48;c.height=28;const ctx=c.getContext('2d');ctx.drawImage(v,0,0,48,28);const rgb=ctx.getImageData(0,0,48,28).data;return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,unique:new Set([...rgb].filter((v,i)=>i%4!==3)).size}}");media['video']=v;ok('Native silent film decodes a real frame at t=8.2s.',22<v['duration']<24 and v['width']==1280 and v['unique']>25)
   p.goto(uri+'/comparison.html');ok('Comparison plates served from same archive.',p.locator('img[src*="study-"]').count()>=6)
   if p.locator('#equipment-sample').count():
    audio=p.evaluate("async()=>{const a=document.querySelector('#equipment-sample');const load=new Promise((ok,ng)=>{const id=setTimeout(()=>ng(Error('audio timeout')),12000);a.onloadedmetadata=()=>{clearTimeout(id);ok()};a.onerror=()=>ng(Error('audio error:'+a.error?.code))});a.load();await load;return {duration:a.duration,source:a.currentSrc.split('/').pop(),autoplay:a.autoplay,paused:a.paused}}");media['audio']=audio;ok('Native audio reads 60.88s without autoplay.',60<audio['duration']<62 and not audio['autoplay'] and audio['paused'])
   p.goto(uri+'/sources.html');links=p.locator('ul.sources a').evaluate_all("a=>a.map(e=>e.getAttribute('href'))");ok('77 distinct cleaned evidence links without Markdown tails.',len(links)==len(set(links))==77 and all(not any(q in u for q in [')（',')。',')、','](']) for u in links))
   ok('No external fetches, JS errors or 4xx/5xx.',not err and all(host=='127.0.0.1' and s<400 for host,k,s in refs))
   b.close()
 finally:server.shutdown();server.server_close()
result={'author':'F','started_jst':started,'finished_jst':utc(),'artifact':tar.name,'archive_sha256':sha256(tar.read_bytes()).hexdigest(),'checks':checks,'media':media,'resource_count':len(refs),'errors':err,'matches':s,'reference_confirmed_rolls':real,'scope':'Real unmocked loopback HTTP response from files extracted from the exact deployment tar; Chromium 158 touch viewport 393×852. Not an authenticated request to live ChatGPT Sites and not physical iOS.'};(OUT/'session.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
