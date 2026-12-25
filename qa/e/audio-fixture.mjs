/** E | audio component and control tests only. Not the user interface. */
import {build} from '../../site/e/index.js';
import {createStage} from '../../site/e/sound.js';
import {createMotion} from '../../site/e/motion.js';
import {fixture} from './fixture.mjs';

let f=fixture(),lab=build(f),s=f.state,gesture=0,rests=0,started=0,horns=0,pcm=null;
const bar=document.getElementById('result');
document.getElementById('trigger').onclick=async function(){
  const t=performance.now();
  const a=lab.unlock(),b=lab.unlock();
  const ok=await a&&await b;
  s.muted=!ok;
  started=performance.now()-t;
  bar.textContent=ok?'running':'denied';gesture++;
  lab.update(s,1/60);
};
document.getElementById('horn').onclick=()=>{
  if(lab.horn())horns++;lab.update(s,1/60);
};
document.getElementById('mute').onclick=()=>{
  s.muted=true;lab.update(s,1/60);rests++;
};
function prep(kind){
  let opts={volume:.85,muted:false},rate=48000,sec=3.25;
  if(kind==='demo')sec=81;
  if(kind==='accel')sec=22;
  if(kind==='brakes')sec=11;
  if(kind==='switch')sec=11;
  if(kind==='pan'||kind==='static'||kind==='loadtest')sec=6;
  if(kind==='blind'||kind==='blind-muted'||kind==='blind-side1')sec=17;
  if(kind==='events'||kind==='events-inside')sec=18;
  if(kind==='switch'||kind==='pan'||kind==='loadtest'){opts.speed=67;opts.drive='power';}
  if(kind.startsWith('speed-')){
    const [,v,drive='power',listener='outside']=kind.split('-');
    opts.speed=+v;opts.drive=drive;opts.inside=listener==='inside';
  }
  if(kind==='events-inside')opts.inside=true;
  if(kind==='blind-muted')opts.rollSound=false;
  if(kind==='blind-side1'){opts.solo=true;opts.selected=2;}
  if(kind==='lowrate')rate=22050;
  return {opts,rate,sec};
}
async function render(kind){
  const {opts,rate,sec}=prep(kind),T=performance.now();
  const ctx=new OfflineAudioContext(2,sec*rate,rate);
  const {cars,camera,state,move}=fixture(opts);
  const stage=createStage(ctx,cars,camera);
  let now=0;
  const marks=[];
  const r=createMotion(cars,state,(k,a,b)=>{stage.emit(k,a,b,now);marks.push([k,now]);});
  const m=r.motion,fps=60;
  if(kind==='demo'||kind==='accel')move(2,5.2,1.35,3.2,4,.51,0);
  if(kind.startsWith('blind'))move(2,-6.49,2.89,2.21,-6.49,2.952,1.407);
  if(kind==='events')move(1,-7,1.78,3.5,-7,1.76,.1);
  if(kind==='pan')move(2,12,1.03,2,12,1.03,0);
  if(opts.inside)move(2,7.1,2.27,.12,-1,2.24,.35);
  stage.sync(state,m,0);
  if(kind==='demo'||kind==='accel')r.startDemo();
  if(kind==='brakes')stage.emit('air:release',1,0,0);
  const costs=[],cues=[];
  for(let frame=1;frame<sec*fps;frame++){
    now=frame/fps;
    if(kind==='brakes'){
      if(frame===291)stage.emit('air:release',1,0,now);
      if(frame===498)stage.emit('air:apply',1,0,now);
      if(frame===563)stage.emit('air:blend',1,0,now);
    }
    if(kind==='pan'){
      if(frame===120)move(2,-12,1.03,2,-12,1.03,0);
      if(frame===240)move(2,6,2,79,6,1,0);
    }
    if(kind.startsWith('blind')){
      if(frame===14)r.setBlind('side',7,kind==='blind-side1'?1:0);
      if(frame===120)r.setBlind('side',22,kind==='blind-side1'?1:0);
      if(frame===208)r.stopBlind('side');
      if(frame===305)r.setBlind('side',22,kind==='blind-side1'?1:0);
    }
    if(kind==='events'||kind==='events-inside'){
      if(frame===12)state.door=true;
      if(frame===190)state.door=false;
      if(frame===318)state.panto=false;
      if(frame===532)state.panto=true;
      if(frame===798)stage.emit('horn',1,0,now);
      if(frame===885)state.wc=true;
      if(frame===972)state.wc=false;
      if(opts.inside){
        if(frame===43)state.saloon=false;
        if(frame===201)state.saloon=true;
        if(frame===319){state.recline=.83;state.table=true;}
        if(frame===396)state.rotate=true;
      }
    }
    if(kind==='loadtest'||kind==='lowrate'){
      if(frame%9===0){
        state.speed=frame%131;
        state.drive=frame%18===0?'power':'brake';
        for(const k of ['door','panto','saloon','rotate','table','wc'])state[k]=!state[k];
        state.recline=state.wc ? .83:.41;
        if(frame%27===0)r.stopBlind('front');else r.setBlind('front',frame%16+1);
        r.setBlind('side',frame%30+1);stage.emit('horn',1,0,now);
      }
    }
    if(kind==='switch'){
      if(frame===150)state.drive='coast';
      if(frame===300)state.drive='brake';
      if(frame===450)state.muted=true;
      if(frame===510){state.muted=false;state.volume=.15;}
      if(frame===580){state.volume=.62;state.drive='power';}
    }
    const t=performance.now();
    r.update(state,1/fps);stage.sync(state,m,now);
    costs.push(performance.now()-t);
    if(frame%30===0)cues.push([now,m.speed,m.drive,m.blinds.side[1].position,stage.stats().orders.audible]);
  }
  const before=stage.stats(),scheduled=performance.now()-T;
  const buffer=await ctx.startRendering();
  const elapsed=performance.now()-T;
  const a=buffer.getChannelData(0),b=buffer.getChannelData(1);
  let peak=0,rms=0;
  pcm=new Int16Array(a.length*2);
  for(let i=0;i<a.length;i++){
    if(!Number.isFinite(a[i]+b[i]))throw Error('non-finite PCM');
    peak=Math.max(peak,Math.abs(a[i]),Math.abs(b[i]));
    rms+=a[i]*a[i]+b[i]*b[i];
    // Tiny edge fade is only for the downloadable excerpt.
    const gain=Math.min(1,i/(.01*rate),(a.length-1-i)/(.109*rate));
    pcm[i*2]=Math.round(32767*gain*Math.max(-1,Math.min(1,a[i])));
    pcm[i*2+1]=Math.round(32767*gain*Math.max(-1,Math.min(1,b[i])));
  }
  costs.sort((a,b)=>a-b);
  const after=stage.stats();stage.dispose();
  return {kind,opts,rate,sec,scheduled,elapsed,marks,cues,peak,rms:Math.sqrt(rms/a.length/2),
    bytes:pcm.byteLength,maxJS:costs.at(-1),p95JS:costs[Math.floor(.95*costs.length)],
    before,afterShots:after.shots,disposed:stage.stats()};
}
function pageChunk([a,b]){
  const data=new Uint8Array(pcm.buffer,a,b-a);
  let bin='';
  for(let i=0;i<data.length;i+=16384)bin+=String.fromCharCode(...data.subarray(i,i+16384));
  return btoa(bin);
}
function state(){return {gesture,horns,rests,started,roll:s.motion.blinds.side[1],...lab.diagnostics()};}
function drive(){
  s.drive='power';s.speed=86;s.door=true;s.table=true;s.panto=false;lab.setBlind('side',22);
  lab.update(s,.1);return state();
}
function step(){lab.update(s,.1);return state();}
function destroy(){lab.dispose();return state();}
function restart(){f=fixture();lab=build(f);s=f.state;return state();}
function fail(){
  lab.dispose();
  const old=globalThis.AudioContext;
  globalThis.AudioContext=class{constructor(){throw new Error('mocked deny');}};
  const q=fixture(),r=build(q);
  const promise=r.unlock();
  globalThis.AudioContext=old;
  r.setBlind('side',13);r.update(q.state,.2);
  const diag=r.diagnostics();r.dispose();
  return promise.then(ok=>({ok,diag,position:q.state.motion.blinds.side[0].position}));
}
window.audioTest={render,pageChunk,state,drive,step,destroy,restart,fail};

