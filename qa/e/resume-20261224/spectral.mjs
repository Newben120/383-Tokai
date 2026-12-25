/* E | Use deterministic procedural graph on a local OfflineAudioContext.
   This bench makes *no assertion* about recorded A4 spectra or actual SPL. */
import {fixture} from '../fixture.mjs';
import {DEST_X,PORT_SIDE} from '../../../site/a/register.js';
import {createMotion} from '../../../site/e/motion.js';
import {createStage} from '../../../site/e/sound.js';
const rate=24000,seconds=2.8;
export async function render(key){
 const ctx=new OfflineAudioContext(2,Math.round(rate*seconds),rate);
 const value=['power','coast','brake'].includes(key)?key:'power';
 const horn=key.startsWith('horn'), reel=key.startsWith('roll');
 const f=fixture({muted:false,volume:.68,drive:value,speed:horn||reel?0:69,
  inside:key==='interior',solo:true,selected:horn?1:key==='trailer'?3:2,rollSound:key!=='roll-off'});
 const s=f.state;
 if(horn){
  const z=2.8,x=key.includes('left')?15.31:5.41;
  f.move(1,x,1.6,z,x,1.6,z-1);
 }else if(reel){ f.move(2,DEST_X[2],PORT_SIDE.y,2.3,DEST_X[2],PORT_SIDE.y,1); }
 else{
  const z=key==='far'?85:3.5;const x=2.4;f.move(s.selected,x,1.4,z,x,1.4,z-1);
 }
 const g=createStage(ctx,f.cars,f.camera,38304),m=createMotion(f.cars,s);
 g.sync(s,m.motion,0);
 for(let i=1;i<seconds*60;i++){
  const t=i/60;
  if(horn&&!key.includes('no-')&&i===30)g.emit('horn',1,0,t);
  if(reel&&i===25)m.setBlind('side',22,2);
  m.update(s,1/60);g.sync(s,m.motion,t);
 }
 const x=await ctx.startRendering();const data=[];
 for(let j=0;j<x.numberOfChannels;j++){
  const ba=new Uint8Array(x.getChannelData(j).buffer);let ss='';
  for(let k=0;k<ba.length;k+=4096)ss+=String.fromCharCode(...ba.subarray(k,k+4096));
  data.push(btoa(ss));
 }
 const stats=g.stats();g.dispose();
 return {data,rate,sec:seconds,eventCounts:stats.events};
}
