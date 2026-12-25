"""D: current lightweight-WebGL verification. Frozen project modules, site-free test harness, no live network."""
from pathlib import Path
import os,json,datetime,argparse,zipfile,time,statistics,mimetypes
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
home=Path(__file__).resolve().parents[2];qa=home/'qa/d';now=lambda:datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(timespec='seconds')
ap=argparse.ArgumentParser();ap.add_argument('label');ap.add_argument('--base',action='store_true');ap.add_argument('--capture',action='store_true');ap.add_argument('--n',type=int,default=3);a=ap.parse_args()
out=qa/'d2'/a.label;out.mkdir(parents=True,exist_ok=True)
baseline=zipfile.ZipFile(home.parent/'input/383-Phase1-Recovery.zip') if a.base else None
frozen={p.relative_to(home).as_posix():p.read_bytes() for p in (home/'site').rglob('*.js')}; snap=home.parent/'d-frozen-qa-v2'
if snap.is_file():
 with zipfile.ZipFile(snap) as z:frozen={name:z.read(name) for name in z.namelist()}
else:
 with zipfile.ZipFile(snap,'w',zipfile.ZIP_DEFLATED) as z:
  for key,d in frozen.items():z.writestr(key,d)
import hashlib
hashes={k:hashlib.sha256(v).hexdigest() for k,v in frozen.items() if k.startswith(('site/a/','site/b/','site/c/','site/e/'))}
def route(r):
 u=urlparse(r.request.url);name=unquote(u.path).lstrip('/');p=(home/name).resolve()
 if u.hostname!='train383.invalid' or not p.is_file() or not (p.is_relative_to(home/'site') or p.is_relative_to(qa)):return r.fulfill(status=404,body='none')
 mime=mimetypes.guess_type(name)[0] or 'application/octet-stream'
 if baseline and name.startswith('site/d/') and name in baseline.namelist():return r.fulfill(body=baseline.read(name),content_type=mime)
 if name in frozen and not name.startswith('site/d/'):return r.fulfill(body=frozen[name],content_type=mime)
 return r.fulfill(path=p)
rec={'author':'/root/train383_d_ultra','whenJST':now(),'source':'D original in recovery v3' if a.base else 'D2 work','sameNonDSourceHashes':hashes,'measure':'640×360 dpr1 Chromium bundled / SwiftShader WebGL2 / no GUI; fixed view no UI. Complete scene all six built; envOnly hides all trains for attribution. Idle repeated GPU render + sync 1×1 read pixels after one warmup; independent of FPS cap. Concurrent other tests unknown; no real GPU/phone claim.','errors':[],'console':[],'states':[]}
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=str(home/'qa/browser/chromium'),headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']);pg=b.new_page(viewport={'width':640,'height':360});pg.route('**/*',route)
 pg.on('pageerror',lambda q:(rec['errors'].append(str(q)),print('PAGEERROR',q,flush=True)));pg.on('console',lambda m:rec['console'].append(m.text) if m.type in ('warning','error') else None)
 pg.goto('https://train383.invalid/qa/d/actual.html?q=low&other=ab');print('navigated',flush=True);pg.wait_for_function('!!window.trial',timeout=250000)
 states=[('train','day','low','envOnly'),('train','day','low','all'),('train','evening','low','all'),('train','night','low','all'),('train','overcast','low','all'),('train','morning','low','all'),('sideRoll1','day','low','all'),('train','day','standard','all'),('train','day','low','all')]
 for i,(v,t,q,c) in enumerate(states):
  n=a.n if i in [0,1,7,8] else 1
  x=pg.evaluate('([o,n,c])=>trial.qualityRun(o,n,c)',[{'view':v,'time':t,'q':q,'lights':1},n,c]);x['median']=statistics.median(x['frames']);x['input']=[v,t,q,c];x['capturedJST']=now()
  if a.capture:pg.screenshot(path=out/(str(i)+'-'+v+'-'+t+'-'+q+'.png'))
  rec['states'].append(x);(out/'report.json').write_text(json.dumps(rec,indent=2,ensure_ascii=False));print(i,*x['input'],round(x['median'],1),x['draw'],x['triangles'],x['world'].get('bakedLow'),flush=True)
 b.close()
