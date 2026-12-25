/** Render the model through the recovered photo cameras.
 * LIT=head|tail|off, or per camera (LIT=a5:tail,h9:head), sets the lamps as in the photo. CROP=x0,y0,x1,y1 enlarges part of the photo frame; HIDE=regex drops parts by mesh name.
 * node ../F/shoot.mjs --js qa/phase21/R/overlay.mjs --out DIR --size 960x720 ; needs CAMS=json */
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const cams=JSON.parse(readFileSync(process.env.CAMS)),out=resolve(process.argv[process.argv.indexOf('--out')+1]);
for(const [k,c] of Object.entries(cams)){
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(k))continue;
 const [W,H]=c.size??[960,720];
 const b=await page.evaluate(async({c,time,W,H,crop,hide,lit})=>{
  const a=unit,s=a.state,T=await import('three'),rig=a.ui.rig;
  a.setQuality('standard');s.time=time;Object.assign(s,{solo:true,forceDetail:true,head:lit==='head',tail:lit==='tail',reverse:lit==='tail'?c.no===1:c.no===6});
  rig.switchTo('front',c.no);for(let i=0;i<(lit?40:1);i++)a.update(1/15);a.update(0);
  const car=a.cars[c.no-1],cam=a.camera,L=new T.Matrix4().makeBasis(new T.Vector3(...c.right),new T.Vector3(...c.down).negate(),new T.Vector3(...c.ahead).negate());
  L.setPosition(...c.eye);L.premultiply(car.root.matrixWorld);
  cam.matrixAutoUpdate=true;L.decompose(cam.position,cam.quaternion,cam.scale);
  cam.clearViewOffset();cam.aspect=W/H;cam.fov=c.vfov;cam.near=1;let w=W,h=H;const ox=c.c?W/2-c.c[0]:0,oy=c.c?H/2-c.c[1]:0;if(crop){const [x0,y0,x1,y1]=crop,k=1280/(x1-x0);w=1280;h=Math.round((y1-y0)*k);cam.setViewOffset(W*k,H*k,(x0+ox)*k,(y0+oy)*k,w,h)}else if(ox||oy)cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  const roots=new Set(a.cars.map(q=>q.root)),off=[];for(const o of a.scene.children)if(!roots.has(o)&&!o.isLight&&o.visible){let lit=false;o.traverse(q=>{if(q.isLight)lit=true});if(!lit){off.push(o);o.visible=false}}
  const old=a.scene.background;a.scene.background=new T.Color(0x9fb2bd);
  if(hide)car.body.traverse(o=>{if(o.isMesh&&o.visible&&new RegExp(hide).test(o.name||o.parent?.name)){off.push(o);o.visible=false}});
  a.renderer.setDrawingBufferSize(w,h,1);a.renderer.shadowMap.needsUpdate=true;
  a.renderer.render(a.scene,cam);const u=a.renderer.domElement.toDataURL('image/png').split(',')[1];for(const o of off)o.visible=true;a.scene.background=old;cam.clearViewOffset();return u;
 },{c,time:c.time||'day',W,H,crop:process.env.CROP?.split(",").map(Number)??c.crop,hide:process.env.HIDE,lit:process.env.LIT?.includes(':')?process.env.LIT.match(new RegExp('(?:^|,)'+k+':(\\w+)'))?.[1]??'off':process.env.LIT});
 writeFileSync(join(out,k+'.png'),Buffer.from(b,'base64'));console.log(k);
}
