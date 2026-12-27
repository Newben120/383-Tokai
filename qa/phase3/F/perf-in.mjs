/** Load of the views inside the cars; companion of qa/phase25/F/perf.mjs (same method, same warning about SwiftShader figures).
 *   OUT=file.json [RUNS=5] node qa/phase21/F/shoot.mjs --site DIR --js qa/phase3/F/perf-in.mjs --out DIR [--cpu] --size 896x640 */
import {writeFileSync} from 'node:fs';
const RUNS=+(process.env.RUNS||5);
const r=await page.evaluate(async RUNS=>{
 const a=unit,s=a.state,R=a.renderer,med=v=>v.slice().sort((x,y)=>x-y)[v.length>>1],px=new Uint8Array(4),out={backend:s.backend,views:{}};
 const flush=()=>{if(!R.isSoftwareRenderer){const g=R.getContext();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)}};
 const run=(tag,view,no,opt={},q='standard')=>{
  a.setQuality(q);Object.assign(s,{time:'day',solo:false,forceDetail:false,exportAll:false,speed:0,direction:0,wc:false},opt);a.ui.rig.switchTo(view,no);
  for(let i=0;i<(opt.wc===undefined?3:120);i++)a.update(1/60);a.update(0);a.render();flush();
  const f=[];for(let i=0;i<RUNS;i++){a.update(1/60);const t=performance.now();a.render();flush();f.push(performance.now()-t)}
  const k=a.stats();out.views[tag]={draw:k.draw,tri:k.triangles,render:+med(f).toFixed(1),lod:k.lod.join('')};
 };
 for(const no of [1,3,6])run('salon'+no,'salon',no);
 run('panorama1','panorama',1);run('cab1','cab',1);run('cab6','cab',6);run('deck3','deck',3);run('deck2','deck',2);
 run('toilet5','toilet',5,{wc:true});run('washroom3','washroom',3,{wc:true});run('washroom3-low','washroom',3,{},'low');run('salon3-low','salon',3,{},'low');run('salon3-night','salon',3,{time:'night'});
 return out;
},RUNS);
writeFileSync(process.env.OUT,JSON.stringify(r,null,1));
for(const [k,v] of Object.entries(r.views))console.log(k.padEnd(14),'draw',v.draw,'tri',v.tri,'render',v.render,'ms',v.lod);
