// Runs both the physically archived v3 controller (absolute file path passed from Python)
// and the current local module against the SAME 6-car data and test inputs.
import {registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';
const vendor=new URL('../../../site/vendor/three.module.js',import.meta.url).href;
registerHooks({resolve(s,c,n){return s==='three'?{url:vendor,shortCircuit:true}:n(s,c);}});
const v3=await import(pathToFileURL(process.argv[2]).href),now=await import('../../../site/e/motion.js');
const {fixture}=await import('../fixture.mjs');
const run=(module,c)=>{
 const f=fixture({speed:c==='step'?32.4:0,drive:'coast',direction:0,cant:0,radius:300,tilt:true});
 const r=module.createMotion(f.cars,f.state),samples=[];let lead=null,tail=null,tStart=c==='step'?0:30,base=null;
 for(let tick=0;tick<=120*(c==='step'?21:50);tick++){
  const t=tick/120;
  if(tick===120)f.state.direction=1;
  if(c==='restart'&&tick===120*30)f.state.speed=32.4;
  r.update(f.state,1/120);
  const m=r.motion,pl=m.cars[0],pt=m.cars[5];
  if(t>=tStart&&base===null)base=m.distance;
  if(t>=tStart&&lead===null&&Math.abs(pl.demand)>.00001)lead={t:t+1/120,s:m.distance};
  if(t>=tStart&&tail===null&&Math.abs(pt.demand)>.00001)tail={t:t+1/120,s:m.distance};
  if(tick%6===0)samples.push({s:m.distance,t,lead:pl.roll*180/Math.PI,tail:pt.roll*180/Math.PI,v:m.speed});
 }
 return {lead,tail,headToTailDistanceMetres:f.cars[0].car.x-f.cars[5].car.x,samples};
};
console.log(JSON.stringify(Object.fromEntries(['step','restart'].map(k=>[k,{v3:run(v3,k),current:run(now,k)}]))));
