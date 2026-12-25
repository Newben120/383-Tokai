/* Agent E: callable QA function evaluated on the actual production exhibition page.
   48 kHz stereo OfflineAudioContext. No downloaded audio, voices or music.
   Fixed seed shared with live createStage. No stops or ring phases constructed in post. */
async function take(kind){
 const {createStage}=await import('/e/sound.js'),{createMotion,defaults}=await import('/e/motion.js'),
   {layout}=await import('/a/layout.js'),T=await import('three');
 const cars=unit.cars,src=kind==='horn'?1:kind==='pan'?4:2,entry=cars[src-1];
 const ctx=new OfflineAudioContext(2,48000*({run:82,modes:11,doors:13,reel:10,pan:11,horn:3}[kind]),48000);
 const cam=new T.PerspectiveCamera(),s={...defaults,selected:src,solo:true,inside:false,muted:false,volume:.82};
 if(kind==='modes'){s.speed=72;s.drive='power';}
 const stage=createStage(ctx,cars,cam,38304),timeline=[],triggers=[];
 let now=0;
 const r=createMotion(cars,s,(key,a,b)=>{triggers.push({at:now,key,phase:a});stage.emit(key,a,b,now);});
 const v=(arr)=>entry.body.localToWorld(new T.Vector3(...arr));
 function ear(pt,aim){cam.position.copy(v(pt));cam.up.set(0,1,0);cam.lookAt(v(aim));cam.updateWorldMatrix(true,false);return {eye:pt,target:aim};}
 let view;
 if(kind==='reel'){
  const [x,y,z]=entry.a.views.sideRoll.target;view=ear([x+.13,y-.025,z+1.05],[x,y,z]);
 }else if(kind==='doors'){
  const x=layout(src).doors[0].x;view=ear([x+.43,1.7,2.40],[x,1.7,1.40]);
 }else if(kind==='pan')view=ear([6.65,4.29,2.77],[7.41,4.28,0]);
 else if(kind==='horn')view=ear([12.5,1.61,2.72],[10.45,1.10,0]);
 else view=ear([4.35,1.52,3.75],[entry.car.bogies[0],.52,0]);
 stage.sync(s,r.motion,0);
 for(let i=1;i<ctx.length/ctx.sampleRate*60;i++){
  now=i/60;
  function doIt(label,fn){fn();timeline.push({time:now,label})}
  if(kind==='run'&&i===30)doIt('80秒走行デモ開始',()=>r.startDemo());
  if(kind==='modes'){
   if(i===210)doIt('72 km/h・惰行',()=>s.drive='coast');
   if(i===420)doIt('72 km/h・制動',()=>s.drive='brake');
  }
  if(kind==='doors'){
   if(i===30)doIt('乗降扉を開く',()=>s.door=true);
   if(i===268)doIt('乗降扉を閉じる',()=>s.door=false);
  }
  if(kind==='reel'){
   if(i===26)doIt('側面08→12',()=>r.setBlind('side',12,2));
   if(i===142)doIt('上昇中・中間で一時停止',()=>r.stopBlind('side',2));
   if(i===207)doIt('同じ目標へ再開',()=>r.setBlind('side',12,2));
   if(i===367)doIt('12→08逆送り',()=>r.setBlind('side',8,2));
  }
  if(kind==='pan'){
   if(i===30)doIt('集電装置・下降',()=>s.panto=false);
   if(i===305)doIt('集電装置・上昇',()=>s.panto=true);
  }
  if(kind==='horn'&&i===43)doIt('長野方の警笛',()=>stage.emit('horn',1,0,now));
  r.update(s,1/60);stage.sync(s,r.motion,now);
 }
 const b=await ctx.startRendering(),peakStats=[0,0],rms=[0,0],pcm=new Int16Array(b.length*2);
 for(let c=0;c<2;c++){const x=b.getChannelData(c);for(let i=0;i<x.length;i++){
  if(!Number.isFinite(x[i])||Math.abs(x[i])>=1)throw Error('Unexpected PCM sample');
  peakStats[c]=Math.max(peakStats[c],Math.abs(x[i]));rms[c]+=x[i]*x[i];
  pcm[2*i+c]=Math.round(32767*x[i]);
 }rms[c]=Math.sqrt(rms[c]/b.length);}
 window.__ePCM=pcm;
 const stats=stage.stats();stage.dispose();
 return {kind,seconds:ctx.length/ctx.sampleRate,rate:ctx.sampleRate,modelId:entry.car.id||entry.car.no,
  actualAAnchor:entry.a.views.sideRoll?.target,perspective:view,solo:s.solo,selected:src,
  stepsPerSecond:120,spatialUpdatesPerSecond:60,peak:peakStats,rms,byteLength:pcm.byteLength,
  timeline,triggers,events:stats.events,sourceCount:stats.voices,activeAfterDispose:stage.stats().voices};
}
