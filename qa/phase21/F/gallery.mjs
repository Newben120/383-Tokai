/** Re-shoots the exhibit's own pictures: the album, the splash and the model half of comparison.html.
 *   node qa/phase21/F/shoot.mjs --js qa/phase21/F/gallery.mjs --out DIR --size 1024x612 [--only album|compare]
 * Album frames use the app's own views and capture; comparison frames reuse the camera saved in site/compare/manifest.json.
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
if(only!=='album')for(const e of JSON.parse(readFileSync(join(site,'compare/manifest.json')))){
 const set={end:['front',1],nose:['front',1],tail:['front',6],green:['salon',1],regular:['salon',2],cab:['cab',1],blind:['sideRoll',2]}[e.id];if(!set)continue; // the lavatory picture shows a part left alone since Phase 1
 const q=e.model.camera,at=jst(),[view,no]=set;
 const b=await page.evaluate(async({q,view,no})=>{
  const a=unit,s=a.state,c=a.camera;a.setQuality('high');Object.assign(s,{time:'day',head:true,tail:false,reverse:no===6,solo:false,forceDetail:view==='front'});
  if(view==='sideRoll'){a.lab.setBlind('side',11);for(let i=0;i<200&&s.motion.blinds.side[1].moving;i++)a.update(.25);}
  a.ui.rig.switchTo(view,no);for(let i=0;i<45;i++)a.update(1/15);
  c.matrixAutoUpdate=true;c.up.set(0,1,0);c.position.fromArray(q.position);c.quaternion.fromArray(q.quaternion);c.clearViewOffset();c.aspect=1.5;c.fov=q.vfov;c.near=.05;c.updateProjectionMatrix();c.updateMatrixWorld(true);
  a.renderer.setDrawingBufferSize(1296,864,1);a.renderer.shadowMap.needsUpdate=true;a.renderer.render(a.scene,c);
  return a.renderer.domElement.toDataURL('image/png').split(',')[1];
 },{q,view,no});
 save('compare-'+e.id,b);log.compare.push({id:e.id,at,saved:jst()});console.log(e.id);
}
writeFileSync(join(out,'gallery.json'),JSON.stringify(log,null,1));
