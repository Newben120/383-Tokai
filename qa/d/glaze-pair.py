"""In-process, physics-only A/B. Do not use fixed zoom landmarks as a claim of real measurement."""
from pathlib import Path
import json,hashlib,statistics,io,mimetypes,datetime
import numpy as np
from PIL import Image
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parents[2];d=w/'qa/d/d2';out=d/'glass-pair';out.mkdir(exist_ok=True);now=lambda:datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(timespec='seconds')
src={k.relative_to(w).as_posix():k.read_bytes() for k in (w/'site').rglob('*.js')};rec={'operator':'/root/train383_d_ultra','whenJST':now(),'scope':'Same browser/scene, same view, same fixed build of A/B/C/E/F. Test-only instrumentation swaps only front laminate constants and absorption formula; no field of view or exposure edits. This is an image appearance comparison, not a physical measurement of reflectance. Crop x[668:778], y[260:322] at 960×640.','reference':'MaedaAkihiko; A7 and February vs model A4/summer. See a7-registration.json.','rawSourceHashes':{k:hashlib.sha256(b).hexdigest() for k,b in src.items() if '/vendor/' not in k},'tests':[],'errors':[]}
ref=np.array(Image.open(d/'license/maeda-A7-20260205.jpg').convert('RGB'));rec['referenceRGB']=np.median(ref[260:322,668:778],axis=(0,1)).tolist()
def route(r):
 u=urlparse(r.request.url);f=unquote(u.path).lstrip('/');p=(w/f).resolve()
 if u.hostname!='d.invalid' or not p.is_file() or not (p.is_relative_to(w/'site') or p.is_relative_to(w/'qa/d')):return r.fulfill(status=404,body='none')
 if f in src:
  b=src[f]
  if f=='site/d/materials.js':
   s=b.decode();key='const t=mat(key,color,0,rough,{transparent:true,';assert key in s
   s=s.replace(key,"const dPlyQA={value:key==='windshield'?1:0};if(key==='windshield')window.testPly=on=>{optic.x=on?.385:.42;optic.y=on?.047:.083;dPlyQA.value=on?1:0;};\n    "+key).replace("dPly:{value:key==='windshield'?1:0},dGrain:","dPly:dPlyQA,dGrain:");b=s.encode()
  return r.fulfill(body=b,content_type='text/javascript')
 return r.fulfill(path=p)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(w/'qa/browser/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']);pg=b.new_page(viewport={'width':960,'height':640});pg.route('**/*',route);pg.on('pageerror',lambda e:rec['errors'].append(str(e)));pg.goto('https://d.invalid/qa/d/actual.html?other=ab');pg.wait_for_function('!!window.trial',timeout=240000);print('ready',flush=True)
 for view,time in [('a7','day'),('panorama1','day'),('a7','evening')]:
  for on in (False,True):
   data=pg.evaluate('([v,t,a])=>{window.testPly(a);return trial.sample({view:v,time:t,q:"standard",lights:1})}',[view,time,on]);im=pg.screenshot();file=out/f'{view}-{time}-{"new" if on else "previous"}.png';file.write_bytes(im);a=np.array(Image.open(io.BytesIO(im)).convert('RGB'));mean=a[260:322,668:778].mean(axis=(0,1)).tolist() if view=='a7' else None;md=np.median(a[260:322,668:778],axis=(0,1)).tolist() if view=='a7' else None
   rec['tests'].append({'view':view,'time':time,'new':on,'filename':file.name,'hash':hashlib.sha256(im).hexdigest(),'capturedJST':now(),'rgbMedian':md,'rgbMean':mean,'draw':data['calls'],'triangles':data['triangles'],'gl':data['gl']});(out/'record.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2));print(view,time,on,md,data['gl'],flush=True)
 b.close()
