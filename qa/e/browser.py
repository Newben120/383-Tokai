"""Agent E — closed Web Audio component tests and synthesized reference clips.
This harness has no train graphics; it tests the actual audio/controller modules.
No web server, real network request, real train recording, or externally supplied code.
"""
import json,base64,wave,sys,hashlib
from datetime import datetime,timedelta,timezone
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
HERE=ROOT/'qa/e'
AUDIO=HERE/'audio'
CHROMIUM=ROOT/'qa/browser/chromium'
ORIGIN='https://e383.invalid'
def now():
    return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
def local(route):
    u=urlsplit(route.request.url)
    f=(ROOT/unquote(u.path).lstrip('/')).resolve()
    allow=f.is_relative_to(ROOT/'site/e') or f.is_relative_to(ROOT/'site/vendor') or f.is_relative_to(HERE) or f in {ROOT/'site/a/layout.js',ROOT/'site/a/register.js',ROOT/'site/spec.js',ROOT/'site/rolls.js'}
    if u.hostname!='e383.invalid' or not allow or not f.is_file() or f.suffix not in {'.js','.mjs','.html'}:
        return route.fulfill(status=404,body='No such fixture')
    route.fulfill(path=f,content_type='text/html; charset=utf-8' if f.suffix=='.html' else 'text/javascript; charset=utf-8',headers={'cache-control':'no-store'})
def setup(browser,is_mobile,log):
    w,h=(393,852) if is_mobile else (1280,720)
    c=browser.new_context(offline=True,service_workers="block",viewport={"width":w,"height":h},device_scale_factor=1,has_touch=is_mobile,is_mobile=is_mobile)
    p=c.new_page()
    c.route("**/*",local)
    p.on("pageerror",lambda m:log["errors"].append(str(m)))
    p.on("console",lambda m:log["console"].append([m.type,m.text[:900]]) if m.type in {"error","warning"} else None)
    p.on('requestfailed',lambda r: log['failed'].append(r.url))
    p.goto(ORIGIN+"/qa/e/fixture.html",wait_until="load")
    p.wait_for_function("!!window.audioTest",timeout=15000)
    return c,p
def live(p,touch):
    def button(id):
        l=p.locator('#'+id)
        if touch: l.tap()
        else: l.click()
    def call(key="state"):
        return p.evaluate("audioTest."+key+"()")
    blank=call()
    assert blank['context']=='none' and not blank['audio']
    denied=call('fail')
    assert not denied['ok'] and denied['position']>8 and denied['diag']['error']=='mocked deny'
    call('restart')
    out={'mobileEmulation':touch,'size':p.viewport_size,'blank':blank,'denied':denied,'rounds':[]}
    for cycle in range(2):
        call('restart')
        button('trigger')
        p.wait_for_function("audioTest.state().context==='running'&&document.querySelector('#result').textContent==='running'")
        button('horn')
        p.wait_for_function("audioTest.state().horns>="+str(cycle+1))
        on=call('drive')
        assert on['audio']['voices']>0 and on['audio']['events'].get('horn')==1
        p.wait_for_timeout(65)
        after=call('step')
        assert after['audio']['spooling'] and after['roll']['moving']
        button('mute')
        p.wait_for_function("audioTest.state().context==='suspended'")
        off=call()
        assert off['audio']['muted']
        button('trigger')
        p.wait_for_function("audioTest.state().context==='running'")
        p.wait_for_timeout(70)
        back=call('step')
        assert back['audio']['voices']==on['audio']['voices']
        end=call('destroy')
        assert end['disposed'] and end['audio'] is None
        out['rounds'].append({'triggerMs':on['started'],'triggerRate':on['rate'],'voices':on['audio']['voices'],
          'events':after['audio']['events'],'angle':after['roll']['position'],'muted':off['audio']['muted'],'paused':off['context'],
          'resumed':back['context'],'disposed':end['disposed']})
    return out
def offline(p,kind):
    data=p.evaluate("x=>audioTest.render(x)",kind)
    assert data['disposed']['voices']==0 and data['disposed']['shots']==0
    assert data['peak']>0 and data['rms']>0
    header=AUDIO/(kind+'.json')
    header.write_text(json.dumps(data,ensure_ascii=False,indent=2))
    pcm=bytearray()
    for a in range(0,data['bytes'],786432):
        b=min(a+786432,data['bytes'])
        pcm.extend(base64.b64decode(p.evaluate("x=>audioTest.pageChunk(x)",[a,b])))
    assert len(pcm)==data['bytes']
    path=AUDIO/(kind+'.wav')
    with wave.open(str(path),"wb") as w:
        w.setparams((2,2,data['rate'],0,'NONE','not compressed'))
        w.writeframes(pcm)
    item={key:data[key] for key in ('kind','rate','sec','peak','rms','scheduled','elapsed','p95JS','maxJS','afterShots')}
    item.update({key:data['before'][key] for key in ('voices','highWater','triggered','skipped','sampleBytes','events')})
    item.update({'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'jst':now()})
    return item
ALL=['speed-65','speed-80','speed-100','speed-120','accel','brakes','blind','blind-muted','blind-side1','events','events-inside','switch','static','pan','lowrate','loadtest','speed-80-power-inside','speed-80-coast','speed-80-brake','demo']
def main():
    cmds=sys.argv[1:] or ['live','all']
    wanted=ALL if 'all' in cmds else [c for c in cmds if c!='live']
    assert all(k in ALL for k in wanted)
    AUDIO.mkdir(exist_ok=True)
    with sync_playwright() as api:
        b=api.chromium.launch(executable_path=str(CHROMIUM),headless=True,args=['--disable-dev-shm-usage','--autoplay-policy=user-gesture-required'])
        log={'author':'train383_phase1_e','phase':1,'timestampJST':now(),'browser':b.version,'scope':'Web Audio modules, offline transport; no Site, GPU or physical device claim','offline':{},'live':[],'errors':[],'failed':[],'console':[]}
        for mobile in [False,True]:
            if mobile and 'live' not in cmds:continue
            ctx,p=setup(b,mobile,log)
            if 'live' in cmds:
                log['live'].append(live(p,mobile));print('live pass',mobile,flush=True)
            if not mobile:
                for k in wanted:
                    t=offline(p,k)
                    log['offline'][k]=t
                    print(k,round(t['peak'],5),round(t['rms'],5),round(t['scheduled']),round(t['elapsed']),t['highWater'],flush=True)
            ctx.close()
        b.close()
    log['finishedJST']=now()
    final=HERE/('browser-test.json' if 'all' in cmds else 'browser-partial.json')
    final.write_text(json.dumps(log,ensure_ascii=False,indent=2))
    assert not log['errors'] and not log['failed'] and not any(t[0]=='error' for t in log['console']),log['errors']+log['failed']+log['console']
    print("PASS",len(log['offline']),"offline runs,",len(log['live']),"live fixtures")
if __name__=='__main__':main()

