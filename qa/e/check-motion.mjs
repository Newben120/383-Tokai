// 383 Phase 1, Agent E. Numerical kinematics & audio-field tests, no visuals.
import {fixture} from './fixture.mjs';
import {build} from '../../site/e/index.js';
import {createBlinds,REELS} from '../../site/e/blinds.js';
import {createMotion,STEP} from '../../site/e/motion.js';
import {WHEEL_R,TAU,GAUGE_MM,LIMIT_RAD,sampleTrack} from '../../site/e/track.js';
import {createField} from '../../site/e/field.js';
import {orders} from '../../site/e/traction.js';
import {seeded} from '../../site/e/foley.js';
import {FRONT,SIDE} from '../../site/rolls.js';
import * as T from 'three';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const report={author:'train383_phase1_e',timestamp:new Date().toISOString(),platform:process.platform,node:process.version,three:T.REVISION,step:STEP,sha256:{}};
for(const key of ['motion','field','traction','track','blinds','index','sound','foley']){
  report.sha256[key]=createHash('sha256').update(readFileSync(new URL('../../site/e/'+key+'.js',import.meta.url))).digest('hex');
}
const tol=(v,u=0,e=1e-8,msg='')=>assert(Math.abs(v-u)<=e,msg+': '+v+' vs '+u);
const max=(obj,k,v)=>{obj[k]=Math.max(obj[k]||0,Math.abs(v));};
const deg=x=>x*180/Math.PI, n=x=>+x.toFixed(7);
function run(time,dt,f){for(let i=0;i<Math.round(time/dt);i++)f(dt,i);}
function move(r,s,t){run(t,1/60,dt=>r.update(s,dt));}
function rig(opts){
 const f=fixture(opts),events=[],lab=createMotion(f.cars,f.state,(...t)=>events.push(t));
 return {...f,lab,events,m:lab.motion};
}
function rolls(){
 const out={fullSweeps:0,ticks:0,bulkTransitions:[],stopTests:0};
 // Independent transcription check against user-provided frame inventory.
 const f='回送|試運転|臨時|団体|しなの|しなの|しなの|ホームライナー|ちくま|シュプール|シュプールつがいけ|シュプール栂池八方|つがいけ|_|セントラルライナー|_|_|_|_';
 const s='回送|試運転|臨時|団体|_|しなの 大阪|しなの 名古屋|しなの 長野|しなの 松本|ちくま 大阪|しなの 白馬|しなの 妙高高原|しなの 南小谷|ホームライナー|ちくま 長野|シュプール|シュプールつがいけ|シュプール栂池八方|つがいけ 名古屋|つがいけ 信濃森上|_|しなの 木曽福島|_|_|セントラルライナー 名古屋|セントラルライナー 中津川|_|_|_|_';
 for(const [source,ref] of [[FRONT,f],[SIDE,s]]){
   assert.equal(source[0],null);
   const expected=ref.split('|');assert.equal(source.length-1,expected.length);
   for(const [j,name] of expected.entries()){
     const frame=source[j+1];
     assert.equal(frame.no,j+1);assert.equal(frame.unknown,name==='_');
     assert.equal(frame.unknown?'_':[frame.service,frame.destination].join(' ').trim(),name);
   }
 }
 out.frontMissing=FRONT.filter(x=>x?.unknown).map(x=>x.no);
 out.sideMissing=SIDE.filter(x=>x?.unknown).map(x=>x.no);
 for(const [kind,limits] of Object.entries(REELS)){
   let side=kind==='side';const pick=a=>side?a.blinds.side[3]:a.blinds.front;
   for(let i=1;i<=limits.size;i++)for(let j=1;j<=limits.size;j++){
     const r=createBlinds({}),b=pick(r);
     const sample=[i];b.target=b.current=b.position=i;
     assert(r.setBlind(kind,j,side?4:0));
     let tick=0;
     while(b.moving){
       const u=b.speed,before=b.position;
       r.step({},STEP);out.ticks++;tick++;
       const d=b.position-before,acc=(b.speed-u)/STEP;
       assert(tick<4000,'stuck: '+[i,j,kind,b.position,b.speed]);
       assert(b.position>=1&&b.position<=limits.size);
       assert(Math.abs(d)<=limits.rate*STEP+1e-8);
       assert(d*(j-i)>=0,'wrong direction');
       assert(Math.abs(b.speed)<=limits.rate+1e-11);
       assert(Math.abs(acc)<=limits.rate/Math.min(limits.fall,limits.rise)+1e-7);
       if(b.current!==sample.at(-1))sample.push(b.current);
       max(out,'maxFrameDeltaPerTick',d);max(out,'maxAccelerationFramesPerSec2',acc);
     }
     assert.equal(b.speed,0);assert.equal(b.position,j);assert.equal(sample.length,1+Math.abs(i-j));
     assert.equal(b.passed,Math.abs(i-j));assert.equal(b.phase,'still');
     assert.deepEqual(sample,Array.from({length:Math.abs(j-i)+1},(_,k)=>i+Math.sign(j-i)*k));
     if((i===7&&j===22)||(i===22&&j===7)||(i===1&&j===limits.size)||(i===5&&j===7))out.bulkTransitions.push({kind,i,j,sample,seconds:n(tick*STEP)});
     out.fullSweeps++;
   }
   const r=createBlinds({}),b=pick(r),random=seeded(46);
   for(const x of [null,0,1.7,limits.size+1,NaN,'3',undefined])assert(!r.setBlind(kind,x));
   assert(!r.setBlind('invalid',12));assert(!r.stopBlind('side',-2));assert(!r.setBlind('side',5,7));
   assert(r.setBlind(kind,12,4));
   run(.5,STEP,dt=>r.step({},dt));
   assert(r.stopBlind(kind,4));
   run(.5,STEP,dt=>r.step({},dt));
   assert(!b.moving&&b.paused&&b.position!==Math.round(b.position));
   const save=b.position;
   run(.7,STEP,dt=>r.step({},dt));assert.equal(save,b.position);
   r.setBlind(kind,12,4);run(10,STEP,dt=>r.step({},dt));
   assert(!b.moving&&!b.paused&&b.current===12&&b.position===12);
   r.setBlind(kind,limits.size,4);
   run(.7,STEP,dt=>r.step({},dt));
   r.setBlind(kind,1,4);
   assert(b.speed>0);let throughZero=false;
   run(16,STEP,dt=>{r.step({},dt);if(b.speed===0&&b.position>12)throughZero=true;});
   assert(throughZero);assert.equal(b.position,1);
   for(let t=0;t<60000;t++){
     if((t%13)===0){
       if(random()>.74)r.stopBlind(kind,4);
       else r.setBlind(kind,Math.floor((random()+1)*limits.size*.5)+1,4);
       out.stopTests++;
     }
     const before=b.position,v=b.speed;
     r.step({},STEP);
     assert(Math.abs(b.position-before)<=limits.rate*STEP+1e-7);
     assert(Math.abs(v-b.speed)<=STEP*limits.rate/Math.min(limits.fall,limits.rise)+1e-7);
     assert(b.position>=1&&b.position<=limits.size);
   }
   r.resetBlinds();run(28,STEP,dt=>r.step({},dt));assert.equal(b.position,limits.initial);
 }
 const s1=createBlinds({});s1.setBlind('front',6);s1.setBlind('side',9,3);s1.setBlind('side',7,2);
 run(1.7,STEP,dt=>s1.step({rollLight:false},dt));
 assert.deepEqual(s1.blinds.side.map(b=>b.position),[8,7,9,8,8,8]);assert.equal(s1.blinds.front.position,6);
 assert(s1.blinds.side.every(b=>b.light===0));assert.equal(s1.blinds.front.light,0);
 s1.setBlind('side',22);run(14,STEP,dt=>s1.step({rollLight:true},dt));
 assert(s1.blinds.side.every(b=>b.position===22&&b.light===1));assert.equal(s1.blinds.front.position,6);
 report.rolls=out;
}
function geometry(){
 const out={cases:0,poses:0,trucks:0};
 // Independent track tangent & quaternion tests. Max error tolerance is
 // arithmetic precision, not a tolerance on the real train's construction.
 for(const direction of [-1,0,1])for(const radius of [300,400,736,2000])for(const cant of [0,41,80,105])for(const speed of [0,5,75,130]){
   const {m,state,cars,scene}=rig({direction,radius,cant,speed});
   const k=direction/radius,bank=Math.atan(cant*direction/GAUGE_MM);
   scene.updateMatrixWorld(true);tol(m.k,k);tol(m.bank,bank);
   const zero=new T.Vector3(),a=new T.Vector3(),v=new T.Vector3(),u=new T.Vector3(),p=new T.Vector3();
   const basis=new T.Quaternion();
   for(const {root,pivot,body,motion,car} of cars){
     out.poses++;assert(Math.abs(motion.roll)<=LIMIT_RAD);
     assert(motion.roll*direction>=0);
     if(!direction||speed===0)tol(motion.roll,0);
     const y0=car.pivotY;
     p.set(0,y0,0);body.localToWorld(p);
     v.set(0,y0,0);root.localToWorld(v);
     max(out,'maxPivotShiftM',p.distanceTo(v));tol(p.distanceTo(v),0);
     p.set(0,y0+1,0);body.localToWorld(p);p.sub(v);
     tol(Math.acos(Math.min(1,p.y)),Math.abs(motion.total),3e-8);
     for(const b of motion.bogies){
       v.set(b.x,0,0);root.localToWorld(v);const arg=b.s*k;
       p.set(k?Math.sin(arg)/k:b.s,0,k?(1-Math.cos(arg))/k:0);
       max(out,'maxCentreErrorM',v.distanceTo(p));tol(p.distanceTo(v),0);
       basis.set(b.qx,b.qy,b.qz,b.qw);basis.premultiply(root.quaternion);tol(basis.length(),1);
       u.set(1,0,0).applyQuaternion(basis);v.set(Math.cos(arg),0,Math.sin(arg));
       max(out,'maxTangentError',u.distanceTo(v));tol(u.distanceTo(v),0);
       u.set(0,1,0).applyQuaternion(basis);
       v.set(-Math.sin(arg)*Math.sin(bank),Math.cos(bank),Math.cos(arg)*Math.sin(bank));
       max(out,'maxBankError',u.distanceTo(v));tol(u.distanceTo(v),0);out.trucks++;
     }
     if(car.no<6){
        const tail=new T.Vector3(-car.length*.5,0,0).applyMatrix4(root.matrixWorld);
        const next=cars[car.no],head=new T.Vector3(next.car.length*.5,0,0).applyMatrix4(next.root.matrixWorld);
        max(out,'maxCouplerPlaneOriginGapM',tail.distanceTo(head));
     }
   }
   out.cases++;
 }
 report.geometry=out;
}
function dynamics(){
 const out={};
 let base,seq;
 for(const fps of [15,24,30,60,90,120,144]){
   const {lab,state,m,events}=rig({speed:100,table:true,recline:.91});
   const rows=[];
   for(let i=0;i<34*fps;i++){
     if(i===0){state.direction=1;state.rotate=true;state.door=true;state.panto=false;lab.setBlind('side',22);}
     if(i===4*fps){state.door=false;state.panto=true;}
     if(i===8*fps){state.direction=-1;state.rotate=false;}
     if(i===15*fps){state.direction=0;state.drive='brake';lab.setBlind('front',2);}
     if(i===17*fps){state.direction=1;state.radius=300;state.cant=105;state.speed=130;}
     if(i===24*fps){state.tilt=false;}
     if(i===28*fps){state.tilt=true;state.speed=0;}
     lab.update(state,1/fps);
     if(m.rotate>0&&m.rotate<1)assert(m.table===0&&m.recline===0);
     if((i+1)%fps===0){
       const t=(i+1)/fps;
       rows.push([t,m.wheel,m.distance,m.bank,m.blinds.front.position,m.blinds.side[0].position,m.door,m.panto,m.rotate,m.table,m.recline,...m.cars.map(b=>b.roll)]);
       if(t===1)assert(m.cars[0].roll>0&&m.cars[5].roll===0);
       if(t===7)assert(m.cars[5].roll>0&&m.table===1&&m.recline===.91);
       if(t===14)assert(m.cars[5].roll<0);
       if(t===23)tol(m.cars[0].roll,LIMIT_RAD);
       if(t===28)tol(m.cars[5].roll,0);
       if(t===34){tol(m.speed,0);tol(m.cars[0].roll,0);tol(m.cars[0].total,Math.atan(105/1067));}
     }
   }
   if(!base){
     base=rows;seq=events;
     out.angleSeriesDeg=rows.map(r=>({sec:r[0],kmhAxis:'manual',bank:n(deg(r[3])),lead:n(deg(r[11])),end:n(deg(r[16]))}));
   }
   assert.deepEqual(rows,base);assert.deepEqual(events,seq);
   out[fps]={aligned:true,seconds:m.time,dropped:m.dropped,events:events.length,distance:m.distance};
 }
 const {m,lab,state,events}=rig();lab.startDemo();
 out.demo=[];
 for(let i=1;i<=80;i++){
   move(lab,state,1);
   if([1,4,15,47,50,52,78,79,80].includes(i))out.demo.push([i,n(m.speed),m.drive,m.demo]);
 }
 assert.equal(m.speed,0);assert(!m.demo);
 assert(events.some(x=>x[0]==='air:release'));assert(events.some(x=>x[0]==='air:blend'));
 assert(events.some(x=>x[0]==='wheel:stop'));
 tol(Math.sin(m.distance/WHEEL_R+m.wheel),0,1e-8);
 lab.startDemo();move(lab,state,21);const speed=m.speed;lab.stopDemo();
 assert(!m.demo&&Math.abs(state.speed-speed)<=.5);move(lab,state,1);tol(m.speed,state.speed);
 lab.update(state,4.25);tol(m.dropped,4);
 for(const dt of [NaN,-2,Infinity,undefined])lab.update(state,dt);
 const m1=m.time;lab.update(state,NaN);assert.equal(m.time,m1);
 out.demoEvents=events.map(e=>e[0]);report.dynamics=out;
}
function acoustics(){
 const f=rig({speed:86,drive:'power'}),a=createField(f.cars,f.camera),s=f.state,m=f.m;
 a.sync(s,m);const out={};
 assert(a.groups.rolling.n===12&&a.groups.traction.n===6);
 assert(a.groups.door.n===18&&a.groups.wc.n===3&&a.groups.saloon.n===11);
 assert(a.groups.panto.n===3&&a.groups.compressor.n===2);assert(a.groups.reel.n===0);
 f.lab.setBlind('front',6);f.lab.setBlind('side',7);
 a.sync(s,m);assert.equal(a.groups.reel.n,14);
 Object.assign(s,{solo:true,selected:3});a.sync(s,m);
 assert.equal(a.groups.traction.n,0);assert.equal(a.groups.panto.n,0);assert.equal(a.groups.reel.n,2);
 assert.equal(a.groups.wc.n,1);assert.equal(a.groups.rolling.n,2);
 s.selected=2;
 f.move(2,7,1,2,7,1,0);a.sync(s,m);
 out.truckRight=a.groups.traction.gain;out.nearPan=a.groups.traction.pan;
 f.move(2,7,1,65,7,1,0);a.sync(s,m);
 out.truckFar=a.groups.traction.gain;assert(out.truckFar<out.truckRight*.4);
 const sample=()=>{a.sync(s,m);return a.groups.traction.pan;};
 f.move(2,12,1,3,12,1,0);out.left=sample();
 f.move(2,-12,1,3,-12,1,0);out.right=sample();
 assert(out.left<-.4&&out.right>.4);
 out.orders=[];
 for(const speed of [0,2,10,22,34,50,65,80,100,120,130]){
  for(const drive of ['power','coast','brake'])for(const panto of [0,1]){
   const o=orders({speed,drive,panto});
   if(!speed||!panto||drive==='coast')tol(o.load,0);
   if(o.load>0)tol(o.asyn+o.order30+o.order18+o.order10+o.order6,o.load);
   if(panto)out.orders.push({speed,drive,load:n(o.load),fWheel:n(o.wheel),fGear:n(o.gear),fElectrical:n(o.fe),peak:o.load?n(o.audible):null});
  }
 }
 report.acoustics=out;
}
async function lifecycle(){
 const f=fixture(),lab=build(f),s=f.state;assert.equal(lab.diagnostics().context,'none');assert(!lab.horn());
 assert.equal(await lab.unlock(),false);assert.equal(lab.diagnostics().available,false);
 lab.setBlind('side',12);lab.update(s,.2);assert(s.motion.blinds.side[0].position>8);lab.dispose();lab.dispose();
 assert.equal(lab.diagnostics().disposed,true);assert.equal(await lab.unlock(),false);
 const {lab:r,state}=rig({speed:100,drive:'power',direction:1});let costs=[];
 for(let i=0;i<12000;i++){
   if(i%160===0){state.direction*=-1;state.door=!state.door;state.rotate=!state.rotate;r.setBlind('side',i%320===0?1:30);}
   const t=performance.now();r.update(state,1/60);
   if(i>=2000)costs.push(1000*(performance.now()-t));
 }
 costs.sort((a,b)=>a-b);report.nodeMicroseconds={n:costs.length,median:costs[5000],p95:costs[9500],p99:costs[9900],note:'fixed rig, no drawing or real-time audio'};
}
rolls();geometry();dynamics();acoustics();await lifecycle();
console.log(JSON.stringify(report,null,2));

