/** Loads finished GLB files in a plain three.js scene and photographs the interior, to see that nothing is missing, mirrored or opaque.
 *   GLB=dir/a.glb,b.glb CAMS=cams.json IDS=fore,wc node qa/phase21/F/shoot.mjs --js qa/phase3/F/glbinside.mjs --out DIR
 * CAMS is the file written by views.mjs. The number of the car is read from the file name. */
import {readFileSync,writeFileSync} from 'node:fs';
import {basename,join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]),cams=JSON.parse(readFileSync(process.env.CAMS)),ids=(process.env.IDS||'fore,front,windowSeat,deck,wc,wash,cab,driver,desk,switch').split(',');
const NO={'383-4_kuro':1,'383-4_moha':2,'383-4_saha':3,'383-104_moha':4,'383-104_saha':5,'383-4_kumoha':6};
for(const file of process.env.GLB.split(',')){
 const no=Object.entries(NO).find(([k])=>basename(file).startsWith(k))[1],views=cams[no].filter(v=>ids.includes(v.id));
 const r=await page.evaluate(async({b,views})=>{
  const T=await import('three'),{GLTFLoader}=await import('/vendor/addons/loaders/GLTFLoader.js');
  const g=await new GLTFLoader().parseAsync(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer,''),R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(800,600,false);R.toneMapping=T.ACESFilmicToneMapping;
  const s=new T.Scene();s.background=new T.Color(0x9fb0ba);s.add(new T.HemisphereLight(0xffffff,0x8a8780,2.4),g.scene);const lamp=new T.PointLight(0xffffff,3,0,1);s.add(lamp);g.scene.updateMatrixWorld(true);
  let tri=0,meshes=0,mirrored=0,bad=0,clear=0;const names=new Set();g.scene.traverse(o=>{if(!o.isMesh)return;meshes++;const p=o.geometry.attributes.position;tri+=(o.geometry.index?.count??p.count)/3;if(o.matrixWorld.determinant()<0)mirrored++;if(!o.matrixWorld.elements.every(Number.isFinite))bad++;
   for(const m of [o.material].flat()){names.add(m.name);if(m.transparent||m.transmission)clear++;}});
  const box=new T.Box3().setFromObject(g.scene,true),shots=[];
  for(const v of views){const c=new T.PerspectiveCamera(v.fov,4/3,.05,200);c.position.set(...v.eye);c.lookAt(...v.target);lamp.position.copy(c.position);R.render(s,c);shots.push([v.id,R.domElement.toDataURL('image/png').split(',')[1]]);}
  const e=R.getContext().getError();R.dispose();return {shots,info:{tri,meshes,mirrored,bad,clear,materials:names.size,min:box.min.toArray().map(v=>+v.toFixed(3)),max:box.max.toArray().map(v=>+v.toFixed(3)),glError:e}};
 },{b:readFileSync(file).toString('base64'),views});
 for(const [id,b] of r.shots)writeFileSync(join(out,`${no}-${id}.png`),Buffer.from(b,'base64'));
 console.log(basename(file),JSON.stringify(r.info));
}
