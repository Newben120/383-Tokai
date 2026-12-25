"""F: repeat UI/camera/quality/weather switches; distinguish measurement from 'no leaks' proof."""
from rig import *
cpu=os.getenv('NOGL')=='1';n=int(os.getenv('LOOPS','8'));name='lifecycle-cpu' if cpu else 'lifecycle-gl'
with Bench(name,520,320,webgl=not cpu) as b:
 p=b.page;cd=b.context.new_cdp_session(p)
 def snapshot(loop):
  cd.send('HeapProfiler.collectGarbage');d=cd.send('Runtime.getHeapUsage');base=p.evaluate('()=>{const s=unit.stats();return {geometry:s.geometries,textures:s.textures,programs:s.materials,draw:s.draw,triangles:s.triangles,ui:document.querySelectorAll("*").length,renderer:s.backend}}')
  return {'loop':loop,'heapBytes':d['usedSize'],'backingStorageBytes':d.get('backingStorageSize'),**base}
 result=[]
 for j in range(n+1):
  # Each loop ends at the same camera, quality, weather, viewport and focus.
  for i,(v,q,car,sky) in enumerate([('rear','low',6,'evening'),('underR','standard',2,'overcast'),('sideRoll','low',2,'night'),('hero','standard',1,'day')]):
   p.evaluate("""([v,q,n,t,draw])=>{const a=unit;a.ui.rig.switchTo(v,n);a.setQuality(q);a.state.time=t;a.ui.open('settings');a.ui.close();a.update(1/60);if(draw)a.render()}""",[v,q,car,sky, j==0 or i==3])
  b.spin(4,.016,True);p.wait_for_timeout(95);result.append(snapshot(j));dump(b.out/'samples.json',{'viewport':[520,320],'cpu':cpu,'loopSequence':['rear/low/evening','underR/standard/overcast','sideRoll/low/night','hero/standard/day'],'gc':'Chrome DevTools Runtime.getHeapUsage after requested collection; includes V8 only. Process RSS/ext GPU allocations separate. First compile may inflate. Not a long-term leak proof.','samples':result,'env':b.meta['initial']['renderer'],'timeJST':now()});print(result[-1],flush=True)
 b.check('All samples finite',all(r['heapBytes']>0 for r in result))
 b.check('Stable document element count',len({r['ui'] for r in result[1:]})<=2)
 b.check('No page or load errors',not b.meta['errors'] and not b.meta['missing'])
 if not cpu:
  # Exercise the application listener and genuine WebGL loss restore via the standard extension.
  lost=p.evaluate("""async()=>{const gl=unit.renderer.getContext(),ext=gl.getExtension('WEBGL_lose_context');if(!ext)return 'unavailable';ext.loseContext();await new Promise(r=>setTimeout(r,250));if(!gl.isContextLost())return 'no_loss';ext.restoreContext();for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,100));if(!gl.isContextLost()){unit.update(0);unit.render();return {recovered:true,error:gl.getError(),overlayHidden:document.querySelector('#loading').hidden}}}return 'no_restore'}""")
  dump(b.out/'context.json',{'at':now(),'result':lost});print('context',lost)
