"""D: reproducible paired measurements on restored/original D vs current D using the same real train modules.
Never request public network resources. Do not treat run-to-run software rasterizer times as FPS guarantees."""
from pathlib import Path
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
from datetime import datetime,timezone,timedelta
from PIL import Image
import math,json,os,argparse,statistics,sys,mimetypes,zipfile,hashlib,traceback
HOME=Path(__file__).resolve().parents[2]
HERE=HOME/'qa/d'
JST=timezone(timedelta(hours=9))
now=lambda:datetime.now(JST).isoformat(timespec='seconds')
a=argparse.ArgumentParser()
a.add_argument('label');a.add_argument('views',nargs='*',help='view:time:quality:lamp')
a.add_argument('--base',action='store_true',help='original D from Recovery ZIP, current A/B/C/E')
a.add_argument('--width',type=int,default=896);a.add_argument('--height',type=int,default=504)
a.add_argument('--browser',default=os.environ.get('TRAIN383_CHROME',str(HOME/'qa/browser/chromium')))
a.add_argument('--software',action='store_true',help='exercise F actual CPU/Canvas2D renderer and D software world')
a.add_argument('--curve',type=float,default=0,help='signed curve radius in metres; 0 means straight')
a.add_argument('--cant',type=float,default=0,help='signed superelevation mm')
a.add_argument('--frames',type=int,default=0)
args=a.parse_args()
if not args.label.replace('-','').replace('_','').isalnum():sys.exit('Invalid label')
out=(HERE/'d2'/args.label);out.mkdir(parents=True,exist_ok=True)
base=zipfile.ZipFile(HOME.parent/'input/383-Phase1-Recovery.zip') if args.base else None
def resolve(route):
    u=urlparse(route.request.url)
    rel=unquote(u.path).lstrip('/');path=(HOME/rel).resolve()
    if u.hostname!='train383.invalid' or not(path.is_relative_to(HOME/'site') or path.is_relative_to(HERE)):
        return route.fulfill(status=404,body='Unavailable')
    if base and rel.startswith('site/d/') and rel in base.namelist():
        return route.fulfill(body=base.read(rel),content_type=mimetypes.guess_type(rel)[0] or 'application/octet-stream')
    if not path.is_file():return route.fulfill(status=404,body='Not found')
    return route.fulfill(path=path)
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def run():
    rec=dict(agent='/root/train383_d_ultra',contributors='A: shell, B: running, C: interior, D: graphics/shots/technical record, E: state; D component harness, not Sites/UI QA.',phase='383 Phase 1',variant=args.label,scene='actual-A4-all-modules',dVersion='restore v3' if base else 'D2 work',
             checked=now(),source_sha256={p.relative_to(HOME).as_posix():(hashlib.sha256(base.read(p.relative_to(HOME).as_posix())).hexdigest() if base and p.parent.name=='d' and p.relative_to(HOME).as_posix() in base.namelist() else sha(p)) for k in 'abcde' for p in sorted((HOME/'site'/k).glob('*.js'))},
             viewport=[args.width,args.height],dpr=1,device='Offscreen Chromium via Playwright; not a hardware/phone test.',gl_errors=[],js_errors=[],console=[],tests=[])
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=args.browser,headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling','--no-first-run'])
        page=b.new_page(viewport={'width':args.width,'height':args.height},has_touch=args.width<600,is_mobile=args.width<600)
        page.route('**/*',resolve)
        page.on('console',lambda m:rec['console'].append(m.text) if m.type in ('error','warning') else None)
        page.on('pageerror',lambda e:rec['js_errors'].append(str(e)))
        try:
            page.goto('https://train383.invalid/qa/d/actual.html?other=ab'+('&software=1' if args.software else ''),wait_until='load',timeout=120000)
            page.wait_for_function('!!window.trial',timeout=120000)
            rec['environment']=page.evaluate('()=>trial.init');rec['boot']=page.evaluate('()=>trial.boot');print(rec['environment'],flush=True)
            for i,view in enumerate(args.views or ['train','side','salon1','salon2','frontRoll1','sideRoll1','head:night']):
                fields=view.split(':');view=fields[0];time=fields[1] if len(fields)>1 else 'day';q=fields[2] if len(fields)>2 else 'standard';light=int(fields[3]) if len(fields)>3 else 1
                opt={'view':view,'time':time,'q':q,'lights':light,'k':1/args.curve if args.curve else 0,'bank':math.atan2(args.cant,1067)}
                res=page.evaluate('([o,n])=>trial.sample(o,n)',[opt,args.frames])
                timestamp=now();name=f'{i:02d}-{view}-{time}-{q}-{light}.png';page.screenshot(path=out/name)
                img=Image.open(out/name).convert('L');hist=img.histogram();pixels=img.width*img.height
                rec['tests'].append(dict(input=opt,result=res,file=name,shot=timestamp,saved=now(),sha256=sha(out/name),mean=sum(v*n for v,n in enumerate(hist))/pixels,shadows=sum(hist[:9])/pixels,clipped=sum(hist[250:])/pixels))
                if res['gl']:rec['gl_errors'].append([view,res['gl']])
                print(name,round(res['time']),res['calls'],res['triangles'],res['gl'],flush=True)
                (out/'render.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2))
        except Exception as e:rec['js_errors'].append(str(e));traceback.print_exc()
        finally:b.close();(out/'render.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2))
    if rec['js_errors'] or rec['gl_errors'] or not rec['tests']:sys.exit(1)
if __name__=='__main__':run()
