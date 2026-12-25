import {FORMATION} from '../../site/spec.js';
import {positions,walkVolume} from '../../site/c/layout.js';
import {writeFileSync} from 'node:fs';
const cases=[],fail=[];
for(const car of FORMATION){
 const s=positions(car);if(!s.wc)continue;const g=s.green?1:-1;
 for(const r of [.115,.14,.19]){
  let u=0;const w=walkVolume(s,()=>({wc:u,saloon:1}));
  for(const p of [0,.125,.25,.5,.75,1]){
   u=p;const x=s.wc.men-.033,z0=g*.17,z1=g*(.748-r),out=w.clamp(x,z1,x,z0,r),back=w.clamp(x,z0,x,z1,r);
   cases.push({car:car.no,r,opening:p,out:out.z,back:back.z,outReached:Math.abs(out.z-z1)<1e-6,backReached:Math.abs(back.z-z0)<1e-6});
  }
  const e=cases.at(-1),b=cases.at(-6);if(!e.outReached||!e.backReached||b.outReached||b.backReached)fail.push([car.no,r,e,b]);
 }
}
writeFileSync(new URL('./gents24-results.json',import.meta.url),JSON.stringify({timestamp:new Date().toISOString(),cases,fail},null,2));
console.log({tested:cases.length,fail});if(fail.length)process.exitCode=1;
