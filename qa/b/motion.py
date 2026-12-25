"""B's real raster-camera path: deterministic return and iteration, not blanket no-flicker certification."""
from pathlib import Path
from datetime import datetime,timezone,timedelta
import base64, io, json, math,mimetypes
from urllib.parse import urlparse
from PIL import Image,ImageDraw,ImageFont
import numpy as np
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[2];O=R/'qa/b/motion';O.mkdir(exist_ok=True);jp=timezone(timedelta(hours=9));now=lambda:datetime.now(jp).isoformat(timespec='seconds')
errors=[]; start=now()
paths={}
for which in ['trucks','pan','gear','roofPlan']:
 track=[]
 for i in range(13):
  t=i/12
  # Explicit identical start/end, avoiding tiny sin(2pi) numerical residue.
  a=0 if i in (0,12) else math.sin(2*math.pi*t)
  b=0 if i in (0,12) else .5-.5*math.cos(2*math.pi*t)
  par=dict(which=which,no=2,lod=0,k=b/350,bank=b*.047,roll=-b*.065,panto=b if which=='pan' else 1,orbit=.30*a,pitch=.17*b,range=1+.28*a)
  track.append(par)
 paths[which]=track
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(R/'qa/browser/chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':960,'height':440},offline=True);pg=c.new_page()
 def route(r):
  p=(R/urlparse(r.request.url).path.lstrip('/')).resolve()
  if p.is_relative_to(R) and p.is_file(): return r.fulfill(path=p,content_type=mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
  return r.fulfill(status=404,body='absent')
 pg.route('**/*',route);pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('https://383.invalid/qa/b/bench.html');pg.wait_for_function('window.bready===true',timeout=90000)
 summary={'bVersion':b.version,'source':'current production B plus own offline QA bench','author':'B / train383_b_ultra','startJST':start,'steps':{},'errors':errors};frames={}
 for which,path in paths.items():
  stats=[];prev=first=None
  for i,args in enumerate(path):
   raw=pg.evaluate("""o=>{const info=bshot(o);return {info,img:document.querySelector('canvas').toDataURL('image/png').split(',')[1]}}""",args)
   im=Image.open(io.BytesIO(base64.b64decode(raw['img']))).convert('RGB'); ar=np.asarray(im).astype(np.int16);d=dict(raw['info'],pose=args)
   if prev is not None:d['meanAbsRGBFromPrev']=float(abs(ar-prev).mean())
   if i in (0,3,6,9,12):
    fn=f'{which}-{i:02d}.png';im.save(O/fn);d['unlabelledPNG']=fn
    if i!=12:frames[which,i]=im.resize((325,149),Image.Resampling.LANCZOS)
   if i==0:first=ar
   if i==12: d['returnMismatchRGBPixels']=int(np.any(first!=ar,axis=-1).sum())
   prev=ar;d['jst']=now();stats.append(d)
  summary['steps'][which]=stats
  print(which,'return pixels',stats[-1]['returnMismatchRGBPixels'],'GL error',max(x['webgl'] for x in stats),flush=True)
  (O/'session.json').write_text(json.dumps(summary,indent=2))
 F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
 board=Image.new('RGB',(1300,790),'#18201e');dr=ImageDraw.Draw(board)
 for row,which in enumerate(paths):
  y=8+row*180;dr.text((12,y),{'trucks':'02 | Powered bogie','pan':'02 | Pantograph : folded  /  half  /  raised  /  half','gear':'02 | Underbody','roofPlan':'02 | Roof air conditioner'}[which],fill='#d5ebdf',font=F)
  for col,i in enumerate((0,3,6,9)): board.paste(frames[which,i],(col*325,y+22))
 dr.text((12,735),'JR Central 383 / A4 | Phase 1 | Mechanical parts, path, rendering & inspection: B / train383_b_ultra',font=F,fill='#c4d9d4')
 dr.text((12,764),f'Captured {start} — {now()} | Chromium {b.version} / WebGL2 SwiftShader | offline diagnostic views, not Sites',font=F,fill='#ccd7d0')
 board.save(O/'B-motion-probe.jpg',quality=89);summary['finishedJST']=now();summary['description']='Changing car pose, viewing direction, range, equipment. Same pose must match start on return; does not detect all Z fighting.';(O/'session.json').write_text(json.dumps(summary,indent=2)); b.close()
