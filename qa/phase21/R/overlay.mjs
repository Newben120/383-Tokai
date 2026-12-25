/** Render the model through the recovered photo cameras.
 * node ../F/shoot.mjs --js qa/phase21/R/overlay.mjs --out DIR --size 960x720 ; needs CAMS=json */
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const cams=JSON.parse(readFileSync(process.env.CAMS)),out=resolve(process.argv[process.argv.indexOf('--out')+1]),W=960,H=720;
for(const [k,c] of Object.entries(cams)){
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(k))continue;
 const b=await page.evaluate(async({c,time,W,H})=>{
  const a=unit,s=a.state,T=await import('three'),rig=a.ui.rig;
  a.setQuality('standard');s.time=time;Object.assign(s,{solo:true,forceDetail:true,head:false,tail:false});
  rig.switchTo('front',c.no);a.update(1/60);a.update(0);
  const car=a.cars[c.no-1],cam=a.camera,L=new T.Matrix4().makeBasis(new T.Vector3(...c.right),new T.Vector3(...c.down).negate(),new T.Vector3(...c.ahead).negate());
  L.setPosition(...c.eye);L.premultiply(car.root.matrixWorld);
  cam.matrixAutoUpdate=true;L.decompose(cam.position,cam.quaternion,cam.scale);
  cam.clearViewOffset();cam.aspect=W/H;cam.fov=c.vfov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  const roots=new Set(a.cars.map(q=>q.root)),off=[];for(const o of a.scene.children)if(!roots.has(o)&&!o.isLight&&o.visible){let lit=false;o.traverse(q=>{if(q.isLight)lit=true});if(!lit){off.push(o);o.visible=false}}
  const old=a.scene.background;a.scene.background=new T.Color(0x9fb2bd);
  a.renderer.setDrawingBufferSize(W,H,1);a.renderer.shadowMap.needsUpdate=true;
  a.renderer.render(a.scene,cam);const u=a.renderer.domElement.toDataURL('image/png').split(',')[1];for(const o of off)o.visible=true;a.scene.background=old;return u;
 },{c,time:c.time||'day',W,H});
 writeFileSync(join(out,k+'.png'),Buffer.from(b,'base64'));console.log(k);
}
