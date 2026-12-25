// Agent E: matched microphone position, same random seed; no third-party audio.
import {fixture} from '../fixture.mjs';
import {createMotion} from '../../../site/e/motion.js';
import {createStage} from '../../../site/e/sound.js';
export async function test(key){
 const rate=32000,sec=6,ctx=new OfflineAudioContext(2,sec*rate,rate);
 const walk=key.startsWith('sweep'),door=key.startsWith('door');
 const auto=key.endsWith('auto'),forced=key.endsWith('forcedIn');
 const f=fixture({speed:72,radius:400,cant:55,direction:1,tilt:true,selected:2,solo:true,
  drive:'power',muted:false,volume:.61,view:auto?'free':forced?'salon':'side',inside:forced,door});
 const s=f.state,r=createMotion(f.cars,s),m=r.motion,h=createStage(ctx,f.cars,f.camera,38304);
 const trace=[];
 for(let i=0;i<60*sec;i++){
  const t=i/60;
  // Two seconds inside the compartment, walk out through the body in free,
  // stay outside and come back. The physical camera, source frame & filters
  // are those actually read by the app. This is not claimed as a walking route.
  const z=walk? .48+1.7*(t<1.5?0:t<2.5?t-1.5:t<4?1:t<5?5-t:0):.48;
  const x=door?7.77:2.4;f.move(2,x,2.05,z,x+.38,2.05,z-.9);
  h.sync(s,m,t);const k=h.stats().listener;
  trace.push([+t.toFixed(4),+z.toFixed(4),+k.mix.toFixed(5),+k.atDoor.toFixed(5),k.car]);
  r.update(s,1/60);
 }
 const o=await ctx.startRendering(),stats=h.stats();h.dispose();
 const vals=[];
 for(let j=0;j<2;j++){
   const ar=new Uint8Array(o.getChannelData(j).buffer),parts=[];
   for(let k=0;k<ar.byteLength;k+=8192)parts.push(String.fromCharCode(...ar.subarray(k,k+8192)));
   vals.push(btoa(parts.join('')));
 }
 return {rate,sec,trace,data:vals,postDispose:h.stats().voices,events:stats.events};
}
