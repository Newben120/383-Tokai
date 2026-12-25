// E v3 recovery regression. Local vendor, no npm downloads, no rendering.
// Run: node qa/e/resume-20261224/verify.mjs from any working directory.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const vendor=new URL('../../../site/vendor/three.module.js',import.meta.url).href;
registerHooks({resolve(s,c,n){return s==='three'?{url:vendor,shortCircuit:true}:n(s,c);}});
const {fixture}=await import('../fixture.mjs');
const {createMotion,STEP}=await import('../../../site/e/motion.js');
const {createField}=await import('../../../site/e/field.js');
const {createMileage}=await import('../../../site/e/mileage.js');
const {FRONT,SIDE}=await import('../../../site/rolls.js');
const {REVISION}=await import('three');
const report={author:'/root/train383_e_ultra',phase:'Phase 1',at:new Date().toISOString(),three:REVISION,step:STEP,sha256:{},tests:{}};
for(const module of ['acoustics','blinds','field','foley','foley-worker','index','mileage','motion','sound','track','traction']){
  report.sha256[module]=createHash('sha256').update(readFileSync(new URL('../../../site/e/'+module+'.js',import.meta.url))).digest('hex');
}
const eq=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<=e,a+' != '+b);
function phase(){
 const f=fixture({speed:32.4,cant:0,direction:0}),lab=createMotion(f.cars,f.state),s=f.state,m=lab.motion;
 s.direction=1;
 let first,lag,stead,last=0;const reached=[];
 for(let i=0;i<14/STEP;i++){
   lab.update(s,STEP);
   if(m.cars[0].roll>1e-5&&!first)first=m.time;
   const n=m.cars.filter(c=>c.pathK>1e-7).length;
   if(n>last){reached.push({cars:n,sec:m.time,distance:m.distance});last=n;}
   if(m.time<10)assert.equal(m.cars[5].roll,0);
   if(!lag&&m.cars[5].pathK>1e-7)lag=m.time;
 }
 assert.ok(m.cars[5].roll>0&&lag>11&&lag<13);
 eq(m.cars[5].lagSeconds,m.cars[5].lagDistance/9,1e-8);
 assert.equal(reached.length,6);stead=m.cars[5].roll;
 // Manual speed ramp to stop, then move the exhibition track while parked.
 s.speed=0;for(let i=0;i<1/STEP;i++)lab.update(s,STEP);
 const stopAt=m.distance;s.direction=-1;
 for(let i=0;i<35/STEP;i++)lab.update(s,STEP);
 eq(m.distance,stopAt);assert.ok(m.cars[0].pathK<0&&m.cars[5].pathK>0);
 eq(m.cars[5].roll,0);s.speed=32.4;
 let pass;for(let i=0;i<16/STEP;i++){
   lab.update(s,STEP);
   if(!pass&&m.cars[5].pathK<0)pass={s:m.distance-stopAt,time:m.time-50};
 }
 // A stationary realignment is retained as the lead leaves; the trail reaches
 // the changed patch near the physical inter-car interval, not after a timer.
 assert.ok(Math.abs(pass.s-m.cars[5].lagDistance)<1);
 report.tests.curve={leadOn:first,tailOn:lag,delayAt32kmh:m.cars[5].lagDistance/9,reached,steadyDegrees:stead*180/Math.PI,stationaryTailAfterTravel:pass};
}
function accuracy(){
 const h=createMileage(110,0,0),p={};let t=0,s=0,dmax=0,bmax=0,n=0,maxTime=0;
 const sample=d=>Math.sin(d/25)/600,w=d=>.039*Math.cos(d/28);
 for(let i=0;i<82000;i++){
  t+=STEP;const v=i<67000?4+30*(.5+.5*Math.sin(t*.9)):0;
  s+=v*STEP;h.push(s,t,sample(s),w(s));
  if(s<120)continue;
  for(const offset of [0,7.432,21.3,43.385,65.112,108.9]){
    h.read(offset,p);
    dmax=Math.max(dmax,Math.abs(p.pathK-sample(s-offset)));
    bmax=Math.max(bmax,Math.abs(p.pathBank-w(s-offset)));
    assert(p.lagSeconds>=0);maxTime=Math.max(maxTime,p.lagSeconds);n++;
  }
 }
 // Two linear interpolations: time-step distance -> mileage bins -> query.
 const gridBound=(h.spacing**2+(34*STEP)**2)/8;
 assert(dmax<=gridBound/(600*25**2)+1e-12&&bmax<=gridBound*.039/28**2+1e-12);
 report.tests.distanceInterpolation={samples:n,travelMetres:s,bufferSlots:h.count,spacingMetres:h.spacing,maxCurvatureErrorPerMetre:dmax,maxBankErrorRadians:bmax,maxLagSeconds:maxTime};
}
function acousticLinks(){
 const f=fixture({solo:true,selected:2}),r=createMotion(f.cars,f.state),m=r.motion,g=createField(f.cars,f.camera);
 // Fixture deliberately moves A's two view anchors; E must follow the
 // receiver itself, not a fallback longitudinal estimate copied from scenery.
 f.cars[1].a={views:{sideRoll:{anchor:'body',target:[7,2.9,.5]},sideRollR:{anchor:'body',target:[7,2.9,-.5]}}};
 r.setBlind('side',22,2);r.setBlind('side',2,4);r.setBlind('front',16);
 const time=x=>{for(let i=0;i<x/STEP;i++)r.update(f.state,STEP);};
 time(1);f.move(2,7,2.9,.5,7,2.9,0);g.sync(f.state,m);
 eq(g.groups.reel.distance,0);assert.equal(g.groups.reel.n,2);
 eq(g.groups.reel.velocity,m.blinds.side[1].speed);eq(g.groups.reel.frac,1);assert.equal(g.groups.horn.n,0);
 f.state.solo=false;g.sync(f.state,m);assert.equal(g.groups.horn.n,1);assert.equal(g.groups.reel.n,6);
 const pinned=g.getHorn();const a={...pinned};f.state.reverse=true;g.sync(f.state,m);const b={...g.groups.horn};assert.ok(a.distance+20<b.distance);assert.notEqual(pinned,g.getHorn());eq(pinned.distance,a.distance);
 f.state.solo=true;f.state.selected=2;f.move(2,0,.6,-1,1,.6,-1);g.sync(f.state,m);
 eq(g.groups.controller.distance,0);assert.equal(g.groups.controller.n,1);assert(g.groups.traction.distance>6);
 f.state.selected=3;g.sync(f.state,m);assert.equal(g.groups.controller.n,0);eq(g.groups.controller.gain,0);
 f.state.solo=false;g.sync(f.state,m);assert.equal(g.groups.controller.n,3);
 f.state.solo=true;f.state.selected=6;g.sync(f.state,m);assert.equal(g.groups.horn.n,1);assert.equal(pinned.gain,0);
 f.state.selected=2;r.stopBlind('side',2);time(.5);g.sync(f.state,m);assert.equal(g.groups.reel.n,0);
 report.tests.soundOrigins={cassetteCentersTakenFromModel:true,threeEstimatedControllerCases:true,controlAndMotorRaysSeparated:true,soloIntermediateHornSources:0,naganoHeadRange:a.distance,nagoyaHeadRange:b.distance,hiddenCassetteExcluded:true,ringingHornStaysAtOriginalCab:true};
}
function bounds(){
 const f=fixture(),r=createMotion(f.cars,f.state);const m=r.motion;const rf=[m.blinds.front,...m.blinds.side];
 const ids=[];r.setBlind('side',7);for(let i=0;i<2/STEP;i++)r.update(f.state,STEP);
 r.setBlind('side',22);let last=0;
 for(let i=0;i<14/STEP;i++){
  r.update(f.state,STEP);let now=m.blinds.side[1].current;
  if(now!==last){ids.push({n:now,label:SIDE[now].label,t:m.time});last=now;}
 }
 assert.deepEqual(ids.map(a=>a.n),Array.from({length:16},(_,i)=>i+7));
 r.setBlind('front',7);for(let i=0;i<4/STEP;i++)r.update(f.state,STEP);
 assert.equal(m.blinds.front.current,7);assert.equal(FRONT[5].service,FRONT[7].service);
 assert.equal(m.blinds.side[0].current,22);report.tests.transport={labels:ids,frontFrames:FRONT.length-1,sideFrames:SIDE.length-1};
}
function footboard(){
 const f=fixture(),r=createMotion(f.cars,f.state),m=r.motion;
 eq(m.footrest,0);f.state.footrest=true;
 let maxInc=0,n=0,v=0;while(m.footrest<1&&n++<100){
  r.update(f.state,STEP);assert.ok(m.footrest>=v);
  maxInc=Math.max(m.footrest-v,maxInc);v=m.footrest;
 }eq(m.footrest,1);assert.ok(maxInc<.04&&n*STEP>=.48);
 f.state.footrest=0;for(let i=0;i<12;i++)r.update(f.state,STEP);
 const intermediate=m.footrest;assert.ok(intermediate>0&&intermediate<1);
 f.state.footrest=.77;for(let i=0;i<92;i++)r.update(f.state,STEP);
 const held=m.footrest;eq(held,.77);
 // A fresh press/release doesn't disturb unrelated equipment.
 assert.equal(m.table,0);assert.equal(m.rotate,0);
 f.state.footrest=false;for(let i=0;i<56;i++)r.update(f.state,STEP);
 eq(m.footrest,0);report.tests.footboard={forwardS:n*STEP,maxInc,releaseMidway:intermediate,partial:held,released:m.footrest};
}
function quasiStatic(){
 const pairs=[];
 for(const speed of [0,36,90,130])for(const cant of [0,55,105])for(const dir of [-1,0,1]){
  const f=fixture({speed,cant,direction:dir,radius:400,tilt:true}),r=createMotion(f.cars,f.state),m=r.motion;
  const v=speed/3.6,obs=m.cars[0],normal=[-Math.sin(obs.total),Math.cos(obs.total)];
  const expected=normal[0]*-9.80665+normal[1]*(-v*v*m.k);
  eq(obs.lateralRightMS2,expected);
  const baseline=obs.cantOnlyRightMS2,actual=obs.lateralRightMS2;
  if(speed===0||dir===0)eq(actual,baseline);
  else assert.ok(Math.abs(actual)<=Math.abs(baseline)+1e-10);
  f.state.tilt=false;for(let i=0;i<700;i++)r.update(f.state,STEP);
  eq(obs.lateralRightMS2,baseline);
  pairs.push({speed,dir,cant,bodyOn:actual,bodyOff:baseline});
 }
 const get=(v,c,dir)=>pairs.find(o=>o.speed===v&&o.cant===c&&o.dir===dir);
 for(const speed of [0,36,90,130])for(const cant of [0,55,105]){
  eq(get(speed,cant,-1).bodyOn,-get(speed,cant,1).bodyOn);
  eq(get(speed,cant,-1).bodyOff,-get(speed,cant,1).bodyOff);
 }
 // Independent engineering reference: Persson VTI 595A, eq (2-3),
 // table 2-1, first line. The paper uses magnitude and rounded input/output;
 // the rig explicitly defines the rightward axis. Zero cant avoids applying
 // a standard-gauge maintenance parameter to the 1067 mm vehicle.
 const q=fixture({speed:113,direction:1,cant:0,radius:1000,tilt:false});
 const sample=createMotion(q.cars,q.state).motion.cars[1];
 assert.ok(Math.abs(Math.abs(sample.lateralRightMS2)-.98)<.01);
 report.tests.quasiStatic={independentExample:{source:'VTI 595A (2007), table 2-1 row 1 / eq 2-3',
  speedKmh:113,radiusM:1000,cantMM:0,bodyTilt:false,referenceMagnitude:0.98,renderedSignedRight:sample.lateralRightMS2,toleranceMS2:.01},cases:pairs.length,units:'m/s^2, right looking to Nagano positive',sample:get(90,55,1),notMeasuredOnCar:true};
}

function room(){ 
 const f=fixture({speed:90,solo:false,selected:2,view:'free',inside:false,direction:1,cant:55,radius:400,tilt:true});
 const motion=createMotion(f.cars,f.state),field=createField(f.cars,f.camera);
 for(let i=0;i<600;i++)motion.update(f.state,STEP);
 const g=field.enclosure;
 function at(no,x,y,z){f.move(no,x,y,z,x+.1,y,z-.1);field.sync(f.state,motion.motion);return {...g};}
 for(let no=1;no<=6;no++){
  eq(at(no,.5,2.2,0).mix,1);assert.equal(g.car,no);assert(g.auto);
  eq(at(no,0,.6,0).mix,0);eq(at(no,0,3.65,0).mix,0);eq(at(no,0,2.1,3).mix,0);
  const a=at(no,.25,2.1,1.325),b=at(no,.25,2.1,-1.325);eq(a.mix,.5);eq(a.mix,b.mix);
 }
 const cuts=Array.from({length:53},(_,i)=>at(2,2.1,2,1.065+.01*i).mix);
 for(let i=1;i<cuts.length;i++)assert(cuts[i]<=cuts[i-1]+1e-9&&cuts[i-1]-cuts[i]<.058);
 eq(cuts[0],1);eq(cuts.at(-1),0);eq(at(2,7.77,2,0).atDoor,1);eq(at(2,1,2,0).atDoor,0);
 eq(at(1,10.85,2,0).mix,0);eq(at(6,-10.53,2,0).mix,0);
 // No false corridor covering the whole inter-car gap. Fully coupled test
 // on straight plain track, where adjoining cars actually line up.
 f.state.direction=0;f.state.cant=0;
 for(let i=0;i<2500;i++)motion.update(f.state,STEP);
 const half=f.cars[1].car.length/2;
 eq(at(2,-half,2,0).mix,1);eq(at(2,-half,2,.85).mix,0);
 f.state.solo=true;eq(at(2,-half,2,0).mix,0);eq(at(3,0,2,0).mix,0);
 for(const preset of ['side','passenger']){
  f.state.view=preset;f.state.inside=preset==='passenger';
  eq(at(2,0,2,0).mix,+(preset==='passenger'));assert.equal(g.auto,false);
 }
 report.tests.enclosure={carRelativeCentresAndTilts:6,softWallSamples:cuts.length,
 maxChangeAt1cm:Math.max(...cuts.slice(1).map((v,i)=>Math.abs(v-cuts[i]))),
 bothWalls:.5,positiveIsInside:true,registeredDoors:true,gangwayVersusFullWidth:true,soloGapOpen:true,method:'interpolated geometry not acoustic calibration'};
}

room();phase();accuracy();acousticLinks();bounds();footboard();quasiStatic();
console.log(JSON.stringify(report,null,2));
