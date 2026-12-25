"""E 2026-12-24: run the unmodified v3 fixture against the restored Site modules.
Render Web Audio internally; return diagnostics, not externally sourced recordings.
Run from the work root: python qa/e/resume-20261224/component_audio.py
"""
from datetime import datetime, timezone, timedelta
from pathlib import Path
from importlib.util import spec_from_file_location,module_from_spec
import sys,json
here=Path(__file__).resolve().parent
spec=spec_from_file_location('baseline',here.parent/'browser.py')
old=module_from_spec(spec);spec.loader.exec_module(old)
def now():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
with old.sync_playwright() as api:
    browser=api.chromium.launch(executable_path=str(old.CHROMIUM),headless=True,args=['--disable-dev-shm-usage','--autoplay-policy=user-gesture-required'])
    log=dict(author='/root/train383_e_ultra',phase='383 Phase 1',started=now(),browser=browser.version,method='OfflineAudioContext numerical rendering plus user-action component fixture; not physical speaker verification or verified train sound',live=[],offline={},errors=[],console=[],failed=[])
    try:
        for mobile in [False,True]:
            context,p=old.setup(browser,mobile,log)
            log['live'].append(old.live(p,mobile))
            if not mobile:
                for kind in old.ALL:
                    result=p.evaluate('k=>audioTest.render(k)',kind)
                    assert result['disposed']['voices']==0 and result['disposed']['shots']==0
                    assert 0<result['rms']<=result['peak']<1,kind
                    vals={k:result[k] for k in ['kind','rate','sec','peak','rms','p95JS','maxJS']}
                    vals.update({k:result['before'][k] for k in ['voices','highWater','triggered','events','sampleBytes']})
                    log['offline'][kind]=vals
                    (here/'audio-current.json').write_text(json.dumps(log,ensure_ascii=False,indent=2))
                    print(kind,vals['rms'],flush=True)
            context.close()
        log['finished']=now()
        assert not log['errors'] and not log['failed'] and not any(t[0]=='error' for t in log['console'])
    finally:
        browser.close()
        (here/'audio-current.json').write_text(json.dumps(log,ensure_ascii=False,indent=2))
