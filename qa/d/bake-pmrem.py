from pathlib import Path
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
import numpy as np, gzip,hashlib,json,base64,struct,datetime
home=Path(__file__).resolve().parents[2];out=home/'site/d';qa=home/'qa/d'
times=['morning','day','evening','night','overcast']
def resolve(route):
 q=urlparse(route.request.url);p=(home/unquote(q.path).lstrip('/')).resolve()
 if q.hostname!='train383.invalid' or not p.is_file() or not (p.is_relative_to(home/'site') or p.is_relative_to(qa)):return route.fulfill(status=404,body='none')
 return route.fulfill(path=p)
log={'generator':'Three r183 PMREMGenerator.fromEquirectangular on the D procedural RGBM8 fields; output native cubeUV RGBA16F', 'captured':datetime.datetime.now(datetime.timezone.utc).isoformat(),'states':{}}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(home/'qa/browser/chromium'),headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']);page=b.new_page();page.route('**/*',resolve)
 page.on('console',lambda m:print(m.type,m.text[:210],flush=True) if m.type=='error' else None)
 page.goto('https://train383.invalid/qa/d/bake-pmrem.html');page.wait_for_function('!!window.bake',timeout=120000)
 for i,t in enumerate(times):
  q=page.evaluate('n=>bake(n)',i);assert q['gl']==0,q['gl'];w,h=q['w'],q['h'];raw=base64.b64decode(q['s']);assert len(raw)==w*h*8
  f=np.frombuffer(raw,dtype='<f2').reshape(h,w,4).astype(np.float32);assert np.isfinite(f).all() and f[:,:,:3].max()>.02,(t,f.max())
  # PNG RGBE + scale: two vertically stacked strips, RGB=mantissa and RGB=redundant shared exponent.
  # Always opaque: browser canvas decoding cannot premultiply away dim texel precision.
  from PIL import Image
  mx=np.max(f[:,:,:3],axis=2);mx=np.maximum(mx,2**-21);ex=np.ceil(np.log2(mx));scale=2**ex
  mant=np.rint(np.clip(f[:,:,:3]/scale[:,:,None],0,1)*255).astype('uint8')
  ee=np.rint(ex+128).astype('uint8');image=np.concatenate((mant,np.repeat(ee[:,:,None],3,2)),axis=0)
  p=out/f'ibl-{t}.png';Image.fromarray(image).save(p,optimize=True)
  decoded=mant.astype(np.float32)*scale[:,:,None]/255;log['states'][t]={'file':p.name,'w':w,'h':h,'bytes':p.stat().st_size,'maxAbsLinearError':float(np.abs(f[:,:,:3]-decoded).max()),'gl':q['gl'],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()};print(t,log['states'][t],flush=True)
 b.close()
(qa/'d2/ibl-bake.json').write_text(json.dumps(log,indent=2))
