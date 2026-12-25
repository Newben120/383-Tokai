from pathlib import Path
from importlib.util import spec_from_file_location,module_from_spec
from datetime import datetime,timezone,timedelta
import json,base64,numpy as np
root=Path(__file__).parent.resolve();spec=spec_from_file_location('br',root.parent/'browser.py');q=module_from_spec(spec);spec.loader.exec_module(q)
def now():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
out={'author':'/root/train383_e_ultra','phase':'383 A4 Phase 1','startedJST':now(),'errors':[],'failed':[],'console':[],'conditions':{},'comparisons':{},'method':'Same seed, solo car 2, 72 km/h, R400 m, 55 mm cant; paired free/forced listening modes at identical microphones. OfflineAudioContext in Chromium, no real-car sound or calibrated dBA.'}
def pwr(a):return float(np.mean(a*a))
def db(a,b):return 10*np.log10(max(a,1e-30)/max(b,1e-30))
records={}
with q.sync_playwright() as api:
 b=api.chromium.launch(executable_path=str(q.CHROMIUM),headless=True,args=['--disable-dev-shm-usage']);ctx,p=q.setup(b,False,out)
 out['browser']=b.version
 for key in ['static-auto','static-forcedIn','repeat-forcedIn','static-forcedOut','sweep-auto','sweep-forcedOut','door-auto']:
  j=p.evaluate("""async k=>(await import('./resume-20261224/acoustic_path.mjs')).test(k)""",key)
  signal=np.stack([np.frombuffer(base64.b64decode(a),dtype='<f4') for a in j['data']],axis=1).astype(float)
  assert np.isfinite(signal).all() and abs(signal).max()<1 and j['postDispose']==0
  records[key]=signal;tr=np.array(j['trace']);r=j['rate'];cross=tr[:,2]
  out['conditions'][key]={'rms':np.sqrt(pwr(signal)),'peak':float(abs(signal).max()),'mixExtrema':[float(cross.min()),float(cross.max())],'doorMax':float(tr[:,3].max()),'trace':j['trace'][::6],'mixMaxChangePer60Hz':float(np.max(np.abs(np.diff(cross))))}
  if key.startswith('sweep'):out['conditions'][key]['slopeMaxPerSample']=float(abs(np.diff(signal,axis=0)).max())
 ctx.close();b.close()
assert not out['errors'] and not out['failed'] and not any(z[0]=='error' for z in out['console'])
a,b,c=(records[k] for k in ('static-auto','static-forcedIn','static-forcedOut'))
print('calibration comparison',[(k,{x:v[x] for x in ('mixExtrema','rms','doorMax')}) for k,v in out['conditions'].items()], 'max pointwise diff',np.max(abs(a-b)),'db delta',db(pwr(a-b),pwr(b)), flush=True)
# Independent AudioContexts may differ slightly in native filtering/phase.
# Require <a single signed 16-bit delivery LSB and residual below -78 dB.
repeat=records['repeat-forcedIn']
assert np.max(abs(a-b))<1/32768 and db(pwr(a-b),pwr(b))<-78
qv=out['comparisons'];qv['fixedContextRepeatMaxAbs']=float(np.max(abs(b-repeat)));qv['autoVsPresetResidualDb']=db(pwr(a-b),pwr(b));qv['autoInsideVsFixedInsideMaxAbs']=float(np.max(abs(a-b)));qv['autoInteriorVsForcedOutsideDb']=db(pwr(a[r:2*r]),pwr(c[r:2*r]))
for (i,j,n) in [(1,2,'inside'),(3.2,3.8,'outsideAfterCross'),(5.3,5.9,'returned')]:
 a,b=(records[k][round(i*r):round(j*r)] for k in ('sweep-auto','sweep-forcedOut'))
 d=db(pwr(a-b),pwr(b));qv[n+'ResidualVsForcedOutsideDb']=d
assert qv['autoInteriorVsForcedOutsideDb']<-1
assert qv['outsideAfterCrossResidualVsForcedOutsideDb']<-32
assert qv['returnedResidualVsForcedOutsideDb']>-18
assert out['conditions']['sweep-auto']['mixExtrema']==[0.,1.] and 0<out['conditions']['sweep-auto']['mixMaxChangePer60Hz']<.17
assert out['conditions']['door-auto']['doorMax']==1
out['completedJST']=now();(root/'acoustic-path.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(qv)
