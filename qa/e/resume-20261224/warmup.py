"""Measure true same-origin module worker / deterministic CPU fallback.
A local loopback-only test server is necessary: Web Worker requests are not
guaranteed to pass through a page-only Playwright request fixture. No outside
network or permission overrides. Compile files are not modified or hosted.
"""
from pathlib import Path as P
import sys,threading,json,time,socket
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from datetime import datetime,timezone,timedelta
from playwright.sync_api import sync_playwright
h=P(__file__).resolve().parent;w=h.parents[2]
def stamp():return datetime.now(timezone(timedelta(hours=9))).isoformat(timespec='seconds')
class Local(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=w,**k)
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path=='/check':
   d=b'<!DOCTYPE html><meta charset=utf-8><title>exhibition sound worker test</title><button>sound</button>'
   self.send_response(200);self.send_header('content-type','text/html');self.send_header('content-length',str(len(d)));self.end_headers();self.wfile.write(d)
  elif self.path in ['/site/e/foley.js','/site/e/foley-worker.js','/site/e/track.js']:
   super().do_GET()
  elif self.path=='/favicon.ico':
   self.send_response(204);self.end_headers()
  else:self.send_error(404)
server=ThreadingHTTPServer(('127.0.0.1',0),Local);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as api:
 b=api.chromium.launch(executable_path=str(w/'qa/browser/chromium'),args=['--disable-dev-shm-usage'],headless=True)
 r={'creator':'/root/train383_e_ultra','browser':b.version,'startedJST':stamp(),'rows':{},'pageErrors':[],
    'scope':'Isolated 24 kHz transient generation in Chromium (not actual phone, frame rate, cloud distribution or perceived sound). 14 exact buffers; deferred until sound enable; worker not required.'}
 for mode in ['enabled','cancel-cooperative','constructor-denied']:
  c=b.new_context();p=c.new_page();p.on('pageerror',lambda e:r['pageErrors'].append(str(e)));p.goto(f'http://127.0.0.1:{server.server_address[1]}/check')
  # Create but do not play an AudioBuffer; worker preparation never attaches
  # an AudioNode to a destination and therefore cannot produce unsolicited sound.
  result=p.evaluate("""async mode=>{
    const {createSamples}=await import('/site/e/foley.js');
    if(mode==='constructor-denied')window.Worker=class{constructor(){throw new Error('QA: worker unavailable')}};
    const ctx=new AudioContext(),bank=createSamples(ctx),reference=createSamples(ctx),wait=n=>new Promise(r=>setTimeout(r,n));
    const start=performance.now(),idle=bank.stats();await wait(40);if(bank.stats().attempted!==0)throw Error('spurious prewarm');
    bank.warm();
    const boot=bank.stats();let resumed;
    if(mode==='cancel-cooperative'){
      bank.cool();let paused=bank.stats();if(paused.state!=='paused')throw Error('failed pause');
      await wait(70);if(bank.stats().prepared!==0)throw Error('work leaked past pause');bank.warm();resumed=bank.stats();
    }
    for(let n=0;n<300&&bank.stats().state==='working';n++)await wait(20);
    const end=bank.stats(),prepMS=performance.now()-start;
    if(mode==='constructor-denied'&&end.state!=='fallback')throw Error('no fallback');
    if(mode!=='constructor-denied'&&end.prepared!==14)throw Error('did not complete: '+JSON.stringify(end));
    const keys=['release','joint0','joint1','joint2','compressor','doorOpen','doorClose','horn','pantoUp','pantoDown','releaseShort','apply','blend','swivel'];
    const results=[];
    for(const k of keys){
      let t=performance.now(),cold=reference.get(k).getChannelData(0),coldMS=performance.now()-t;
      t=performance.now();let warm=bank.get(k).getChannelData(0),accessMS=performance.now()-t;
      if(cold.length!==warm.length)throw Error('length');
      let err=0;for(let i=0;i<cold.length;i++)err=Math.max(err,Math.abs(cold[i]-warm[i]));
      if(err!==0)throw Error('PCM changed for '+k);
      results.push({name:k,sampleCount:cold.length,coldMS,accessMS,maxDifference:err});
    }
    const desc=bank.stats(),cachedBytes=bank.bytes();bank.clear();reference.clear();await ctx.close();
    return {idle,boot,resumed,end,lookup:desc,prepMS,results,cachedBytes,afterDispose:bank.stats(),noAudioOutput:true};
  }""",mode)
  assert result['afterDispose']['keys']==0 and result['afterDispose']['state']=='disposed'
  r['rows'][mode]=result;print(mode,result['end'],round(result['prepMS']),flush=True);c.close()
 b.close()
server.shutdown();server.server_close()
r['finishedJST']=stamp();assert not r['pageErrors']
(h/'warmup.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
