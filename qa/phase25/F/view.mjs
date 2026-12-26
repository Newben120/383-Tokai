/** Free inspection cameras in car coordinates (x toward the cab end's sign, y up, z).
 * VIEW='tag|no|ex,ey,ez|tx,ty,tz|vfov[|time[|scene]];...' WH=1100x800 HIDE=regex SCALE=2
 * TWEAK='js' runs with (a,car,T) just before the picture is taken.
 * QUALITY='light|standard|high'; LOD=1 leaves the distance detail switch to the app.
 * LIT='head' | 'tail' | 'off' settles the lamps in that state first.
 * A scene of 'in' uses the app's own exposure for a viewer inside the car. SET='door=1,panto=0' sets controls.
 * node qa/phase21/F/shoot.mjs --js qa/phase25/F/view.mjs --out DIR */
import {writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]),[W,H]=(process.env.WH||'1100x800').split('x').map(Number);
for(const s of process.env.VIEW.split(';').filter(Boolean)){
 const [tag,no,e,t,fov,time,scene]=s.split('|'),n=v=>v.split(',').map(Number);
 const b=await page.evaluate(async({no,e,t,fov,time,scene,W,H,hide,lit,tweak,q,far,set})=>{
  const a=unit,s=a.state,T=await import('three');a.setQuality(q);s.time=time;Object.assign(s,{solo:!scene,forceDetail:!far,head:lit?lit.includes('head'):time==='night',tail:lit?lit.includes('tail'):false,...(/head|tail/.test(lit||'')?{reverse:lit.includes('tail')===(no===1)}:{})});
  Object.defineProperty(s.lodByCar,no-1,far?{value:1,writable:true,configurable:true,enumerable:true}:{get:()=>0,set(){},configurable:true,enumerable:true});const inner=scene==='in';if(inner)scene='';a.ui.rig.switchTo(inner?'salon':'front',no);s.solo=!scene;s.selected=no;for(const k in set)s[k]=set[k];for(let i=0;i<(lit||Object.keys(set).length?40:1);i++)a.update(1/15);a.update(0);
  const car=a.cars[no-1],cam=a.camera,m=car.root.matrixWorld;
  cam.matrixAutoUpdate=true;cam.position.set(...e).applyMatrix4(m);cam.up.set(0,1,0);cam.lookAt(new T.Vector3(...t).applyMatrix4(m));
  cam.clearViewOffset();cam.aspect=W/H;cam.fov=fov;cam.near=.05;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  const off=[],old=a.scene.background;
  if(!scene){const roots=new Set(a.cars.map(q=>q.root));for(const o of a.scene.children)if(!roots.has(o)&&!o.isLight&&o.visible){let lit=false;o.traverse(q=>{if(q.isLight)lit=true});if(!lit){off.push(o);o.visible=false}}a.scene.background=new T.Color(0x9fb2bd);}
  if(hide)car.body.traverse(o=>{if(o.isMesh&&o.visible&&new RegExp(hide).test(o.name||o.parent?.name)){off.push(o);o.visible=false}});
  if(tweak)new Function('a','car','T',tweak)(a,car,T);
  a.renderer.setDrawingBufferSize(W,H,1);a.renderer.shadowMap.needsUpdate=true;a.renderer.render(a.scene,cam);
  const u=a.renderer.domElement.toDataURL('image/png').split(',')[1];for(const o of off)o.visible=true;a.scene.background=old;return u;
 },{set:Object.fromEntries((process.env.SET||'').split(',').filter(Boolean).map(v=>v.split('=')).map(([k,v])=>[k,v==='1'?true:v==='0'?false:+v])),q:process.env.QUALITY||'standard',far:!!process.env.LOD,no:+no,e:n(e),t:n(t),fov:+fov,time:time||'day',scene:scene||'',W,H,tweak:process.env.TWEAK,hide:process.env.HIDE,lit:process.env.LIT});
 writeFileSync(join(out,tag+'.png'),Buffer.from(b,'base64'));console.log(tag);
}
