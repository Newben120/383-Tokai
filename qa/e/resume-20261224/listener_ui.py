"""Native keyboard/touch input crosses a tilted body. Not a handset benchmark."""
from pathlib import Path as P
from datetime import datetime,timezone,timedelta
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import threading,json
r=P(__file__).resolve().parent;w=r.parents[2]
def now():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='milliseconds')
class Local(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=w/'site',**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Local);threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_address[1])
out={'creator':'/root/train383_e_ultra','phase':'383 A4 Phase 1','at':now(),'environment':'Real local same-origin application / Chromium 158 / authored Canvas2D CPU fallback. Predetermined 60 Hz camera simulation while real audio clock runs, NOT an FPS measurement. Native keyboard on desktop, native Chromium touch events reaching the production joystick on mobile emulation. No actual phone.','cases':{}}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(w/'qa/browser/chromium'),headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--autoplay-policy=user-gesture-required'])
 for typ,sz in [('desktop',(1000,625)),('mobile',(393,852))]:
  mobile=typ=='mobile';c=b.new_context(viewport={'width':sz[0],'height':sz[1]},device_scale_factor=1,has_touch=mobile,is_mobile=mobile,service_workers='block',locale='ja-JP')
  p=c.new_page();p.set_default_timeout(120000);row={'errors':[],'requestsFailed':[],'external':[],'controls':[],'traces':[]};out['cases'][typ]=row
  p.on('pageerror',lambda e:row['errors'].append(str(e)));p.on('requestfailed',lambda e:row['requestsFailed'].append(e.url));p.on('request',lambda e:row['external'].append(e.url) if not e.url.startswith((url,'blob:','data:')) else None)
  p.add_init_script("const rq=requestAnimationFrame;window.requestAnimationFrame=cb=>cb.name==='frame'?8888:rq.call(window,cb)")
  p.goto(url+'/?render=cpu',wait_until='domcontentloaded');p.evaluate("async()=>{window.u=await(await import('./main.js')).exhibition;if(!u)throw Error('No exhibition')}")
  p.wait_for_selector('#loading',state='hidden');a=p.locator('#audio');a.tap() if mobile else a.click()
  p.evaluate("()=>{u.ui.rig.switchTo('walk',2);u.update(0);u.ui.rig.switchTo('free',2);u.update(0);u.ui.tick(true)}");p.wait_for_timeout(130)
  p.evaluate("u.update(0)")
  defs="window.traceRoom=async n=>{let arr=[];for(let i=0;i<n;i++){u.update(1/60);const t=u.lab.diagnostics().audio.listener;arr.push([+u.ui.rig.eye.z.toFixed(5),+t.mix.toFixed(5),t.auto,t.car]);await new Promise(ok=>setTimeout(ok,20));}return arr}"
  p.evaluate(defs);start=p.evaluate("traceRoom(3)");assert start[-1][1:]==[1,True,2],start
  cdp=c.new_cdp_session(p) if mobile else None
  for stage,sign in [('leave',1),('enter',-1)]:
   if mobile:
    stick=p.locator('#stick');assert stick.is_visible();f=stick.bounding_box();ex=f['x']+f['width']*(.5+.34*sign);ey=f['y']+f['height']*.5
    hit=p.evaluate("([x,y])=>document.elementFromPoint(x,y)?.closest('#stick')?.id",[ex,ey]);assert hit=='stick',hit
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':ex,'y':ey,'id':1,'force':.72}]})
    row['controls'].append({'stage':stage,'input':'touch down on '+hit,'point':[ex,ey]})
   else:
    key='d' if sign==1 else 'a';p.keyboard.down(key);row['controls'].append({'stage':stage,'input':'keyboard '+key})
   trace=p.evaluate("traceRoom(29)")
   if mobile:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   else:p.keyboard.up(key)
   trace.extend(p.evaluate("traceRoom(4)"));row['traces'].append(trace)
   assert trace[-1][1]==(0 if stage=='leave' else 1),(typ,stage,trace)
   assert any(0<sample[1]<1 for sample in trace),trace
  assert row['traces'][-1][-1][3]==2 and not row['errors'] and not row['external'] and not row['requestsFailed']
  p.evaluate('u.dispose()');assert p.evaluate('u.lab.diagnostics().disposed');row['end']=now()
  print(typ,row['controls'],[t[-1] for t in row['traces']],flush=True);c.close()
 b.close()
srv.shutdown();srv.server_close();out['end']=now();(r/'listener-ui.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
