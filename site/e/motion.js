/** 383 fixed-step vehicle and equipment experiment. Agent E. */
import {approach,bound,clamp,ease,G,GAUGE_MM,LIMIT_RAD,poseCar,TAU,tiltDemand,WHEEL_R} from './track.js';
import {createBlinds} from './blinds.js';
import {createMileage} from './mileage.js';

export const defaults=Object.freeze({
  speed:0,drive:'coast',direction:0,radius:400,cant:80,tilt:true,
  head:true,tail:true,cabin:true,door:false,saloon:true,wc:false,
  panto:true,rotate:false,table:false,recline:0,footrest:0,rollLight:true,rollSound:true,
  volume:.52,muted:true,inside:false,selected:1
});
export const STEP=1/120,DEMO_SECONDS=80;
const ACCEL_END=47,COAST_END=51.25,BRAKE_END=79,STEPS=30;
const CH=['head','tail','cabin','door','saloon','wc','panto','rotate','table','recline','footrest'];
const stroke={head:.11,tail:.14,cabin:.27,door:1.68,saloon:.94,wc:1.12,panto:3.95,rotate:2.52,table:.67,recline:.76,footrest:.48};
const back={door:1.94,saloon:1.16,wc:1.15,panto:3.4,table:.63,recline:.68,footrest:.34};
const audible=new Set(['door','saloon','wc','panto','rotate','table','recline']);
const driveMode=v=>v==='power'||v==='brake'?v:'coast';
const on=(s,k)=>+!!(s[k]??defaults[k]);
const input=(s,k)=>k==='recline'||k==='footrest'?bound(s[k],0,1):on(s,k);
function slots(s,m){
  const a={};
  for(const k of CH){const x=input(s,k);a[k]={x,to:x,busy:false};m[k]=x;}
  return a;
}
function move(k,to,m,a,emit){
  const p=a[k];
  if(to!==p.to){
    p.to=to;p.busy=p.x!==to;
    if(p.busy&&audible.has(k))emit(k+':start',to,p.x);
  }
  if(p.x!==to){
    const sec=to>p.x?stroke[k]:back[k]||stroke[k];
    p.x=approach(p.x,to,1/sec,STEP);
    if(p.x===to&&p.busy){
      p.busy=false;
      if(audible.has(k))emit(k+':end',to,to);
    }
  }
  m[k]=k==='recline'?p.x:ease(p.x);
  if(p.busy)m.actuating=true;
}
function operate(s,m,a,emit){
  m.actuating=false;
  for(let i=0;i<7;i++)move(CH[i],on(s,CH[i]),m,a,emit);
  const turning=on(s,'rotate')!==a.rotate.x;
  // Stow the back and table, rotate, then restore the latest requested settings.
  move('table',turning?0:on(s,'table'),m,a,emit);
  move('recline',turning?0:input(s,'recline'),m,a,emit);
  if(m.table===0&&m.recline===0)move('rotate',on(s,'rotate'),m,a,emit);
  // Observed reversible Green footboard / ordinary spring-loaded pad.
  // This is a presentation phase, not an asserted mechanical interlock.
  // Cabin module C decides which seats and fittings actually have it.
  const pad=a.footrest,next=input(s,'footrest');
  if(next!==pad.to){
    pad.from=pad.x;pad.to=next;pad.t=0;pad.busy=pad.x!==next;
    pad.duration=(next>pad.x?stroke.footrest:back.footrest)*Math.max(.20,Math.abs(next-pad.x));
  }
  if(pad.busy){
    pad.t=Math.min(pad.duration,pad.t+STEP);
    const t=pad.t/pad.duration;
    pad.x=t===1?pad.to:pad.from+(pad.to-pad.from)*ease(t);
    pad.busy=pad.t<pad.duration;
    if(pad.busy)m.actuating=true;
  }
  m.footrest=pad.x;
  m.turnPending=turning;if(turning)m.actuating=true;
}
function profile(m){
  const t=m.demoSeconds;
  m.drive=t<4?'coast':t<ACCEL_END?'power':t<COAST_END?'coast':t<BRAKE_END?'brake':'coast';
  if(t<4)return 0;
  if(t<ACCEL_END)return 90*(t-4)/(ACCEL_END-4);
  if(t<COAST_END)return 90-2*(t-ACCEL_END)/(COAST_END-ACCEL_END);
  if(t<BRAKE_END)return 88*(BRAKE_END-t)/(BRAKE_END-COAST_END);
  return 0;
}
function track(s,m,init=false){
  const dir=Math.sign(bound(s.direction,-1,1,0));
  const k=dir/bound(s.radius,300,2000,400), c=dir*bound(s.cant,0,105,80);
  if(init||k!==m.goalK||c!==m.goalCant){
    m.goalK=k;m.goalCant=c;m.startK=init?k:m.k;m.startCant=init?c:m.cantMM;m.trackTime=init?1:0;
  }
  if(!init&&m.trackTime===1)return;
  m.trackTime=Math.min(1,m.trackTime+STEP/.84);
  const blend=ease(m.trackTime);
  m.k=m.trackTime===1?k:m.startK+(k-m.startK)*blend;
  m.cantMM=m.trackTime===1?c:m.startCant+(c-m.startCant)*blend;
  if(Math.abs(m.k)<1e-10)m.k=0;
  m.bank=Math.atan2(m.cantMM,GAUGE_MM);
}
function servo(p,dt){
  const w=5.6,err=p.roll-p.demand,c=p.rate+w*err,e=Math.exp(-w*dt);
  p.roll=clamp(p.demand+(err+c*dt)*e,-LIMIT_RAD,LIMIT_RAD);
  p.rate=(p.rate-w*c*dt)*e;
  if(Math.abs(p.roll-p.demand)<1e-8&&Math.abs(p.rate)<1e-7){p.roll=p.demand;p.rate=0;}
}
export function createMotion(cars,initial,emit=()=>{}){
  let state=initial;
  const reels=createBlinds(initial,emit);
  const m={cars:[],demo:false,demoSeconds:0,demoDuration:DEMO_SECONDS,
    speed:bound(state.speed,0,130),drive:driveMode(state.drive),distance:0,wheel:0,time:0,
    dropped:0,turnPending:false,actuating:false,blinds:reels.blinds};
  track(state,m,true);
  const a=slots(state,m),lead=Math.max(...cars.map(({car})=>car.x));
  const mileage=createMileage(lead-Math.min(...cars.map(({car})=>car.x)),m.k,m.bank);
  const roll=on(state,'tilt')?tiltDemand(m.speed/3.6,m.k,m.bank):0;
  for(const entry of cars){
    const {car}=entry;
    entry.motion=m.cars[car.no-1]={no:car.no,lagDistance:lead-car.x,lagSeconds:0,roll,total:m.bank+roll,
      rate:0,demand:roll,bogies:[{},{}]};
  }
  let acc=0,ticks=0,demoTicks=0,geoK=NaN,geoBank=NaN;
  function apply(){
    const moved=geoK!==m.k||geoBank!==m.bank;
    for(const {root,pivot,car,motion:p} of cars){
      if(moved){
        poseCar(car,m.k,m.bank,p);
        root.position.set(p.x,p.y,p.z);root.rotation.set(p.bank,p.yaw,0,'YXZ');
      }
      p.total=m.bank+p.roll;
      // Quasi-static lateral component of gravity + centrifugal apparent
      // acceleration in the passenger's car-fixed axes; +Z points right,
      // looking towards Nagano. Does not model vibration, roll acceleration,
      // suspension deflection, real ride-comfort or measured passenger forces.
      const a=(m.speed/3.6)**2*m.k;
      p.lateralRightMS2=G*Math.sin(p.total)-a*Math.cos(p.total);
      p.cantOnlyRightMS2=G*Math.sin(m.bank)-a*Math.cos(m.bank);
      if(pivot.rotation.x!==p.roll)pivot.rotation.x=p.roll;
    }
    geoK=m.k;geoBank=m.bank;state.motion=m;
  }
  function step(){
    m.time=++ticks*STEP;
    const old=m.speed,drive=m.drive;
    if(m.demo){
      if(state.speed!==0||state.drive!=='coast')m.demo=false;
      else{
        m.demoSeconds=Math.min(DEMO_SECONDS,++demoTicks*STEP);
        m.speed=profile(m);
        if(m.demoSeconds>=DEMO_SECONDS-1e-8)m.demo=false;
      }
    }
    if(!m.demo){
      m.drive=driveMode(state.drive);
      m.speed=approach(m.speed,bound(state.speed,0,130),65,STEP);
    }
    const v=m.speed/3.6,ds=(m.speed+old)/7.2*STEP;
    m.distance+=ds;m.wheel=(m.wheel-ds/WHEEL_R)%TAU;
    if(m.drive!==drive){
      if(m.drive==='brake')emit('air:apply');
      if(drive==='brake'&&(!m.demo||v>1.5))emit('air:release');
      if(m.drive==='power'&&v<.3&&drive!=='brake'&&!m.demo)emit('air:release');
    }
    if(old>5&&m.speed<=5&&m.drive==='brake')emit('air:blend');
    if(old>.06&&m.speed<=.06)emit('wheel:stop');
    operate(state,m,a,emit);track(state,m);reels.step(state,STEP);
    mileage.push(m.distance,m.time,m.k,m.bank);
    for(const {motion:p} of cars){
      mileage.read(p.lagDistance,p);
      p.demand=on(state,'tilt')&&p.pathK*m.k>0 ? tiltDemand(v,p.pathK,p.pathBank) : 0;
      servo(p,STEP);
    }
  }
  function update(s,dt){
    state=s;
    const elapsed=Number.isFinite(dt)&&dt>0?dt:0;
    acc+=Math.min(STEPS*STEP,elapsed);
    m.dropped+=Math.max(0,elapsed-STEPS*STEP);
    let n=0;
    while(acc+1e-11>=STEP&&n++<STEPS){step();acc-=STEP;}
    apply();return m;
  }
  function startDemo(){
    if(m.demo)return;
    state.speed=0;state.drive='coast';state.door=false;state.panto=true;
    m.demo=true;demoTicks=0;m.demoSeconds=0;m.drive='coast';m.speed=0;emit('air:release');
  }
  function stopDemo(){
    if(!m.demo)return;
    m.demo=false;state.speed=Math.round(m.speed);state.drive=m.drive;
  }
  apply();
  return {update,motion:m,startDemo,stopDemo,setBlind:reels.setBlind,
    stopBlind:reels.stopBlind,resetBlinds:reels.resetBlinds};
}

