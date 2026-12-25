"""F: synchronized draw timings. No readback PNG overhead; no claims about hardware GPUs.
Use NOGL=1 for the independent Canvas2D compatibility path. All live visible cars included.
Each measurement has a fixed viewport, time and camera/quality, identical across retries.
"""
from rig import *
import platform
tag=sys.argv[1];vp=(393,852) if os.getenv('MOBILE')=='1' else (896,504)
with Bench(tag,*vp,mobile=vp[0]==393,webgl=os.getenv('NOGL')!='1') as b:
 f=b.out/'measurements.json';results=[]; trials=int(os.getenv('TRIALS','8'));warms=int(os.getenv('WARM','3'))
 gl=os.getenv('NOGL')!='1';params=[('hero',1,'low'),('hero',1,'standard'),('hero',1,'high'),('hero',1,'ultra'),('all',1,'standard'),('salon',2,'standard'),('sideRoll',2,'high'),('underR',2,'high')]
 for view,no,q in params:
  ans=b.page.evaluate("""async ([view,no,quality,trials,warms])=>{const u=unit,s=u.state,gl=u.renderer.getContext(),pix=new Uint8Array(4);const R=u.ui.rig;u.setQuality(quality);R.switchTo(view,no);s.time='day';u.update(0);const times=[];
   for(let i=0;i<trials+warms;i++){await new Promise(r=>setTimeout(r,14));const t=performance.now();u.update(1/60);u.render();if(!u.renderer.isSoftwareRenderer)gl.readPixels(2,2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix);const dt=performance.now()-t;if(i>=warms)times.push(dt)}
   const result=u.stats(); return {view,no,quality,times,result,gl:u.renderer.isSoftwareRenderer?null:gl.getError()}}""",[view,no,q,trials,warms])
  t=ans['times'];ans['median_ms']=statistics.median(t);ans['p90_ms']=sorted(t)[int((len(t)-1)*.9)];ans['equivalent_fps']=1000/ans['median_ms'];results.append(ans)
  dump(f,{'initial':b.meta['initial'],'backend':b.meta['initial']['renderer'],'phase':'A4/Phase1','software':'Chromium '+b.browser.version,'processor':platform.processor(),'system':platform.machine(),'viewport':vp,'dpr':1,'time':'day','sampling':'fixed render calls measured, update + synchronizing readPixels(1x1) for WebGL; no PNG or compositor; other team tests concurrent, not a GPU or iPhone benchmark','warmups':warms,'trials':trials,'results':results,'jst':now()});print(view,q,round(ans['median_ms'],1),round(ans['equivalent_fps'],2),ans['result']['draw'],ans['result']['triangles'],flush=True)
 b.check('All views rendered without a WebGL error',not any(z['gl'] for z in results));b.check('No script errors',not b.meta['errors'])
