/** Re-shoots the exhibit's own pictures: the album, the splash and the model half of comparison.html.
 *   node qa/phase21/F/shoot.mjs --js qa/phase21/F/gallery.mjs --out DIR --size 1024x612 [--only album|compare]
 * Album frames use the app's own views and capture; comparison frames reuse the camera saved in site/compare/manifest.json.
 * An entry with `model.shot` {view,car,eye,target,vfov,roll,photo:[w,h]} (degrees, car coordinates, y above the rail; the photo's
 * own frame; `set`: state values; `near`: clips what stands closer) is shot whole from the place solved for its photo.
 * tools/gallery_pages.py then writes the WebP files, manifests and captions. */
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]},out=resolve(arg('out')),only=arg('only',''),site=resolve(arg('site','site'));
const jst=()=>new Date(Date.now()+9*36e5).toISOString().replace('Z','+09:00');
const save=(tag,b)=>writeFileSync(join(out,tag+'.png'),Buffer.from(b,'base64'));
const log={renderer:await page.evaluate(()=>{const g=unit.renderer.getContext?.(),x=g?.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'CPU'}),album:[],compare:[]};
if(only!=='compare')for(const {file} of JSON.parse(readFileSync(join(site,'album/manifest.json')))){
 const [no,view]=file.replace('.webp','').split('-'),at=jst();
 const b=await page.evaluate(async({no,view})=>{
  const a=unit,s=a.state;a.setQuality(['all','side'].includes(view)?'standard':'high');Object.assign(s,{time:'day',head:true,tail:false,reverse:no===6,solo:false,forceDetail:false});
  if(!a.ui.rig.switchTo(view,no))throw Error('view '+view);for(let i=0;i<45;i++)a.update(1/15);a.update(0);
  const d=await a.capture();return await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(d)});
 },{no:+no,view});
 save('album-'+file.replace('.webp',''),b);log.album.push({file,at,saved:jst()});console.log(file);
}
if(only!=='album')for(const e of JSON.parse(readFileSync(process.env.MANIFEST||join(site,"compare/manifest.json"))).filter(e=>!process.env.IDS||process.env.IDS.split(",").includes(e.id))){
 const {shot}=e.model,set=shot?[shot.view,shot.car]:{end:['front',1],nose:['front',1],tail:['front',6],blind:['sideRoll',2]}[e.id];if(!set)continue;
 const q=shot??e.model.camera,at=jst(),[view,no]=set;
 const b=await page.evaluate(async({q,view,no})=>{
  const a=unit,s=a.state,c=a.camera,T=await import('three');a.setQuality('high');Object.assign(s,{time:'day',head:true,tail:false,reverse:no===6,solo:false,forceDetail:view==='front'});
  if(view==='sideRoll'){a.lab.setBlind('side',11);for(let i=0;i<200&&s.motion.blinds.side[1].moving;i++)a.update(.25);}
  a.ui.rig.switchTo(view,no);for(let i=0;i<45;i++)a.update(1/15);
  if(q.eye){Object.assign(s,{saloon:false,rotate:false,table:false,wc:false,recline:0,forceDetail:true,...q.set});for(let i=0;i<150;i++)a.update(1/15);}
  c.matrixAutoUpdate=true;c.up.set(0,1,0);c.clearViewOffset();c.aspect=1.5;c.fov=q.vfov;
  if(q.eye){const m=a.cars[no-1].root.matrixWorld;c.position.set(...q.eye).applyMatrix4(m);c.lookAt(new T.Vector3(...q.target).applyMatrix4(m));c.rotateZ((q.roll||0)*Math.PI/180);c.aspect=q.photo[0]/q.photo[1];}
  else{c.position.fromArray(q.position);c.quaternion.fromArray(q.quaternion);}c.near=q.near||.05;c.updateProjectionMatrix();c.updateMatrixWorld(true);
  a.renderer.setDrawingBufferSize(1296,Math.round(1296/c.aspect),1);a.renderer.shadowMap.needsUpdate=true;a.renderer.render(a.scene,c);
  return a.renderer.domElement.toDataURL('image/png').split(',')[1];
 },{q,view,no});
 save('compare-'+e.id,b);log.compare.push({id:e.id,at,saved:jst()});console.log(e.id);
}
writeFileSync(join(out,'gallery.json'),JSON.stringify(log,null,1));
