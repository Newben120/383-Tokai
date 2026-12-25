"""E | Real-time (not OfflineAudioContext) lifecycle and pending-foley tests.
No sound is exported. Playwright triggering a genuine activated browser event.
"""
from pathlib import Path
from importlib.util import spec_from_file_location,module_from_spec
from datetime import datetime,timezone,timedelta
import json
here=Path(__file__).resolve().parent
spec=spec_from_file_location('old',here.parent/'browser.py')
base=module_from_spec(spec);spec.loader.exec_module(base)
def stamp():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
log={'createdBy':'/root/train383_e_ultra','scope':'headless Chromium real-time AudioContext lifecycle; no validation on physical iOS / speakers','startedJST':stamp(),'errors':[],'failed':[],'console':[],'results':[]}
with base.sync_playwright() as p:
 browser=p.chromium.launch(executable_path=str(base.CHROMIUM),headless=True,args=['--disable-dev-shm-usage','--autoplay-policy=user-gesture-required'])
 log['browser']=browser.version
 for isMobile in [False,True]:
  context,page=base.setup(browser,isMobile,log)
  page.evaluate("""async()=>{ audioTest.destroy();const {fixture}=await import('./fixture.mjs'),{build}=await import('../../site/e/index.js');
   window.setupSpecies=(opt={})=>{ const f=fixture({...opt,muted:true});window.f=f;window.l=build(f);
    document.getElementById('trigger').onclick= async()=>{document.querySelector('#result').textContent='opening';
     const ok=await l.unlock();f.state.muted=!ok;l.update(f.state,1/60);
     document.querySelector('#result').textContent=ok?'ready':'failed'};
   };window.brake=()=>{f.state.door=true;for(let i=0;i<260;i++)l.update(f.state,1/120);return l.diagnostics()};
   window.read=()=>({...l.diagnostics(),motionTime:f.state.motion.time,now:performance.now(),door:f.state.motion.door});
   window.mute=()=>{f.state.muted=true;l.update(f.state,0)}; }""")
  ev=page.evaluate
  for mode in ['idle','mute','close','solo-no-cab','solo-cab6','demo-first','demo-cancelled','demo-muted']:
   loc=page.locator('#trigger');opt={'solo':True,'selected':2 if 'no-cab' in mode else 6} if 'cab' in mode else {}
   ev('opt=>setupSpecies(opt)',opt)
   if mode.startswith('demo-'):
    if mode=='demo-muted':
     ev('l.startDemo();l.update(f.state,.03)')
    else:
     ev('cancel=>{document.getElementById("trigger").onclick=async()=>{const p=l.unlock();l.startDemo();if(cancel)l.stopDemo();const ok=await p;f.state.muted=!ok;l.update(f.state,1/60)}}',mode=='demo-cancelled')
    if mode!='demo-muted':
     if isMobile:loc.tap()
     else:loc.click()
     page.wait_for_function("l.diagnostics().context==='running' && !l.diagnostics().audio.muted")
    got=ev('l.diagnostics()');ev('l.dispose()')
    if mode=='demo-first':assert got['audio']['events'].get('release')==1 and got['pendingSound'],got
    elif mode=='demo-cancelled':assert not got['audio']['events'].get('release') and not got['pendingSound'],got
    else:assert got['context']=='none' and got['audio'] is None and not got['pendingSound'],got
    log['results'].append({'mode':mode,'mobileEmulation':isMobile,'audioContext':got['context'],'events':got['audio']['events'] if got['audio'] else {},'pending':got['pendingSound']});continue
   if isMobile:loc.tap()
   else:loc.click()
   page.wait_for_function("document.querySelector('#result').textContent==='ready' && l.diagnostics().context==='running'")
   if mode.startswith('solo'):
    got=ev('l.horn()'); assert got==(mode=='solo-cab6'),(mode,got)
    out=dict(mode=mode,hornAccepted=got,events=ev('l.diagnostics().audio.events'))
   else:
    start=ev('brake(); read()'); assert start['pendingSound'] and start['door']==1 and start['audio']['events'].get('latch')==1
    if mode=='idle':
     page.wait_for_function("l.diagnostics().audio.events.compressor===1",timeout=6500)
     result=ev('read()');assert result['motionTime']==start['motionTime'] and not result['pendingSound']
     out=dict(mode=mode,elapsedWallMs=result['now']-start['now'],simulatedTimeBefore=start['motionTime'],simulatedTimeAfter=result['motionTime'],events=result['audio']['events'])
    elif mode=='mute':
     ev('mute()');page.wait_for_function("l.diagnostics().context==='suspended'")
     page.wait_for_timeout(1700);result=ev('read()');assert not result['pendingSound'] and not result['audio']['events'].get('compressor')
     if isMobile:loc.tap()
     else:loc.click()
     page.wait_for_function("l.diagnostics().context==='running' && !l.diagnostics().audio.muted")
     page.wait_for_timeout(100);assert not ev("l.diagnostics().pendingSound")
     out=dict(mode=mode,contextAfterMute=result['context'],cancelled=True,resumed=ev("l.diagnostics().context"),events=result['audio']['events'])
    else:
     ev('l.dispose()');page.wait_for_timeout(1730);result=ev('read()');assert not result['pendingSound'] and result['audio'] is None and result['disposed']
     out=dict(mode=mode,closed=True,pendingAfterClose=result['pendingSound'])
   ev('l.dispose()');out['mobileEmulation']=isMobile;log['results'].append(out)
   print(out,flush=True)
  context.close()
 browser.close()
log['finishedJST']=stamp();(here/'audio-idle.json').write_text(json.dumps(log,ensure_ascii=False,indent=2))
assert not log['errors'] and not log['failed'] and not any(x[0]=='error' for x in log['console'])
