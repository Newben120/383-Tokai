/** Stills of the 19 front prints, stopped in the Nagano-end box, for site/roll-archive.
 *   node qa/phase21/F/shoot.mjs --js qa/phase21/F/rollshots.mjs --out DIR */
import {writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]);
for(let k=1;k<=19;k++){
 const b=await page.evaluate(k=>{
  const a=unit,s=a.state;if(k===1){a.setQuality('high');Object.assign(s,{time:'day',head:true,tail:false,reverse:false,solo:false,forceDetail:true});a.ui.rig.switchTo('frontRoll',1);for(let i=0;i<45;i++)a.update(1/15);}
  a.lab.setBlind('front',k);for(let i=0;i<4000&&(i<3||s.motion.blinds.front.moving);i++)a.lab.update(s,1/30);
  a.update(0);const c=a.camera;c.aspect=443/257;c.updateProjectionMatrix();a.renderer.setDrawingBufferSize(886,514,1);a.renderer.render(a.scene,c);
  return [s.motion.blinds.front.moving,a.renderer.domElement.toDataURL('image/png').split(',')[1]];
 },k);
 if(b[0])throw Error('still moving at '+k);writeFileSync(join(out,`front-${String(k).padStart(2,'0')}.png`),Buffer.from(b[1],'base64'));
}
console.log('ROLLSHOTS 19');
