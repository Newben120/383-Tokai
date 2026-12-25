"""Independent standard GLTFLoader roundtrip: render the already exported binary,
not the application modules. The initial opacity=1 is temporarily restored only
in the 'former' frames to expose the bug addressed in the updated export."""
from physical import ROOT,now,dump
from pathlib import Path as P
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,unquote
from PIL import Image
import io,base64,json,hashlib,time,subprocess
file=ROOT/'exports/383-A4-final.glb';chk=file.with_suffix('.checks.json')
for i in range(70):
 try:
  x=json.loads(chk.read_text())
  if len(x.get('exportGlassOpacity',{}))==4 and hashlib.sha256(file.read_bytes()).hexdigest()==x['sha256']:break
 except:pass
 time.sleep(2)
else:raise Exception('corrected GLB has not become available')
out=ROOT/'qa/a/glb-release';out.mkdir(exist_ok=True,parents=True)
def route(r):
 u=urlsplit(r.request.url);path=unquote(u.path)
 if u.hostname!='static383.test':return r.abort()
 if path=='/view.html':return r.fulfill(content_type='text/html',body='<!doctype html><meta charset=utf-8><script type="importmap">{"imports":{"three":"./vendor/three.module.js","three/addons/":"./vendor/addons/"}}</script><body style="margin:0">')
 if path=='/A4.glb':return r.fulfill(path=file,content_type='model/gltf-binary')
 p=(ROOT/'site'/path.lstrip('/')).resolve()
 if not p.is_relative_to(ROOT/'site/vendor') or not p.is_file():return r.fulfill(status=404)
 r.fulfill(path=p,content_type='text/javascript')
log={'name':file.name,'sha256':x['sha256'],'startedJST':now(),'exports':[],'errors':[]}
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path=str(ROOT/'qa/browser/chromium'),headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']);pg=b.new_page(viewport={'width':640,'height':400});pg.route('**/*',route);pg.on('pageerror',lambda e:log['errors'].append(str(e)));pg.goto('http://static383.test/view.html');pg.set_default_timeout(120000)
 log['ready']=pg.evaluate("""async()=>{
 const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const gl=await new GLTFLoader().loadAsync('./A4.glb'),scene=gl.scene,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
 r.setPixelRatio(1);r.setSize(640,400);r.toneMapping=T.ACESFilmicToneMapping;document.body.appendChild(r.domElement);
 scene.background=new T.Color(0x808b95);scene.add(new T.HemisphereLight(0xe0eeff,0xb7a693,1.8));const sun=new T.DirectionalLight(0xffeed9,2.4);sun.position.set(20,18,12);scene.add(sun);
 const camera=new T.PerspectiveCamera(26,640/400,.01,500),glass=new Map(),signs=[];
 scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh)return;for(const m of [o.material].flat()){
  if(['D/glass','D/rollGlass','D/windshield','D/lens'].includes(m.name))glass.set(m,m.opacity);
  if(!m.name.startsWith('A/roll-film-'))continue;
  const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,normal=new T.Vector3(),center=new T.Vector3();let k=0;const normalmt=new T.Matrix3().getNormalMatrix(o.matrixWorld);
  for(let i=0;i<p.count;i++){let z=new T.Vector3().fromBufferAttribute(n,i).applyMatrix3(normalmt).normalize();if(m.name.includes('side')&&z.z<0)continue;normal.add(z);center.add(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld));k++}
  if(k)signs.push({name:m.name,p:center.multiplyScalar(1/k),n:normal.normalize()});
 }});
 Object.assign(window,{modelOnly:{r,scene,camera,signs,glass}});return {revision:T.REVISION,count:signs.length,glass:[...glass].map(([m,x])=>[m.name,x]),engine:r.getContext().getParameter(r.getContext().VERSION)};
 }""")
 for key in ['front-1','side-3','front-6']:
  for former in [True,False]:
   shot=pg.evaluate("""([key,former])=>{const{r,scene,camera,signs,glass}=modelOnly,q=signs.find(s=>s.name==='A/roll-film-'+key);for(const[m,v]of glass)m.opacity=former?1:v;
   camera.position.copy(q.p).addScaledVector(q.n,1.12);camera.lookAt(q.p);camera.updateMatrixWorld();r.render(scene,camera);return {eye:camera.position.toArray(),target:q.p.toArray(),rgba:r.domElement.toDataURL('image/png').split(',')[1],gl:r.getContext().getError()}}""",[key,former])
   name=key+('-former-opacity.png' if former else '-repaired-glb.png');data=base64.b64decode(shot.pop('rgba'));(out/name).write_bytes(data);log['exports'].append({**shot,'savedJST':now(),'file':name,'sha256':hashlib.sha256(data).hexdigest()});dump(out/'generic-viewer.json',log)
 b.close()
log['finishedJST']=now();dump(out/'generic-viewer.json',log);print(log['ready'],[(q['file'],q['gl']) for q in log['exports']])
