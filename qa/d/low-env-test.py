from datetime import datetime,timezone,timedelta
import json,pathlib,mimetypes,zipfile,sys
from urllib.parse import unquote,urlparse
from playwright.sync_api import sync_playwright
w=pathlib.Path(__file__).resolve().parents[2];d=w/'qa/d/d2';base='--base' in sys.argv
out=d/('light-env-original' if base else 'light-env-new');out.mkdir(exist_ok=True)
old=zipfile.ZipFile(w.parent/'input/383-Phase1-Recovery.zip') if base else None
notes={'script':'qa/d/low-env.html','author':'/root/train383_d_ultra','mode':'environment only, no vehicles, headless Chromium WebGL2 SwiftShader, 320x180 DPR1, 4 post-warm-up synchronous draws / still camera; no physical GPU or iPhone','dateJST':datetime.now(timezone(timedelta(hours=9))).isoformat(),'errors':[],'log':[],'conditions':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(w/'qa/browser/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']);pg=b.new_page(viewport={'width':320,'height':180});pg.on('pageerror',lambda e:notes['errors'].append(str(e)));pg.on('console',lambda m:notes['log'].append(m.text[:250]) if m.type in ('error','warning') else None)
 def route(r):
  u=urlparse(r.request.url);f=unquote(u.path).lstrip('/');path=(w/f).resolve()
  if u.hostname!='d.invalid' or not path.is_file() or not (path.is_relative_to(w/'site') or path.is_relative_to(w/'qa/d')):return r.fulfill(status=404,body='none')
  if old and f.startswith('site/d/') and f in old.namelist():return r.fulfill(body=old.read(f),content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
  return r.fulfill(path=path)
 pg.route('**/*',route);pg.goto('https://d.invalid/qa/d/low-env.html');pg.wait_for_function('!!window.worldtest',timeout=90000);print('ready',flush=True)
 for i,(t,q) in enumerate([('day','low'),('morning','low'),('evening','low'),('night','low'),('overcast','low'),('day','standard'),('day','low')]):
  v=pg.evaluate('o=>worldtest.run(o)',{'time':t,'quality':q});notes['conditions'].append(v);(out/'record.json').write_text(json.dumps(notes,ensure_ascii=False,indent=2));print(i,t,q,v['gl'],v['draw'],v['tri'],v['frames'],flush=True)
  pg.screenshot(path=out/(str(i)+'-'+t+'-'+q+'.png'))
 b.close()
