// APP="tag|view|car|time|quality;..." natural app cameras, natural LOD
import {writeFileSync} from 'node:fs';import {join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]),[W,H]=(process.env.WH||'1400x900').split('x').map(Number);
for(const s of process.env.APP.split(';').filter(Boolean)){const [tag,view,no,time,q]=s.split('|');
 const r=await page.evaluate(async({view,no,time,q,W,H,set})=>{const a=unit,s=a.state;a.setQuality(q||'standard');Object.assign(s,{time:time||'day',solo:false,forceDetail:false,exportAll:false,selected:no,head:time==='night'});for(const k in set)s[k]=set[k];a.camera.aspect=W/H;a.ui.rig.switchTo(view,no);
  for(let i=0;i<40;i++)a.update(1/30);a.update(0);a.camera.aspect=W/H;a.camera.updateProjectionMatrix();a.update(0);a.renderer.setDrawingBufferSize(W,H,1);a.renderer.shadowMap.needsUpdate=true;a.renderer.render(a.scene,a.camera);
  return {u:a.renderer.domElement.toDataURL('image/png').split(',')[1],lod:s.lodByCar.join(''),p:a.camera.position.toArray().map(v=>+v.toFixed(2)),fov:a.camera.fov,view:s.view}},{view,no:+no,time,q,W,H,set:Object.fromEntries((process.env.SET||'').split(',').filter(Boolean).map(v=>v.split('=')).map(([k,v])=>[k,v==='1'?true:v==='0'?false:+v]))});
 writeFileSync(join(out,tag+'.png'),Buffer.from(r.u,'base64'));console.log('APP',tag,r.lod,r.p,r.fov,r.view);}
