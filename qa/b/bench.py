"""Offline real B source rendering; does not stand in for whole-site QA."""
from pathlib import Path
from datetime import datetime,timezone,timedelta
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import mimetypes,sys,json,os,zipfile
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[2];out=R/'qa/b'/sys.argv[1];out.mkdir(parents=True,exist_ok=True);err=[]
old=os.environ.get('B_RECOVERY_BASELINE');archive=zipfile.ZipFile(old) if old else None
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(R/'qa/browser/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 ctx=b.new_context(viewport={'width':960,'height':440},offline=True);page=ctx.new_page()
 def route(r):
  q=(R/urlparse(r.request.url).path.lstrip('/')).resolve()
  if archive and q.is_relative_to(R/'site/b'):
   key=q.relative_to(R).as_posix()
   try:return r.fulfill(body=archive.read(key),content_type='application/javascript')
   except KeyError:return r.fulfill(status=404,body='not in recovered B baseline')
  if q.is_relative_to(R) and q.is_file():return r.fulfill(path=q,content_type=mimetypes.guess_type(q.name)[0] or 'application/octet-stream')
  return r.fulfill(status=404,body='not found')
 page.route('**/*',route);page.on('pageerror',lambda e: err.append(str(e)));page.goto('https://383.invalid/qa/b/bench.html');page.wait_for_function('window.bready===true',timeout=60000)
 shots=[]
 selected=[('gear',2,0),('east',2,0),('trucks',2,0),('axle',2,0),('pan',2,0),('roof',3,0),('west',1,0),('coupler',6,0),('gear',1,0),('gear',2,1),('gear',2,2),('roofPlan',2,0),('motor',2,0)]
 if os.environ.get('B_FRAMES'):
  terms=set(os.environ['B_FRAMES'].split(','));selected=[e for e in selected if e[0] in terms or f'{e[1]:02}-{e[0]}-LOD{e[2]}' in terms]
 for which,no,lod in selected:
  n=f'{no:02}-{which}-LOD{lod}';stats=page.evaluate('o=>window.bshot(o)',dict(which=which,no=no,lod=lod));page.locator('canvas').screenshot(path=str(out/(n+'.png')));stamp=datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
  shots.append(dict(frame=n,environment='Headless Chromium / WebGL2 / software fixture',captured=stamp,authorship='B / train383_b_ultra (QA & capture); original mechanical source inherited',**stats))
  orig=Image.open(out/(n+'.png')).convert('RGB');thumb=Image.new('RGB',(orig.width,orig.height+28),'#ecf0eb');thumb.paste(orig);d=ImageDraw.Draw(thumb);d.text((9,orig.height+6),f'383 Phase 1 | B / train383_b_ultra | build, QA, capture: B | {stamp} | WebGL2 SwiftShader | mechanical fixture | {n}',fill='#25352d');thumb.save(out/(n+'-credit.jpg'),quality=86)
 (out/'render.json').write_text(json.dumps(dict(chromium=b.version,errors=err,captures=shots,baseline='restored recovery v3' if old else 'working B code'),indent=2));print(json.dumps(dict(ok=not err,count=len(shots),errors=err),ensure_ascii=False),flush=True);b.close()
