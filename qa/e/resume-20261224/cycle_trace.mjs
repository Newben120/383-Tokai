// Companion diagnostic for the actual demo take: points from the exported
// production model, not a post-hoc curve fit. The transport begins at t=.5s.
import {registerHooks} from 'node:module';
const vendor=new URL('../../../site/vendor/three.module.js',import.meta.url).href;
registerHooks({resolve(s,c,n){return s==='three'?{url:vendor,shortCircuit:true}:n(s,c);}});
const {fixture}=await import('../fixture.mjs');
const {createMotion}=await import('../../../site/e/motion.js');
const f=fixture({selected:2,solo:true,inside:false}),r=createMotion(f.cars,f.state),rows=[];
for(let i=0;i<82*60;i++){
 if(i===30)r.startDemo();
 r.update(f.state,1/60);
 if(i%3===0)rows.push([i/60,+r.motion.speed.toFixed(5),r.motion.drive]);
}
console.log(JSON.stringify(rows));
