/**
 * Original transient generation: rail joints, compressed air, passenger
 * equipment, pantograph and mechanism sounds. No third-party samples.
 * Author: train383_phase1_e | See docs/E-AUDIO.md
 */
import {TAU,ramp} from './track.js';
export function seeded(seed=38304){
  let x=seed|0;
  return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/2147483648-1;};
}
function line(keys,time){
  for(let j=1;j<keys.length;j++){
    const [end,hz]=keys[j];
    if(time<=end){
      const [start,f0]=keys[j-1];
      return f0+(hz-f0)*(time-start)/(end-start);
    }
  }
  return keys[keys.length-1][1];
}
// Two different observed pressure-release trajectories, synthesized as
// resonant turbulence rather than resampled or slowed recordings.
export const WHISTLE_A=[[0,3760],[.28,3530],[.78,3240],[1.22,2890],[1.72,2510],[2.3,2010],[2.58,1790],[3.22,1360],[3.77,1020],[4.04,915],[4.27,855]];
export const WHISTLE_B=[[0,2680],[.25,2590],[.5,2345],[.75,2140],[1.1,1870],[1.52,1640],[2,1260],[2.5,970],[2.8,930]];
export function renderSample(key,sr){
  let seed=383;
  for(let j=0;j<key.length;j++)seed=(Math.imul(seed,31)+key.charCodeAt(j))|0;
  const random=seeded(seed);let a;
  const set=d=>{a=new Float32Array(Math.ceil(d*sr));};
  function ring(t,freq,decay,level,droop=0){
    const start=Math.round(t*sr),stop=Math.min(a.length,start+Math.ceil(7*decay*sr));
    const w=TAU*freq/sr,g=Math.exp(-1/(sr*decay));
    let phase=0,m=level;
    for(let i=start;i<stop;i++){a[i]+=m*Math.sin(phase);m*=g;phase+=w*(1+droop*(i-start)/sr);}
  }
  // Driven complex resonator with an interpolated gain envelope and
  // 32-sample control hop; compensate for spectral bandwidth.
  function jet(t0,d,frequency,endFreq,bw,level,attack,release){
    const start=Math.round(t0*sr),stop=Math.min(a.length,start+Math.ceil(d*sr));
    let x=0,y=0,cs=0,sn=0,gain=0,dg=0;
    const alpha=Math.exp(-Math.PI*bw/sr),amp=Math.sqrt(6*(1-alpha*alpha))*level;
    const env=t=>amp*ramp(0,attack,t)*ramp(-d,-d+release,-t);
    for(let i=start;i<stop;i++){
      const j=i-start;
      if(!(j&31)){
        const t=j/sr;
        const f=typeof frequency==='number'?frequency+(endFreq-frequency)*(t/d):frequency(t);
        const w=TAU*Math.min(sr*.45,Math.max(18,f))/sr;
        cs=Math.cos(w)*alpha;sn=Math.sin(w)*alpha;
        gain=env(t);dg=(env(t+32/sr)-gain)/32;
      }
      const dx=cs*x-sn*y+random();
      y=sn*x+cs*y;x=dx;
      a[i]+=x*gain;gain+=dg;
    }
  }
  function click(t,pitch,g){
    ring(t,pitch,.025,.74*g,-1.9);
    ring(t+.001,pitch*2.09,.019,.45*g);
    ring(t+.002,pitch*4.7,.011,.29*g);
    jet(t,.035,3050,1360,1740,.29*g,.0013,.030);
  }
  if(key==='release'||key==='releaseShort'){
    const keys=key==='release'?WHISTLE_A:WHISTLE_B;
    const d=keys[keys.length-1][0];
    set(d+.48);click(.009,310,.5);
    jet(.034,.32,870,690,840,.27,.015,.28);
    jet(.025,d+.35,3400,1220,2850,.125,.055,d*.92);
    jet(.06,d+.14,1440,600,750,.072,.21,d*.6);
    jet(.061,d,t=>line(keys,t),0,42,.235,.08,d*.47);
    jet(.059,d,t=>line(keys,t)*1.023,0,106,.125,.1,d*.54);
    jet(.061,d,t=>line(keys,t)*1.984,0,144,.05,.16,d*.42);
    jet(.081,d,t=>line(keys,t)*.492,0,390,.035,d*.23,d*.62);
    jet(.094,d,335,285,137,.042,.32,d*.55);
  }else if(key==='horn'){
    // Estimated air horn, not an assertion of 383 whistle pitch.
    set(1.32);jet(.001,.92,1320,780,1220,.052,.037,.34);
    jet(.006,.14,3150,1610,2000,.037,.007,.12);
    let p=0,q=0;
    for(let i=0;i<a.length;i++){
      const t=i/sr;
      const flutter=1+.00175*Math.sin(64*t)+.0012*Math.sin(117*t);
      const attack=ramp(0,.048,t), decay=1-ramp(.605,.724,t);
      const f=(.928+.072*attack-.06*(1-decay))*flutter;
      p+=TAU/sr*327*f;q+=TAU/sr*422*f;
      a[i]+=attack*decay*(.29*Math.sin(p)+.39*Math.sin(2*p+.3)+.211*Math.sin(3*p+1.4)
        +.093*Math.sin(4*p)+.093*Math.sin(5*p+2)+.043*Math.sin(6*p-.7)
        +.15*Math.sin(q)+.077*Math.sin(2*q+.5)+.066*Math.sin(4*q));
    }
    jet(.665,.28,1700,875,612,.047,.03,.238);
    ring(.69,327,.098,.08,-.025);ring(.693,654,.084,.071,-.028);
  }else if(key==='apply'||key==='blend'){
    const apply=key==='apply';
    set(apply?1.06:1.5);click(.002,apply?280:189,.46);
    jet(.013,.55,2050,1280,1380,.22,.022,.44);
    jet(.009,apply ? .8:1.31,4890,2780,1800,.133,.058,apply ? .7:1.08);
    jet(.056,apply ? .72:1.1,580,380,244,.08,.153,.56);
    if(!apply)jet(.07,1.31,774,415,59,.038,.45,.56);
  }else if(key.startsWith('joint')){
    const p=key==='joint1'?1.04:key==='joint2' ? .941:1;
    set(.31);click(.002,p*20,.69);
    ring(.001,87*p,.042,.84,-1.75);ring(.002,224*p,.044,.52,-.19);
    ring(.005,544*p,.043,.233);ring(.002,1170*p,.03,.124);
    ring(.015,2943*p,.084,.075);jet(.002,.102,2620,541,2620,.115,.001,.093);
    ring(.019,133*p,.072,.22,-.7);jet(.021,.169,370,165,280,.087,.008,.144);
  }else if(key==='stop'){
    set(.67);click(.008,114,.44);click(.086,167,.26);
    ring(.009,81,.085,.64,-1.3);ring(.051,54,.082,.41);
    jet(.003,.36,208,80,190,.145,.031,.281);
    jet(.01,.24,1412,659,48,.025,.045,.16);
  }else if(key==='pantoUp'||key==='pantoDown'){
    const up=key==='pantoUp';set(up?3.95:3.42);click(.008,267,.79);
    jet(.015,up?1.1:1.51,2290,1590,1950,.152,.021,.75);
    jet(.06,up?3.82:3.25,616,up?866:420,231,.046,.38,1.06);
    jet(.07,up?3.65:2.97,248,up?562:330,35,.017,.94,1.22);
    click(.228,395,.29);click(up?2.14:1.83,515,.18);
  }else if(key==='contact'||key==='settle'){
    set(.9);const up=key==='contact';
    click(.001,up?550:196,.79);click(up ? .048:.095,up?670:308,.28);
    ring(.008,up?1105:434,.105,.241);ring(.009,up?2618:1068,.097,.173);
    if(up)ring(.028,617,.132,.095);
  }else if(key==='doorOpen'||key==='doorClose'||key==='pocket'||key==='wc'){
    const ext=key.startsWith('door'),closing=key==='doorClose';
    const d=ext?(closing?1.94:1.68):key==='pocket' ? .94:1.12;
    set(d+.038);click(.003,ext?291:435,.68);click(.064,183,.56);
    const spin=t=>ramp(0,.3,t)*(1-ramp(d-.42,d-.12,t));
    jet(.016,d-.05,ext?1820:1230,ext?1300:840,1625,.085,.1,.48);
    jet(.014,d-.054,t=>123+84*spin(t),0,28,.104,.245,.306);
    jet(.043,d-.081,t=>438+232*spin(t),0,23,.036,.287,.387);
    jet(.029,d-.077,t=>1541+398*spin(t),0,348,.05,.18,.28);
    if(ext)jet(.013,.45,2720,1790,1430,.118,.035,.39);
    for(let j=0;j<8;j++)click(.19+j*(d-.37)/8,332+random()*73,.032+.016*random());
  }else if(key==='latch'||key==='seal'||key==='catch'){
    set(.52);const heavy=key==='seal',light=key==='catch';
    click(.001,heavy?119:light?386:162,.88);click(.046,heavy?227:light?534:313,.46);
    ring(.004,heavy?68:light?242:132,.081,.382,-.54);
    jet(.008,.234,370,168,335,.158,.007,.19);
    if(heavy)jet(.027,.45,2440,1690,1415,.067,.06,.33);
  }else if(key==='swivel'){
    set(2.57);click(.005,361,.61);click(.051,184,.79);
    jet(.043,2.39,231,183,78,.111,.34,.46);
    jet(.058,2.35,691,436,970,.065,.38,.6);
    jet(.286,1.67,1036,749,43,.021,.67,.68);
    for(let j=0;j<10;j++)click(.248+.19*j,118+random()*31,.066+random()*.029);
  }else if(key==='recline'||key==='table'){
    const fold=key==='table';set(.71);click(.002,fold?382:239,.69);
    jet(.017,.62,fold?340:238,fold?612:174,45,.065,.16,.25);
    jet(.051,.57,1650,640,1500,.066,.125,.357);
  }else if(key==='compressor'){
    set(5.4);click(.003,119,.89);
    jet(.027,4.86,492,564,522,.072,.96,.5);
    jet(.128,4.92,188,233,87,.068,.91,.71);
    let p=0;
    for(let i=0;i<a.length;i++){
      const t=i/sr,env=ramp(.04,.52,t)*(1-ramp(4.34,4.95,t));
      p+=TAU*(26+14*env+.171*Math.sin(11.2*t))/sr;
      a[i]+=env*(.1*Math.sin(p)+.183*Math.sin(2*p)+.097*Math.sin(3*p+1)+.063*Math.sin(5*p+2)+.04*Math.sin(7*p));
    }
    click(4.71,218,.49);jet(4.751,.501,2091,1254,1475,.146,.014,.435);
  }else if(key==='reelOn'||key==='reelOff'){
    set(.265);
    click(.001,key==='reelOn'?554:314,.75);
    click(.034,key==='reelOn'?212:503,.37);
    ring(.002,251,.031,.27);
    jet(.004,.093,1660,940,1310,.113,.009,.078);
  }else throw new Error('Unknown event '+key);
  let last=0,y=0,peak=.0001;
  const c=Math.exp(-TAU*25/sr);
  for(let i=0;i<a.length;i++){
    const prev=a[i];y=prev-last+c*y;last=prev;
    const sample=y*Math.min(i/(.001*sr),1,(a.length-1-i)/(.012*sr));
    a[i]=sample;peak=Math.max(peak,Math.abs(sample));
  }
  for(let i=0;i<a.length;i++)a[i]/=peak;
  return a;
}
// Only large/high-frequency early-use samples are warmed. Others remain lazy.
// Preparation is optional, after explicit sound enable only, and uses solely
// the same-origin authored function above. No PCM or microphone uploads.
const WARM=['release','joint0','joint1','joint2','compressor','doorOpen','doorClose',
  'horn','pantoUp','pantoDown','releaseShort','apply','blend','swivel'];
export function createSamples(ctx){
  const sr=Math.min(24000,ctx.sampleRate),samples=new Map();
  let worker=null,epoch=0,ended=false,done=false,attempted=0,prepared=0,cold=0,abandoned=0;
  // Offline render must never race a worker: identical timeline, synchronous
  // known data. Unsupported/blocked Workers use the original synthesizer.
  const capable=typeof globalThis.Worker==='function'&&typeof ctx.startRendering!=='function'&&
    ['https:','http:'].includes(globalThis.location?.protocol??'');
  let state=capable?'waiting':'not-used';
  function make(key,pcm){
    const buf=ctx.createBuffer(1,pcm.length,sr);buf.getChannelData(0).set(pcm);
    samples.set(key,buf);return buf;
  }
  function close(next){
    epoch++;
    if(worker){worker.onmessage=null;worker.onerror=null;worker.terminate();worker=null;}
    state=next;
  }
  function warm(){
    if(ended||done||worker||!capable)return;
    const queue=WARM.filter(k=>!samples.has(k));
    if(!queue.length){done=true;state='ready';return;}
    let id=++epoch,job,idx=0,sent=null;
    try{
      attempted++;job=worker=new Worker(new URL('./foley-worker.js',import.meta.url),{type:'module',name:'383-machine-effects'});
      state='working';
      function next(){
        if(ended||id!==epoch)return;
        while(idx<queue.length&&samples.has(queue[idx]))idx++;
        if(idx===queue.length){done=true;close('ready');return;}
        sent=queue[idx++];job.postMessage({key:sent,sr});
      }
      job.onmessage=(e)=>{
        if(id!==epoch||ended)return;
        const {key,pcm}=e.data??{};
        if(key!==sent||!(pcm instanceof Float32Array)||!pcm.length||pcm.length>sr*6){
          done=true;close('fallback');return;
        }
        // If this key was immediately needed live, its synchronous fallback
        // already owns it. Never replace a buffer referenced by an active shot.
        if(!samples.has(key)){make(key,pcm);prepared++;}
        next();
      };
      job.onerror=e=>{e.preventDefault?.();if(id===epoch){done=true;close('fallback');}};
      next();
    }catch{done=true;close('fallback');}
  }
  return {
    get(key){
      if(samples.has(key))return samples.get(key);
      cold++;return make(key,renderSample(key,sr));
    },
    warm,
    cool(){if(worker){abandoned++;close('paused');}},
    stats(){return {state,attempted,prepared,cold,abandoned,keys:samples.size};},
    bytes(){let n=0;for(const b of samples.values())n+=b.length*4;return n;},
    clear(){ended=true;close('disposed');samples.clear();}
  };
}
