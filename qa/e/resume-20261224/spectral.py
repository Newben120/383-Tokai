"""Controlled matched-seed audio comparisons for E. Outputs metrics, not WAV files."""
import io,base64,json,sys
from pathlib import Path
from importlib.util import spec_from_file_location,module_from_spec
from datetime import datetime,timezone,timedelta
import numpy as np
root=Path(__file__).parent.resolve();spec=spec_from_file_location('q',root.parent/'browser.py');q=module_from_spec(spec);spec.loader.exec_module(q)
def now():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
report={'creator':'/root/train383_e_ultra','phase':'383 Phase 1','method':'Deterministic Web Audio output only, common seed/pose and speed, no real IEC/SPL or field recording comparator. Band powers use 2048-point Hann-windowed FFT on overlapping signal excerpts after level settles.','startedJST':now(),'errors':[],'console':[],'failed':[],'conditions':{},'comparisons':{}}
records={}
lo,hi=15000,62000 # .625..2.58 seconds (24 kHz)
def db(a,b):return float(10*np.log10(max(1e-30,a)/max(1e-30,b)))
def pw(a):
 return np.mean(np.square(a.astype(np.float64)),axis=0)
def measure(a,rate):
 a=a[lo:hi]; power=float(np.mean(pw(a))); window=np.hanning(2048)
 v=np.stack([np.abs(np.fft.rfft(a[i:i+2048]*window[:,None],axis=0))**2 for i in range(0,len(a)-2048,1024)]).mean(axis=(0,2))
 f=np.fft.rfftfreq(2048,1/rate);bands=[(20,160),(160,600),(600,1800),(1800,5200),(5200,11400)]
 return dict(power=power,peak=float(np.abs(a).max()),dc=float(np.mean(a)),bandsDbRelative={f'{l}-{h}':db(np.sum(v[(f>=l)&(f<h)]),np.sum(v)) for l,h in bands})
with q.sync_playwright() as api:
 b=api.chromium.launch(executable_path=str(q.CHROMIUM),headless=True,args=['--disable-dev-shm-usage'])
 ctx,p=q.setup(b,False,report);report['browser']=b.version
 for k in ['power','coast','brake','interior','far','trailer','roll-on','roll-off','horn-left','horn-no-left','horn-right','horn-no-right']:
  row=p.evaluate("async k=>(await import('./resume-20261224/spectral.mjs')).render(k)",k)
  a=np.stack([np.frombuffer(base64.b64decode(item),dtype='<f4') for item in row['data']],axis=1)
  assert np.all(np.isfinite(a)) and np.max(np.abs(a))<1
  records[k]=a;report['conditions'][k]={**measure(a,row['rate']),'events':row['eventCounts']}
  print(k,report['conditions'][k]['power'],flush=True)
 ctx.close();b.close()
c=report['comparisons'];q=report['conditions']
c['farVsNearDb']=db(q['far']['power'],q['power']['power'])
for k in ['coast','brake','interior','trailer']:
 c[k+'VsPowerDifferenceDb']=db(float(pw(records[k][lo:hi]-records['power'][lo:hi]).mean()),q['power']['power'])
for k in ['left','right']:
 residual=records['horn-'+k][13200:30000]-records['horn-no-'+k][13200:30000];L,R=pw(residual)
 c[k+'HornRminusLDb']=db(R,L)
c['visibleReelVsMutedDifferenceDb']=db(float(pw(records['roll-on'][24000:48000]-records['roll-off'][24000:48000]).mean()),q['roll-off']['power'])
assert c['farVsNearDb'] < -6
assert c['leftHornRminusLDb'] < -2 < 2 < c['rightHornRminusLDb']
assert c['visibleReelVsMutedDifferenceDb']>-25
for k in ['coast','brake','interior','trailer']:assert c[k+'VsPowerDifferenceDb']>-45
assert q['roll-on']['events'].get('reelOn')==1 and not q['roll-off']['events'].get('reelOn')
assert not report['errors'] and not report['failed'] and not any(x[0]=='error' for x in report['console'])
report['checkedJST']=now()
(root/'spectral.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(c,indent=2))
