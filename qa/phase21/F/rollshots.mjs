/** Stills of the 19 front prints, stopped in the Nagano-end box, or of the 30 side prints of car 2, for site/roll-archive.
 *   [KIND=side] node qa/phase21/F/shoot.mjs --js qa/phase21/F/rollshots.mjs --out DIR
 *   then  python3 tools/roll_stills.py DIR  (needs Pillow) */
import {writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]);
const kind=process.env.KIND||'front',N=kind==='side'?30:19;
for(let k=1;k<=N;k++){
 const b=await page.evaluate(([k,kind])=>{const side=kind==='side',blind=()=>side?unit.state.motion.blinds.side[1]:unit.state.motion.blinds.front;
  const a=unit,s=a.state;if(k===1){a.setQuality('high');Object.assign(s,{time:'day',head:true,tail:false,reverse:false,solo:false,forceDetail:true});a.ui.rig.switchTo(side?'sideRoll':'frontRoll',side?2:1);for(let i=0;i<45;i++)a.update(1/15);}
  a.lab.setBlind(kind,k);for(let i=0;i<4000&&(i<3||blind().moving);i++)a.lab.update(s,1/30);
  a.update(0);const c=a.camera;c.aspect=443/257;c.updateProjectionMatrix();a.renderer.setDrawingBufferSize(886,514,1);a.renderer.render(a.scene,c);
  return [blind().moving,a.renderer.domElement.toDataURL('image/png').split(',')[1]];
 },[k,kind]);
 if(b[0])throw Error('still moving at '+k);writeFileSync(join(out,`${kind}-${String(k).padStart(2,'0')}.png`),Buffer.from(b[1],'base64'));
}
console.log('ROLLSHOTS '+kind+' '+N);
