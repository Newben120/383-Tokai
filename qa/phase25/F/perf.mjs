/** Same-machine performance record: draw calls, triangles, textures, start-up and frame time per view.
 *   OUT=file.json [RUNS=7] node qa/phase21/F/shoot.mjs --site DIR --js qa/phase25/F/perf.mjs --out DIR [--cpu] [--size 896x640]
 * GPU figures here come from SwiftShader (a software GL): use them only to compare two versions, never as device speed. */
import {writeFileSync} from 'node:fs';
const RUNS=+(process.env.RUNS||7);
const r=await page.evaluate(async RUNS=>{
 const a=unit,s=a.state,R=a.renderer,med=v=>v.slice().sort((x,y)=>x-y)[v.length>>1],px=new Uint8Array(4),out={backend:s.backend,first:Math.round(a.timing.first),views:{}};
 const flush=()=>{if(!R.isSoftwareRenderer){const g=R.getContext();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)}};
 const run=(tag,view,no,opt={},q='standard')=>{
  a.setQuality(q);Object.assign(s,{time:'day',solo:false,forceDetail:false,exportAll:false,speed:0,direction:0},opt);a.ui.rig.switchTo(view,no);
  for(let i=0;i<3;i++)a.update(1/60);a.update(0);a.render();flush();
  const f=[],u=[];for(let i=0;i<RUNS;i++){let t=performance.now();a.update(1/60);u.push(performance.now()-t);t=performance.now();a.render();flush();f.push(performance.now()-t)}
  const k=a.stats();out.views[tag]={draw:k.draw,tri:k.triangles,update:+med(u).toFixed(2),render:+med(f).toFixed(1),buffer:k.buffer,lod:k.lod.join('')};
 };
 for(const no of [1,6])run('front'+no,'front',no);
 for(const no of [1,2,3,4,5,6])run('side'+no,'hero',no);
 run('bogie2','bogie',2);run('under4','under',4);run('panto2','panto',2);run('door3','door',3);run('salon3','salon',3);
 run('hero1-low','hero',1,{},'low');run('hero1-high','hero',1,{},'high');run('night1','hero',1,{time:'night',head:true});
 const k=a.stats();out.textures=k.textures;out.geometries=k.geometries;out.programs=k.materials;
 // All of the train at full detail, one car at a time.
 out.cars=a.cars.map(c=>{let tri=0,mesh=0,verts=0;c.root.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;mesh++;const g=o.geometry,p=g.attributes.position;verts+=p.count;tri+=(g.index?.count??p.count)/3*(o.isInstancedMesh?o.count:1)});return{no:c.car.no,mesh,tri:Math.round(tri),verts}});
 return out;
},RUNS);
writeFileSync(process.env.OUT,JSON.stringify(r,null,1));
for(const [k,v] of Object.entries(r.views))console.log(k.padEnd(11),'draw',v.draw,'tri',v.tri,'update',v.update,'render',v.render,'ms',v.lod);
console.log('first',r.first,'tex',r.textures,'geo',r.geometries,'prog',r.programs,JSON.stringify(r.cars));
