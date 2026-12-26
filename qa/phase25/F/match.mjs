/** Renders the model through a camera solved from a photograph (qa/phase25/F/cameras/*.json), cropped to one region.
 * MATCH='tag|no|camera.json|u0,v0,u1,v1;...' in pixels of the solved picture; WIDTH=px of the output;
 * SOLO=1 hides the neighbours; LOD0=1 draws that car with near detail at any distance, LOD0=2 all six; SET, TWEAK, TIME as in view.mjs.
 * node qa/phase21/F/shoot.mjs --js qa/phase25/F/match.mjs --out DIR */
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]),W=+(process.env.WIDTH||900);
for(const s of process.env.MATCH.split(';').filter(Boolean)){
 const [tag,no,file,box]=s.split('|'),cam=JSON.parse(readFileSync(file)),r=box.split(',').map(Number);
 const b=await page.evaluate(async({no,cam,r,W,solo,time,set,tweak,near})=>{
  const a=unit,s=a.state,T=await import('three');a.setQuality('standard');s.time=time;Object.assign(s,{solo,forceDetail:true,head:false,tail:false,selected:no});if(near)for(let i=0;i<6;i++)if(near>1||i===no-1)Object.defineProperty(s.lodByCar,i,{get:()=>0,set(){},configurable:true});a.ui.rig.switchTo('front',no);s.solo=solo;s.selected=no;
  for(const k in set)s[k]=set[k];for(let i=0;i<(Object.keys(set).length?40:1);i++)a.update(1/15);a.update(0);
  const car=a.cars[no-1],c=a.camera,[ex,ey,ez,yaw,pit,rol,f]=cam.p,[FW,FH]=cam.size,V=(x,y,z)=>new T.Vector3(x,y,z),q=Math.cos(pit);
  const fw=V(Math.sin(yaw)*q,Math.sin(pit),-cam.side*Math.cos(yaw)*q),rt=V(0,0,0).crossVectors(fw,V(0,1,0)).normalize(),up=V(0,0,0).crossVectors(rt,fw),x=rt.clone().multiplyScalar(Math.cos(rol)).addScaledVector(up,Math.sin(rol)),y=up.clone().multiplyScalar(Math.cos(rol)).addScaledVector(rt,-Math.sin(rol));
  const M=new T.Matrix4().makeBasis(x,y,fw.clone().negate()).setPosition(ex,ey,ez).premultiply(car.root.matrixWorld);
  c.matrixAutoUpdate=true;M.decompose(c.position,c.quaternion,c.scale);
  const [u0,v0,u1,v1]=r,H=Math.round(W*(v1-v0)/(u1-u0));
  c.fov=2*Math.atan(FH/2/f)*180/Math.PI;c.aspect=FW/FH;c.near=.3;c.setViewOffset(FW,FH,u0,v0,u1-u0,v1-v0);c.updateProjectionMatrix();c.updateMatrixWorld(true);
  const off=[],old=a.scene.background,roots=new Set(a.cars.map(q=>q.root));for(const o of a.scene.children)if(!roots.has(o)&&!o.isLight&&o.visible){let lit=false;o.traverse(q=>{if(q.isLight)lit=true});if(!lit){off.push(o);o.visible=false}}a.scene.background=new T.Color(0x9fb2bd);
  if(tweak)new Function('a','car','T',tweak)(a,car,T);
  a.renderer.setDrawingBufferSize(W,H,1);a.renderer.shadowMap.needsUpdate=true;a.renderer.render(a.scene,c);
  const u=a.renderer.domElement.toDataURL('image/png').split(',')[1];for(const o of off)o.visible=true;a.scene.background=old;c.clearViewOffset();return u;
 },{no:+no,cam,r,W,solo:!!process.env.SOLO,near:+(process.env.LOD0||0),time:process.env.TIME||'day',tweak:process.env.TWEAK,set:Object.fromEntries((process.env.SET||'').split(',').filter(Boolean).map(v=>v.split('=')).map(([k,v])=>[k,v==='1'?true:v==='0'?false:+v]))});
 writeFileSync(join(out,tag+'.png'),Buffer.from(b,'base64'));console.log(tag);
}
