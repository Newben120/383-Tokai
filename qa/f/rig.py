"""Agent F · isolated Playwright WebGL2 integration tests and capture helper.
No external requests. Stubs only when explicitly asked to test interface wiring
before component assembly; those captures MUST NOT enter the product gallery.
"""
from pathlib import Path as P
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse, unquote
from datetime import datetime,timezone,timedelta
from contextlib import contextmanager
import sys,json,traceback,hashlib,base64,os,io,mimetypes,time,statistics
from PIL import Image
ROOT=P(__file__).resolve().parents[2]
SITE=P(os.environ.get('BENCH_SITE') or ROOT/'site').resolve()
QA=ROOT/'qa/f'
JST=timezone(timedelta(hours=9))
def now():return datetime.now(JST).isoformat(timespec='milliseconds')
def sha(data):return hashlib.sha256(data).hexdigest()
def dump(p,data):p.write_text(json.dumps(data,ensure_ascii=False,indent=2))
def view(name):
    bits=name.split(':',4)
    if len(bits)>4 and (bits[4].startswith('{') or bits[4].startswith('[')):
        opt,end=json.JSONDecoder().raw_decode(bits[4]); tail=bits[4][end:].lstrip(':');bits=bits[:4]+[json.dumps(opt)]+([tail] if tail else [])
    result={'view':bits[0],'no':1,'time':'day','quality':'high','opt':{},'ticks':0}
    for k,v in zip(('no','time','quality','opt','ticks'),bits[1:]):
        if not v:continue
        result[k]=int(v) if k in ['no','ticks'] else json.loads(v) if k=='opt' else v
    return result
class Bench:
 def __init__(self,name,width=1024,height=576,mobile=False,dpr=1,staging=False,live=False,webgl=True,save=True):
    self.w,self.h=width,height
    self.viewport={'width':width,'height':height}
    self.mobile,self.dpr,self.live,self.staging,self.webgl,self.save=mobile,dpr,live,staging,webgl,save
    self.out=QA/(('fixture-' if staging else '')+name)
    self.out.mkdir(exist_ok=True,parents=True)
    self.meta={'phase':'383 / 1 · A4','creator':'A external & rolls, B mechanical, C interior, D light & landscape, E dynamics & sound, F viewer and assembly','render':'train383_f_ultra','qa':'train383_f_ultra','jst':now(),'viewport':self.viewport,'dpr':dpr,'mobile_emulation':mobile,'live':live,'fixture':staging,'webgl':webgl,'captures':[],'checks':[],'console':[],'errors':[],'missing':[],'failed':[]}
    self.stub={
     'a/index.js':"export function build({car}){const k=car.no===1?1:-1,p={position:[k*12,1.8,0],target:[k*10.4,1.57,0],fov:39},q={position:[-4,2.94,3],target:[-4,2.94,1.4],fov:39};return{views:{frontRoll:p,sideRoll:q,sideRollR:q}}}",
     'a/film.js':"export const status=(kind,n)=>'未確認';",
     'b/index.js':"export function build(){return {views:{}}}",
     'c/index.js':"import {positions,presets,walkVolume} from './layout.js';export function build({car,state}){const p=positions(car);return{views:presets(p),walk:walkVolume(p,()=>state.motion)}}"
    }
 def store(self):
    if self.save:dump(self.out/'session.json',self.meta)
 def route(self,r):
    url=urlparse(r.request.url);name=unquote(url.path).lstrip('/') or 'index.html'
    p=(SITE/name).resolve()
    if self.staging and name in self.stub and not p.is_file():
        return r.fulfill(body=self.stub[name],content_type='text/javascript')
    if url.hostname!='bench383.invalid' or not p.is_relative_to(SITE) or not p.is_file():
        if name!='favicon.ico':self.meta['missing'].append(name)
        return r.fulfill(status=404,body='Not found')
    mime=mimetypes.guess_type(name)[0] or 'application/octet-stream'
    if mime.startswith('text/') or name.endswith('.js'):mime+=';charset=utf-8'
    return r.fulfill(path=p,content_type=mime,headers={'cache-control':'no-store'})
 def warn(self,m):
    if m.type not in ['warning','error']:return
    self.meta['console'].append([m.type,m.text[:2000],m.location]);
    if len(self.meta['console'])<9: print('console:',m.text[:560],flush=True)
 def fail(self,e):
    self.meta['errors'].append(getattr(e,'stack',None) or str(e));print('ERROR',str(e)[:2000],flush=True)
 def __enter__(self):
    self.p=sync_playwright().start()
    self.browser=self.p.chromium.launch(executable_path=str(ROOT/'qa/browser/chromium'),headless=True,
     args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    try:
      self.context=self.browser.new_context(viewport=self.viewport,is_mobile=self.mobile,has_touch=self.mobile,device_scale_factor=self.dpr,accept_downloads=True,offline=True,service_workers='block',locale='ja-JP',timezone_id='Asia/Tokyo')
      self.page=self.context.new_page()
      self.meta['chromium']=self.browser.version
      page=self.page;page.route('**/*',self.route)
      page.on('console',self.warn);page.on('pageerror',self.fail)
      page.on('requestfailed',lambda r:self.meta['failed'].append(r.url))
      page.set_default_timeout(90000)
      if not self.live:
        page.add_init_script("const rq=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=(cb)=>cb.name==='frame'?8888:rq(cb)")
      if not self.webgl:
        page.add_init_script("const c=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(d,o){return d==='webgl2'?null:c.call(this,d,o)}")
      page.goto('https://bench383.invalid/',wait_until='domcontentloaded',timeout=90000)
      stats=page.evaluate("""async()=>{const a=window.unit=await(await import('./main.js')).exhibition;
        if(!a)return null;
        const gl=a.renderer.getContext();
        if(a.renderer.isSoftwareRenderer)return {renderer:'Canvas2D / authored CPU rasterizer',vendor:'JS',version:'CPU-1',...a.stats(),timing:a.timing};
        const ext=gl.getExtension('WEBGL_debug_renderer_info');
        return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),vendor:gl.getParameter(gl.VENDOR),version:gl.getParameter(gl.VERSION),...a.stats(),timing:a.timing}}""")
      self.meta['initial']=stats
      print('init',self.browser.version,stats and [stats['renderer'],stats['lod'],stats['triangles'],stats['draw'],round(stats["timing"]["first"])],flush=True)
      self.store()
      if stats is None:
        page.screenshot(path=self.out/'failure.png');raise ValueError('3D initialization failed')
      page.wait_for_selector('#loading',state='hidden',timeout=20000)
      return self
    except Exception as e:
      self.__exit__(*sys.exc_info());raise
 def __exit__(self,typ,e,tb):
    if e is not None:self.fail(e)
    self.meta['end']=now();self.store()
    self.browser.close();self.p.stop()
 def check(self,name,code,arg=None,required=True):
    v=self.page.evaluate(code,arg) if isinstance(code,str) else code
    self.meta['checks'].append({'test':name,'value':v,'passed':bool(v),'jst':now()});self.store()
    print('✓' if v else '✗',name,str(v)[:340],flush=True)
    if required and not v:raise AssertionError(name)
    return v
 def spin(self,ticks=1,dt=1/60,render=True):
    return self.page.evaluate("""([n,dt,doRender])=>{for(let i=0;i<n;i++)unit.update(dt);unit.ui.tick(true);
      if(doRender)unit.render();return unit.stats()}""",[ticks,dt,render])
 def shoot(self,tag,opt=None,hud=False):
    p=self.out/(tag+'.png')
    entry={'file':p.name,'input':opt,'jst':now(),'hud':hud}
    if self.meta.get('initial'):
      ans=self.page.evaluate("""async({opt,hud})=>{
       const a=unit, s=a.state, c=a.camera, gl=a.renderer.getContext(),rig=a.ui.rig;
       if(opt){
        if(opt.quality&&opt.quality!==s.qualityMode)a.setQuality(opt.quality);
        if(opt.time)s.time=opt.time;
        if(opt.opt)Object.assign(s,opt.opt);
        if(opt.view&&!rig.switchTo(opt.view,opt.no||s.selected))throw new Error('unavailable '+opt.view);
        if(opt.eye){rig.eye.fromArray(opt.eye);rig.center.fromArray(opt.target);rig.dir.subVectors(rig.center,rig.eye);
         rig.radius=rig.dir.length();rig.yaw=Math.atan2(rig.dir.z,rig.dir.x);rig.pitch=Math.atan2(rig.dir.y,Math.hypot(rig.dir.x,rig.dir.z));rig.isPreset=false;}
        if(opt.fov)rig.angle(opt.fov);
        if(opt.ticks)for(let j=0;j<opt.ticks;j++)a.update(opt.dt||1/6);
        a.update(0);a.ui.refresh();a.ui.tick(true);
       }
       const start=performance.now();let data;
       if(!hud){
        const b=await a.capture();
        data=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result.slice(r.result.indexOf(',')+1));r.readAsDataURL(b)});
       }else if(opt||typeof window.testhud==='undefined'){a.render();window.testhud=true}
       return {data,start,elapsed:performance.now()-start,stats:a.stats(),gl:a.renderer.isSoftwareRenderer?null:gl.getError(),car:s.selected,view:s.view,sky:s.time,position:c.position.toArray(),quaternion:c.quaternion.toArray(),fov:c.fov,near:c.near,far:c.far,frame:s.motion.blinds.side[s.selected-1].position,front:s.motion.blinds.front.position};
      }""",{'opt':opt,'hud':hud})
      if not hud:p.write_bytes(base64.b64decode(ans.pop('data')))
      ans.pop('data',None)
      entry.update(ans)
    if hud or not self.meta.get('initial'):self.page.screenshot(path=p,animations='disabled')
    entry['saved']=now();entry['sha256']=sha(p.read_bytes());entry['size']=list(Image.open(p).size)
    self.meta['captures'].append(entry);self.store()
    print(tag,entry['size'],round(entry.get('elapsed',0)),entry.get('stats',{}).get('triangles'),entry.get('stats',{}).get('draw'),'GL',entry.get('gl'),flush=True)
    return entry
if __name__=='__main__':
    name=sys.argv[1]; opts=sys.argv[2:]
    mob=os.getenv('MOBILE')=='1';staged=os.getenv('STAGE')=='1'
    with Bench(name,int(os.getenv('W','393' if mob else '1024')),int(os.getenv('H','852' if mob else '576')),mobile=mob,dpr=float(os.getenv('DPR','1')),staging=staged,live=os.getenv('LIVE')=='1',webgl=os.getenv('NOGL')!='1') as b:
      for i,z in enumerate(opts or ['UI','hero:1','rear:6']):
        b.shoot('%02d-%s'%(i,z.replace(':','_')[:58]),None if z=='UI' else view(z),z=='UI')
      if b.webgl:b.check('GL errors',not any(c['gl'] for c in b.meta['captures']))
      b.check('No script errors',not b.meta['errors'])
      b.check('All local files available',not b.meta['missing'] and not b.meta['failed'])

