"""Offline deterministic bake from the D module's own procedural sky and its complete display environment.
Actual RGBM render target (linear, no photographic source and no baked vehicle). No external requests.
The display panorama is tonemapped. RGBM is separately captured before tonemapping, in UV bottom-up order.
"""
from pathlib import Path
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
from PIL import Image
import datetime,hashlib,json,base64,io
home=Path(__file__).resolve().parents[2];out=home/'site/d';qa=home/'qa/d'
def resolve(route):
 q=urlparse(route.request.url);p=(home/unquote(q.path).lstrip('/')).resolve()
 if q.hostname!='train383.invalid' or not p.is_file() or not (p.is_relative_to(home/'site') or p.is_relative_to(qa)):
  return route.fulfill(status=404,body='none')
 return route.fulfill(path=p)
def sha(b):return hashlib.sha256(b).hexdigest()
times=['morning','day','evening','night','overcast'];probes=bytearray();log={'author':'/root/train383_d_ultra','scene':'D procedural world + CC0 source surface inputs; no train, no photographic backdrop','cameraWorldM':[0,2.35,0],'renderer':'Three r183 WebGL2 Chromium headless/SwiftShader','probe':'5 consecutive 256x128 bottom-up equirectangular RGBM8 chunks; max channel multiplier=8','states':{},'console':[],'created':datetime.datetime.now(datetime.timezone.utc).isoformat()}
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=str(home/'qa/browser/chromium'),headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 pg=b.new_page(viewport={'width':640,'height':360});pg.route('**/*',resolve);pg.on('console',lambda m:log['console'].append(m.text) if m.type in ('warning','error') else None)
 pg.on('pageerror',lambda e:print('ERR',str(e),flush=True))
 pg.goto('https://train383.invalid/qa/d/bake-sky.html');pg.wait_for_function('!!window.baker',timeout=120000)
 for t in times:
  result=pg.evaluate('t=>baker.probe(t)',t); assert result['gl']==0, (result['gl'],log['console'][-5:])
  sky=Image.open(io.BytesIO(base64.b64decode(result['sky'].split(',',1)[1]))).convert('RGB')
  f=out/('sky-'+t+'.webp');sky.save(f,'WEBP',quality=86,method=6)
  chunk=base64.b64decode(result['rgbm']);assert len(chunk)==256*128*4 and max(chunk[3::4])>1
  probes.extend(chunk);log['states'][t]={'sky':f.name,'size':sky.size,'bytes':f.stat().st_size,'sha256':sha(f.read_bytes()),'peakMultiplierQ8':max(chunk[3::4]),'gl':0}
  print(t,log['states'][t],flush=True)
 b.close()
(out/'cpu-optics.bin').write_bytes(probes);log['bytes']=len(probes);log['sha']=sha(probes);(qa/'d2/sky-bake.json').write_text(json.dumps(log,indent=2,ensure_ascii=False));print('probe',log['bytes'],log['sha'])
