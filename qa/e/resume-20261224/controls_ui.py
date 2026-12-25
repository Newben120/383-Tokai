"""Cross-discipline checks: a real button -> E state -> C geometry,
and explicit sound activation -> optional same-origin worker pool -> mute.
Renders local app/existing assets, independent service reachable ONLY on loopback.
Desktop + touch viewport, not physical-phone or GPU-speed verification.
"""
from pathlib import Path as P
from datetime import datetime,timezone,timedelta
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,json,base64,sys,os,math,hashlib
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageDraw,ImageFont
here=P(__file__).parent.resolve();work=here.parents[2];out=here/'controls-ui';out.mkdir(exist_ok=True)
def now():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='milliseconds')
class Local(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=work/'site',**kw)
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Local);threading.Thread(target=server.serve_forever,daemon=True).start()
origin='http://127.0.0.1:'+str(server.server_address[1])
report={'author':'/root/train383_e_ultra','phase':'383 A4 Phase 1','method':'Production app / origin-local files / Chromium 158 SwiftShader WebGL2; true UI clicks/taps; time advanced with production .update() at 1/120 for reproducible gear endpoints and exact captures, not hardware or FPS.',
 'startJST':now(),'env':{},'externalRequests':[]}
D={'mobile':(393,852),'desktop':(1000,625)}
with sync_playwright() as api:
 b=api.chromium.launch(executable_path=str(work/'qa/browser/chromium'),headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--autoplay-policy=user-gesture-required'])
 report['browser']=b.version
 for mode in sys.argv[1:] or ['desktop','mobile']:
  w,h=D[mode];mobile=mode=='mobile'
  c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=mobile,is_mobile=mobile,locale='ja-JP',service_workers='block',timezone_id='Asia/Tokyo')
  p=c.new_page();p.set_default_timeout(90000)
  info={'viewport':[w,h],'dpr':1,'mobileEmulation':mobile,'errors':[],'console':[],'failed':[],'sourceWorkers':[],'seats':[]}
  report['env'][mode]=info
  p.on('pageerror',lambda e:info['errors'].append(str(e)));p.on('console',lambda m:info['console'].append(m.text[:240]) if m.type=='error' else None)
  p.on('requestfailed',lambda a:info['failed'].append(a.url))
  p.on('request',lambda a:report['externalRequests'].append(a.url) if not a.url.startswith(origin) and not a.url.startswith(('blob:','data:')) else None)
  p.on('worker',lambda wk:info['sourceWorkers'].append(wk.url.replace(origin,'')))
  p.add_init_script("""localStorage.setItem('383-quality-1','standard');
    // Only hold the gallery frame callback; native input, promises, sound,
    // worker and browser events continue normally. Integration is stepped
    // manually for consistent on/off model comparison below.
    const rq=requestAnimationFrame;window.requestAnimationFrame=(cb)=>cb.name==='frame'?88888:rq.call(window,cb);""")
  try:
   p.goto(origin+'/',wait_until='domcontentloaded',timeout=90000)
   info['rig']=p.evaluate("""async()=>{window.u=await (await import('./main.js')).exhibition;if(!u)throw Error('app failed');const gl=u.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {render:gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),initial:u.lab.diagnostics(),backend:u.state.backend}}""")
   p.wait_for_selector('#loading',state='hidden',timeout=90000)
   def hit(sel):
    l=p.locator(sel).first;l.scroll_into_view_if_needed();(l.tap if mobile else l.click)(timeout=60000)
   def step(n=0):
    return p.evaluate('n=>{for(let i=0;i<n;i++)u.update(1/120);u.update(0);u.ui.tick(true);return u.state.motion.footrest}',n)
   def snap(name):
    dst=out/(mode+'-'+name+'.png');a=p.evaluate("""async()=>{const b=await u.capture();const bytes=new Uint8Array(await b.arrayBuffer()),s=[];
     for(let i=0;i<bytes.length;i+=4096)s.push(String.fromCharCode(...bytes.subarray(i,i+4096)));return {png:btoa(s.join('')),gl:u.renderer.getContext().getError(),jst:new Date().toISOString()}}""")
    dst.write_bytes(base64.b64decode(a['png']));sz=Image.open(dst).size;assert a['gl']==0
    return {'file':dst.name,'size':sz,'captureUTC':a['jst'],'savedJST':now(),'sha256':hashlib.sha256(dst.read_bytes()).hexdigest()}
   def foot():
    return p.evaluate("""()=>{const a=u.cars[u.state.selected-1];let ob;
     a.body.traverseVisible(k=>{if(!ob&&k.isInstancedMesh&&k.count>0&&k.geometry.name.includes('footrest-footboard'))ob=k;});
     if(!ob)return {name:null,all:(()=>{let a=[];u.cars[u.state.selected-1].body.traverse(k=>{if(k.name.includes('footrest'))a.push(k.name)});return a.slice(0,20)})()};
     return {name:ob.name,count:ob.count,y:Array.from(ob.instanceMatrix.array.slice(4,7)),pos:Array.from(ob.instanceMatrix.array.slice(12,15)),state:u.state.motion.footrest};
    }""")
   assert info['rig']['initial']['context']=='none' and not info['sourceWorkers']
   # The actual audio toolbar requires a real pointer/touch activation.
   hit('#audio')
   p.wait_for_function("u.state.muted===false",timeout=15000);step(1)
   p.wait_for_function("u.lab.diagnostics().audio?.prewarm.state==='ready'",timeout=20000)
   info['audible']=p.evaluate('u.lab.diagnostics()')
   assert info['audible']['audio']['prewarm']['prepared']>=12 and info['sourceWorkers']
   # A real button and label reflect the switch, audio then fully suspends.
   hit('#audio');step(1);p.wait_for_function("u.lab.diagnostics().context==='suspended'",timeout=5000);info['mutedAfter']=p.evaluate('u.lab.diagnostics()')
   hit('[data-mode=lab]');hit('[data-choose=direction][data-value="1"]')
   def slider(key,v):
    el=p.locator('#r-'+key);el.evaluate("(node,v)=>{node.value=v;node.dispatchEvent(new Event('input',{bubbles:true}))}",str(v))
   slider('speed',90);slider('cant',55);slider('radius',400);step(2040)
   a=p.locator('#lateralV').inner_text()
   assert '-0.19' in a and '-1.06' in a and '推定' in a,a
   hit('[data-toggle=tilt]');step(700);c0=p.locator('#lateralV').inner_text();assert c0.count('-1.06')==2,c0
   info['onOffDisplay']=[a,c0]
   # Return to straight/parked before checking the physical footboard.
   slider('speed',0);hit('[data-choose=direction][data-value="0"]');step(420)
   hit('[data-choose=tab][data-value=salon]')
   for car in [1,2]:
    hit('#panel button[data-car="'+str(car)+'"]')
    # Choose camera through UI. The preset may collapse the mobile panel;
    # reopen the same tab without moving the camera if needed.
    if not p.locator('[data-preset=footrestView]').first.is_visible():
     hit('[data-mode=lab]');hit('[data-choose=tab][data-value=salon]')
    hit('[data-preset=footrestView]');step(18)
    if not p.locator('[data-toggle=footrest]').is_visible():
     hit('[data-mode=lab]');hit('[data-choose=tab][data-value=salon]')
    assert p.locator('[data-toggle=footrest]').get_attribute('aria-checked')=='false'
    initial=foot();assert initial['name'],initial
    v0=snap('car'+str(car)+'-rest')
    hit('[data-toggle=footrest]');step(22);middle=foot();assert 0<middle['state']<1,middle
    step(80);end=foot();assert end['state']==1
    v1=snap('car'+str(car)+'-pressed')
    clickState=p.locator('[data-toggle=footrest]').get_attribute('aria-checked');assert clickState=='true'
    assert initial['name']==end['name'] and initial['count']==end['count']
    dot=sum(x*y for x,y in zip(initial['y'],end['y']))
    assert (dot<-.97 if car==1 else .50<dot<.94),(car,dot)
    diff=ImageChops.difference(Image.open(out/v0['file']).convert('RGB'),Image.open(out/v1['file']).convert('RGB')).getbbox()
    assert diff,(car,'no rendered change')
    hit('[data-toggle=footrest]');step(85);rest=foot();assert rest['state']==0 and max(abs(a-b) for a,b in zip(rest['y'],initial['y']))<1e-5
    info['seats'].append({'car':car,'type':'green reversible' if car==1 else 'ordinary spring-loaded press','initial':initial,'middle':middle,'end':end,'restored':rest,'before':v0,'after':v1,'changedPixelsBoundingBox':diff,'goniometer':round(math.degrees(math.acos(min(1,max(-1,dot)))),4),'angleMeaning':'model plate orientation change, not measured on actual car'})
   p.evaluate('u.dispose()');info['afterDispose']=p.evaluate('u.lab.diagnostics()')
   assert info['afterDispose']['disposed'] and not info['errors'] and not info['failed'] and not info['console'],info
   info['endJST']=now();print(mode,'pass',info['audible']['audio']['prewarm'],[z['goniometer'] for z in info['seats']],flush=True)
  finally:
   (out/'controls.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));c.close()
 b.close()
server.shutdown();server.server_close()
assert not report['externalRequests']
report['endJST']=now();(out/'controls.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
for mode,info in report['env'].items():
 if len(info['seats'])!=2:continue
 sw,sh=(385,208) if mode=='desktop' else (208,300)
 image=Image.new('RGB',(sw*2,sh*2+146),'#111d23');d=ImageDraw.Draw(image)
 font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc';f=ImageFont.truetype(font,14);small=ImageFont.truetype(font,11)
 for car,row in enumerate(info['seats']):
  for j,k in enumerate(['before','after']):
   z=row[k];im=Image.open(out/z['file']).convert('RGB');im.thumbnail((sw-6,sh-20),Image.Resampling.LANCZOS)
   x=sw*j+(sw-im.width)//2;y=sh*car;image.paste(im,(x,y));d.text((j*sw+7,y+sh-20),f"{'1号車・グリーン' if car==0 else '2号車・普通車'}　{'基準姿勢' if j==0 else '両面反転' if car==0 else '踏込み中'}",font=f,fill='#f1eee1')
 y=sh*2+6;lines=['383系 A4｜フットレスト操作　Phase 1', '制作：C（内装・足板）、E（可動位相）、F（操作UI）','撮影・実動検証：E train383_e_ultra ／ Chromium 158 SwiftShader', '客室実測の可動角ではなく展示上の近似。','撮影開始：'+report['startJST'],'無記名の原本は別保存。'+('タッチ画面相当、iPhone実機ではない。' if mode=='mobile' else 'PC画面相当、物理GPUの速度検証ではない。')]
 for i,line in enumerate(lines):d.text((9,y+21*i),line,font=f if i==0 else small,fill='#c1cdd0')
 image.save(out/(mode+'-footboard.jpg'),quality=95)
