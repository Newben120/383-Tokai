"""F / A cross-check | A single real CPU-rasterized plane. No heavy train browser needed."""
from rig import *
with sync_playwright() as w:
 br=w.chromium.launch(executable_path=str(ROOT/'qa/browser/chromium'),args=['--disable-dev-shm-usage']);p=br.new_page();q=Bench('test-material',96,64)
 def route(r):
  if r.request.url.endswith('material-test.html'):r.fulfill(content_type='text/html',body='<canvas id="v"></canvas><script type="importmap">{"imports":{"three":"./vendor/three.module.js"}}</script>')
  else:q.route(r)
 p.route('**/*',route);p.goto('https://bench383.invalid/material-test.html');values=p.evaluate("""async()=>{const T=await import('three'),{SoftwareRenderer}=await import('./software-renderer.js');const c=document.getElementById('v'),R=new SoftwareRenderer({canvas:c}),s=new T.Scene(),k=new T.PerspectiveCamera(45,1.5,.1,100);R.setDrawingBufferSize(96,64,1);s.background=new T.Color(0x102030);k.position.z=3;k.lookAt(0,0,0);k.updateMatrixWorld();const m=new T.MeshBasicMaterial({color:0xffaa22,transparent:true}),q=new T.Mesh(new T.PlaneGeometry(3,2),m);s.add(q);
 const take=()=>{R.render(s,k);return {px:[...c.getContext('2d').getImageData(48,32,1,1).data],calls:R.info.render.calls}};
 m.visible=false;const disabled=take();m.visible=true;m.opacity=0;const zero=take();m.opacity=.001;const almost=take();m.opacity=.5;const half=take();m.opacity=.9;const on=take();R.dispose();return {disabled,zero,almost,half,on}}""")
 assert values['disabled']==values['zero']==values['almost'] and values['on']['calls']>0 and values['half']['px']!=values['on']['px'] and values['on']['px']!=values['zero']['px'],values
 dump(QA/'cpu-opt24/material-visibility.json',{'at':now(),'operator':'F','proof':values,'scope':'real Canvas2D rasterizer; controlled transparent lamp surface, not photo-based exterior calibration'});print(values);br.close()
