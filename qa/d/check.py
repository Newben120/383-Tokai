"""Isolated component harness, no external requests. Never present fixture blocks as the actual train."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse,unquote
from datetime import datetime,timezone,timedelta
import sys,json,traceback,statistics,os
HOME=Path(__file__).resolve().parents[2]
HERE=HOME/'qa/d'
JST=timezone(timedelta(hours=9))
def now():
    return datetime.now(JST).isoformat(timespec='milliseconds')
def resolve(route):
    u=urlparse(route.request.url)
    path=(HOME/unquote(u.path).lstrip('/')).resolve()
    if u.hostname!='train383.invalid' or not path.is_relative_to(HOME) or not path.is_file() or not(path.is_relative_to(HOME/'site') or path.is_relative_to(HERE)):
        if u.path!='/favicon.ico': print("Missing",path,flush=True)
        return route.fulfill(status=404,body='Unavailable')
    route.fulfill(path=path,headers={'cache-control':'no-store'})
def presets(kind):
    if kind=='pass1':
        for view in ['glass','rail','train','pole','cab','aerial','hardware','field']:
            yield ({'view':view},0)
    if kind=='pass2':
        for v in ['train','side','cab','aerial','glass','hardware','field','long','rail','neutral']:
            yield ({'view':v,'q':'high'},0)
    if kind=='light':
        for t in ['day','morning','evening','night','overcast']:
            for v in ['train','neutral','cab','rail','side']:
                yield ({'view':v,'time':t,'q':'high'},0)
            if t=='night':
                for v in ['cab','head','tail']:
                    for lights,reverse in [(0,False),(1,False),(1,True)]:
                        yield ({'view':v,'time':'night','q':'high','lights':lights,'reverse':reverse},0)
    if kind=='qa':
        for q in ['standard','low','high','ultra']:
            yield ({'view':'side','q':q},5)
            for sign in [-1,1]:
                yield ({'view':'bend','k':sign/300,'bank':sign*.098,'q':q},1)
            for view in ['pole','hardware']:
                yield ({'view':view,'k':1/300,'bank':.098,'q':q},0)
    if kind=='mobile':
        for v in ['glass','cab','rail','train','field','hardware']:
            yield ({'view':v,'q':'standard'},1)
    if kind=='custom':
        for v in sys.argv[2:]:
            vals=['','day','high','1'];parts=v.split(':');vals[:len(parts)]=parts
            yield ({'view':vals[0],'time':vals[1],'q':vals[2],'lights':int(vals[3])},0)
def main(kind):
    w,h=(393,852) if kind=='mobile' else (int(os.getenv('WIDTH','960')),int(os.getenv('HEIGHT','540')))
    out=HERE/os.getenv('OUT',kind)
    out.mkdir(parents=True,exist_ok=True)
    rec={'agent':'train383_phase1_d','phase':'383/1 D lighting & test track fixture, not the train',
       'viewport':[w,h],'dpr':1,'jst':now(),'tests':[],'console':[],'errors':[],'failed':[]}
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=str(HOME/"qa/browser/chromium"),headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling'])
        page=b.new_page(viewport={'width':w,'height':h},is_mobile=kind=='mobile',has_touch=kind=='mobile')
        page.route('**/*',resolve)
        def msg(m):
            if m.type in {'error','warning'}:
                rec['console'].append(m.text)
                if len(rec['console'])<=6: print(m.text[:780],flush=True)
        def err(e):
            rec['errors'].append(str(e));print(str(e)[:1200],flush=True)
        page.on('console',msg);page.on('pageerror',err)
        page.on('requestfailed',lambda r:rec['failed'].append(r.url))
        try:
            page.goto('https://train383.invalid/qa/d/'+os.getenv('FIXTURE','fixture.html'),wait_until='load',timeout=120000)
            page.wait_for_function('!!window.trial',timeout=90000)
            rec['boot']=page.evaluate('()=>({init:trial.init,boot:trial.boot,ready:trial.ready})')
            print(rec['boot'],flush=True)
            for i,(opt,n) in enumerate(presets(kind)):
                name='%02d-%s-%s-%s'%(i,opt['view'],opt.get('time','day'),opt.get('q','standard'))
                res=page.evaluate('([opt,n])=>trial.sample(opt,n)',[opt,n])
                frames=res.get('frames',[])
                if frames:
                    res.update({'median':statistics.median(frames),'p95':sorted(frames)[int((len(frames)-1)*.95)]})
                shot=now()
                page.screenshot(path=out/(name+'.png'))
                rec['tests'].append({'shot':shot,'saved':now(),'file':name+'.png','input':opt,'result':res})
                print(name,'frame',round(res['time'],1),'tris',res['triangles'],'calls',res['calls'],'gl',res['gl'],flush=True)
                (out/'render.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2))
        except Exception as e:
            err(e);traceback.print_exc()
        finally:
            b.close()
            (out/'render.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2))
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'pass1')
