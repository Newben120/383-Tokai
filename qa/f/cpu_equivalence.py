"""Compare same-state pixels with conservative culling on/off; engineering QA, no subjective metric."""
from rig import *
with Bench('cpu-opt24',768,480,webgl=False) as b:
 out=[]
 for v,n,t in [('hero',1,'day'),('all',1,'day'),('salon',2,'day'),('sideRoll',3,'night'),('underR',2,'day'),('panorama',1,'evening'),('rear',6,'overcast'),('footrestView',1,'day')]:
  rec=b.page.evaluate("""([v,n,t])=>{const u=unit,r=u.renderer;u.setQuality('low');u.state.time=t;u.ui.rig.switchTo(v,n);u.update(0);const samples={};
   const render=(enabled)=>{r.occlusion=r.earlyFace=enabled;u.render();let values=[];for(let i=0;i<4;i++){const st=performance.now();u.render();values.push(performance.now()-st)}samples[enabled?'optimized':'baseline']={values,calls:r.info.render.calls,triangles:r.info.render.triangles,culled:r.culled};return new Uint8ClampedArray(r.out)};
   const old=render(false),picture=render(true);let changed=0,large=0,max=0,sse=0;for(let j=0;j<picture.length;j+=4){let d=0;for(let i=0;i<3;i++){const a=Math.abs(picture[j+i]-old[j+i]);d=Math.max(d,a);sse+=a*a}max=Math.max(d,max);if(d)changed++;if(d>4)large++}
   return {view:v,n,t,w:r.w,h:r.h,changedPixels:changed,large,max,sse,samples}}""",[v,n,t])
  out.append(rec);dump(b.out/'comparison.json',out);o=rec['samples']['optimized'];ref=rec['samples']['baseline'];print(v,rec['changedPixels'],rec['large'],rec['max'],o['culled'],round(statistics.median(ref['values']),1),round(statistics.median(o['values']),1),flush=True)
 for a in out:b.check('Pixel identity '+a['view'],a['changedPixels']==0,required=False)
