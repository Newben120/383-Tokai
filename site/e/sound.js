/**
 * 383 sound stage. Native Web Audio, no worklets, network or external samples.
 * Long-running voice bank, controlled transients and natural-distance pans.
 * Agent E | docs/E-AUDIO.md
 */
import {bound,clamp,ramp} from './track.js';
import {orders,AXLE_HALF,JOINT_M} from './traction.js';
import {createSamples,seeded} from './foley.js';
import {createField} from './field.js';
const guard=(ctx,f)=>bound(f,16,.44*ctx.sampleRate,70);
function join(n,...chain){for(const dest of chain){n.connect(dest);n=dest;}return n;}
function gain(ctx,a=0){const g=ctx.createGain();g.gain.value=a;return g;}
function filter(ctx,type,f,q){
  const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=guard(ctx,f);n.Q.value=q;return n;
}
function target(param,last,epsilon=.0001){
  return (v,t,tau=.026)=>{
    if(Math.abs(v-last)<=epsilon&&!(v===0&&last!==0))return;
    param.setTargetAtTime(v,t,tau);last=v;
  };
}
function bus(ctx,out){
  const node=gain(ctx),p=ctx.createStereoPanner?.();
  if(p)join(node,p,out);else node.connect(out);
  const level=target(node.gain,0),pan=p?target(p.pan,0,.001):null;
  return {node,update(loc,vol,t){
    level(loc.gain*vol,t,.042);if(pan)pan(loc.pan,t,.045);
  }};
}
function retune(ctx,src,out,first=64){
  const level=gain(ctx);
  src.frequency.value=first;join(src,level,out);
  const freq=target(src.frequency,first,.009),vol=target(level.gain,0,.000025);
  return (hz,a,t,tau=.026)=>{freq(guard(ctx,hz),t,tau);vol(a,t,tau);};
}
function wave(ctx,parts){
  const r=new Float32Array(parts.length+1),im=new Float32Array(parts.length+1);
  for(let i=0;i<parts.length;i++){
    const phi=.43*i*i;r[i+1]=Math.sin(phi)*parts[i];im[i+1]=Math.cos(phi)*parts[i];
  }
  return ctx.createPeriodicWave(r,im);
}
function blend(t,a,b){return t===0?a:t===1?b:a+(b-a)*t;}
export function createStage(ctx,cars,camera,seed=38304){
  const samples=createSamples(ctx),random=seeded(seed),field=createField(cars,camera);
  const out=gain(ctx),air=gain(ctx,1),salon=gain(ctx,1),sum=gain(ctx,1.32);
  const shield=filter(ctx,'lowpass',14900,-2.1),body=filter(ctx,'lowpass',4000,-1);
  const master=target(out.gain,0),wall=target(shield.frequency,shield.frequency.value,1);
  const partition=target(body.frequency,body.frequency.value,1);
  const cut=filter(ctx,'highpass',29,-2.7),limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-8;limiter.ratio.value=8;limiter.knee.value=6;
  limiter.attack.value=.003;limiter.release.value=.155;
  join(air,shield,sum);join(salon,body,sum);join(sum,cut,limiter,out,ctx.destination);
  const echoes=[];
  for(const [delay,pan,loss] of [[.012,-.59,.91],[.022,.69,.73],[.058,-.18,.44],[.111,.27,.28]]){
    const tap=ctx.createDelay(.15),damp=filter(ctx,'lowpass',3900,-2.2),echo=bus(ctx,cut);
    tap.delayTime.value=delay;join(sum,tap,damp,echo.node);
    echoes.push({bus:echo,loc:{gain:loss,pan}});
  }
  const motor=bus(ctx,air),controller=bus(ctx,air),roll=bus(ctx,air),vent=bus(ctx,salon),reel=bus(ctx,air);
  const live=new Set(),shots=new Set(),expiry=new Map(),channel=new Map();
  let count=0,highWater=0,thinned=0,disposed=false,muted=true,last=-1,previous=null;
  let refill=-1,lastRefill=-10,primed=false,releaseIndex=0,rolling=false;
  const bank=Object.create(null),o={},reelPoint={gain:0,pan:0};
  function tone(key,b,parts){
    const osc=ctx.createOscillator();
    if(parts)osc.setPeriodicWave(wave(ctx,parts));
    bank[key]=retune(ctx,osc,b.node);live.add(osc);osc.start();
  }
  const magnetic=[1,.36,.19,.086,.047,.023,.017];
  const resonance=[1,.57,.33,.25,.1,.07,.05,.025];
  tone('carrier',motor);tone('switch',motor,magnetic);tone('spurs',motor);
  tone('p30',motor,magnetic);tone('p18',motor,magnetic);
  tone('p10',motor,magnetic);tone('p6',motor,magnetic);
  tone('rotor',motor,resonance);tone('gear',motor,[1,.256,.133,.075]);
  tone('mesh',motor);tone('side',motor);tone('harmonic',motor);
  tone('rail',roll,[1,.5,.24,.16,.08]);tone('shoe',roll);tone('flange',roll);
  tone('fan',vent,[1,.465,.134,.055]);tone('vent',vent);
  tone('spool',reel,[1,.47,.51,.21]);tone('gearbox',reel,[1,.35,.12]);
  const rate=Math.min(24000,ctx.sampleRate);
  const noise=ctx.createBuffer(1,Math.round(rate*2.341),rate),data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=random();
  function band(key,b,q,speed){
    const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;src.playbackRate.value=speed;
    const f=filter(ctx,'bandpass',150,q);src.connect(f);
    bank[key]=retune(ctx,f,b.node,150);
    live.add(src);src.start(0,Math.abs(random())*1.74);
  }
  band('wind',roll,.46,1.037);band('road',roll,.73,.977);
  band('roar',roll,.83,1.013);band('iron',roll,1.72,.943);
  band('brake',roll,.63,1.067);band('hiss',vent,.81,.881);band('duct',vent,1.64,.932);
  band('gto',controller,5.46,.899);band('bearing',motor,2.55,.956);band('film',reel,1.22,.967);

  function spool(m,s,t){
    const b=m.blinds, loc=field.groups.reel;
    const on=s.rollSound!==false&&b?.moving&&loc.n>0;
    if(!on&&!rolling)return;
    if(on){
      reelPoint.gain=loc.gain;reelPoint.pan=loc.pan;
      if(!rolling)one('reelOn',loc,.108,t,{gap:.09,fixed:true});
    }else if(s.rollSound!==false)one('reelOff',reelPoint,.133,t,{gap:.1,fixed:true});
    // Only physically audible cassettes contribute, with *their* actual
    // frame velocities. Selected-car listening cannot acquire another
    // car's pitch when that other car reverses or pauses a blind.
    const v=on?loc.frac:0, rate=on?loc.velocity:0, wobble=on?loc.flutter:0;
    const power=on?Math.sqrt(v):0;
    reel.update(reelPoint,on?1:0,t);
    bank.spool(51+57*v+3.1*rate+.94*wobble,.036*power,t,.016);
    bank.gearbox(131+317*v+7.5*rate+2.1*wobble,.0164*power,t,.014);
    bank.film(609+610*v+32*wobble,.115*power,t,.02);
    rolling=on;
  }
  function continuous(m,s,t){
    orders(m,o);
    const {rolling:rail,traction,fan}=field.groups;
    const inside=field.enclosure.mix,atDoor=field.enclosure.atDoor;
    const portal=m.door*(.32+.35*m.saloon+(1-.32-.35*m.saloon)*atDoor);
    // Keep legacy inside/outside preset levels exactly at the endpoints.
    // A free camera crossing a wall instead crossfades them in body space.
    wall(guard(ctx,blend(inside,Math.max(4150,15800-rail.distance*103),2570+6080*portal)),t,.078);
    partition(guard(ctx,blend(inside,2610+3700*m.door,12400)),t,.078);
    motor.update(traction,blend(inside,1,.64+.24*portal),t);
    // Dominant modulation harmonics radiate at the bogies. The much quieter
    // narrowband case/transformer response has a different real position.
    // The spectral split is an exhibition estimate, not an A4 measurement.
    controller.update(field.groups.controller,blend(inside,.77,.38+.17*portal),t);
    roll.update(rail,blend(inside,1,.56+.33*portal),t);
    vent.update(fan,blend(inside,.66+.23*m.door,1.23),t);
    for(const e of echoes)e.bus.update(e.loc,blend(inside,.069,.148),t);
    const fe=o.fe,v=o.speed,n=v/130,running=ramp(0,7,v);
    const chug=1+.018*Math.sin(m.distance*1.074)+.012*Math.sin(2.384*m.distance);
    const hustle=1+.035*Math.sin(m.time*12.44)+.014*Math.sin(m.time*27.7);
    const level=(o.brake ? .91:1.02)*chug;
    const ripple=1+.0009*Math.sin(13.87*m.time)+.00043*Math.cos(26*m.time);
    const lo=1-ramp(26,59,fe),oc=o.carrier;
    // Low-speed stationary ridges and separately gated rising branches.
    // Crossfades avoid sweeping through intermediate pitches at a mode change.
    bank.carrier(2*oc*ripple,.044*o.asyn*level,t);
    bank.switch(4*oc*ripple,.044*o.asyn*level,t);
    bank.spurs((4*oc-2*fe)*ripple,.013*o.asyn,t);
    bank.p30(30*fe*ripple,.115*o.order30*level,t,.018);
    bank.p18(18*fe*ripple,.105*o.order18*level,t,.018);
    bank.p10(10*fe*ripple,.071*o.order10*level,t);
    bank.p6(6*fe*ripple,.024*o.order6*level,t);
    bank.rotor(Math.max(17,2*o.motor),(.011+.024*o.load)*ramp(13,41,v)*chug,t);
    bank.gear(o.gear,(.008+.014*o.load)*ramp(12,66,v)*hustle,t);
    bank.mesh(o.gear+o.motor,.0055*ramp(19,43,v)*chug,t);
    bank.side(6*fe,(.041+.008*lo)*o.load*ramp(6,13,fe)*hustle,t);
    bank.harmonic(12*fe,(.014+.036*lo)*o.load*ramp(5,14,fe),t);
    bank.gto(o.audible,(.053+.041*lo)*o.load*hustle,t);
    bank.bearing(100+o.gear*.9,(.114+.057*o.load)*running,t);
    const effort=running*(.25+.75*Math.sqrt(n));
    const bend=ramp(1/1500,1/310,Math.abs(m.k))*ramp(10,42,v);
    const brake=o.brake?running:0,shoe=brake*(1-ramp(7,35,v));
    const chatter=1+.045*Math.sin(m.distance*1.12)+.067*Math.sin(m.distance*2.83);
    bank.rail(12*o.wheel,.019*ramp(20,70,v)*chatter,t);
    bank.road(69+44*n,.75*effort*chatter,t);
    bank.roar(219+359*n,.34*effort*chatter,t);
    bank.iron(780+925*n,(.121+.071*bend)*effort,t);
    bank.wind(700+1270*n,.157*n*n,t);
    bank.brake(2100+594*running,.044*brake+.083*shoe,t);
    bank.shoe((1578+23*Math.sin(m.time*16.4))*ripple,.011*shoe*hustle,t);
    bank.flange((2305+4*v+12*Math.sin(m.time*13))*ripple,.0077*bend*(.61+.36*Math.sin(m.time*3.51)),t);
    const hvac=.943+.039*Math.cos(t*.93)+.018*Math.sin(t*2.6),aux=.65+.35*m.panto;
    bank.duct(144+.78*Math.sin(m.time*.83),.168*hvac*aux,t);
    bank.fan(95.45+.24*Math.sin(m.time*1.57),.0124*hvac*aux,t);
    bank.vent(350.3+.87*Math.cos(m.time*1.31),.0047*aux,t);
    bank.hiss(1340+90*Math.sin(m.time*.76),.031*hvac*aux,t);
    spool(m,s,t);
  }

  // Each short event uses one reusable buffer and an independent source.
  // Cull at voice creation, not by silently losing the motion event.
  const eventCounts=Object.create(null);
  function forget(e){
    if(!e)return;
    shots.delete(e);
    if(e.group&&channel.get(e.group)===e)channel.delete(e.group);
  }
  function finish(e){
    forget(e);e.src.onended=null;
    e.src.disconnect();e.g.disconnect();e.p?.disconnect();
  }
  function fade(e,t){
    if(!e||e.fading||e.end<=t)return;
    e.fading=true;
    const a=Math.max(e.t,t);
    e.g.gain.setTargetAtTime(0,a,.009);
    e.end=Math.min(e.end,a+.057);
    e.src.stop(e.end);
  }
  function retire(t){
    // Also works when scheduling an OfflineAudioContext ahead of playback.
    for(const e of shots)if(e.end<=t)forget(e);
  }
  function one(key,at,level,t,opts={}){
    if(disposed||muted||at.gain<.005)return false;
    const {gap=0,group=null,interior=false,rate=1,fixed=false}=opts;
    if(gap&&(expiry.get(key)||0)>t){thinned++;return false;}
    retire(t);
    const soft=key.startsWith('joint');
    if(shots.size>=(soft?11:25)){thinned++;return false;}
    if(group)fade(channel.get(group),t);
    const src=ctx.createBufferSource(),g=gain(ctx,level*at.gain),p=ctx.createStereoPanner?.();
    src.buffer=samples.get(key);src.playbackRate.value=rate;
    const out=interior?salon:air;
    if(p){p.pan.value=at.pan;join(src,g,p,out);}else join(src,g,out);
    const e={src,g,p,group,key,t,end:t+src.buffer.duration/rate,fading:false,level,
      at:fixed||soft?null:at,levelAt:target(g.gain,g.gain.value,.0008),panAt:p?target(p.pan,p.pan.value,.007):null};
    src.onended=()=>finish(e);src.start(t);
    shots.add(e);if(group)channel.set(group,e);
    if(gap)expiry.set(key,t+gap);
    highWater=Math.max(highWater,shots.size);count++;
    eventCounts[key]=(eventCounts[key]||0)+1;return true;
  }
  function joints(m,t){
    if(previous===null||m.speed<1)return;
    const ds=m.distance-previous;
    if(ds<=0||ds>JOINT_M)return;
    for(const unit of field.running){
      for(const b of unit.truck){
        if(b.gain<.162)continue;
        for(let d=-1;d<=1;d+=2){
          const s=previous+unit.car.x+b.x+d*AXLE_HALF;
          const gap=(Math.floor(s/JOINT_M)+1)*JOINT_M-s;
          if(gap>ds)continue;
          const key='joint'+Math.floor((random()+1)*1.5);
          const when=t+gap/ds*clamp(t-last,0,.085);
          one(key,b,(.056+.061*Math.sqrt(m.speed/130))*(1+.13*random()),when,{rate:1+.054*random()});
        }
      }
    }
  }
  function emit(name,to=1,phase=0,t=ctx.currentTime){
    if(disposed||muted)return false;
    const g=field.groups;
    switch(name){
      case 'horn':{
        // Reference the emitting cab throughout the note. A direction or
        // solo switch must not move a ringing horn ~120 m to the other end.
        const source=field.getHorn();
        return !!source&&source.n>0&&one('horn',source,.30,t,{gap:.42,group:'horn'});
      }
      case 'air:release':
        refill=t+4.37;
        return one(releaseIndex++%2?'releaseShort':'release',g.rolling,.275,t,{group:'valve',gap:.38});
      case 'air:apply':
        return one('apply',g.rolling,.188,t,{group:'valve',gap:.25});
      case 'air:blend':
        return one('blend',g.rolling,.152,t,{group:'valve',gap:.25});
      case 'wheel:stop':
        return one('stop',g.rolling,.189,t,{gap:.3});
      case 'door:start':
        return one(to?'doorOpen':'doorClose',g.door,.204,t,{group:'door'});
      case 'door:end':
        refill=t+1.58;
        return one(to?'latch':'seal',g.door,.247,t,{group:'door'});
      case 'saloon:start':
        return one('pocket',g.saloon,.157,t,{group:'saloon',interior:true});
      case 'wc:start':
        return one('wc',g.wc,.133,t,{group:'wc',interior:true});
      case 'saloon:end':case 'wc:end':{
        const k=name.split(':')[0];
        return one('catch',g[k],.142,t,{group:k,interior:true});
      }
      case 'panto:start':
        return one(to?'pantoUp':'pantoDown',g.panto,.205,t,{group:'panto'});
      case 'panto:end':
        return one(to?'contact':'settle',g.panto,.209,t,{group:'panto'});
      case 'rotate:start':case 'rotate:end':
        return one(name==='rotate:start'?'swivel':'latch',g.seat,.126,t,{group:'swivel',interior:true});
      case 'table:start':case 'recline:start':{
        const k=name.split(':')[0];
        if(k==='recline'&&Math.abs(to-phase)<.029)return false;
        return one(k,g.seat,.108,t,{group:k,interior:true,gap:.28});
      }
      case 'table:end':case 'recline:end':
        return one('catch',g.seat,.084,t,{group:name.split(':')[0],interior:true,gap:.25});
      default:return false;
    }
  }
  function setSilence(t=ctx.currentTime){
    if(disposed)return;
    samples.cool();
    if(muted)return;
    muted=true;master(0,t,.009);reel.update(reelPoint,0,t);rolling=false;previous=null;refill=-1;
    for(const e of shots)fade(e,t);
  }
  function sync(s,m=s.motion,t=ctx.currentTime,forcePose=false){
    if(disposed)return;
    const volume=bound(s.volume,0,1,.52);
    if(s.muted||!volume){setSilence(t);return;}
    if(!muted&&primed&&t-last<.0099){if(forcePose)field.sync(s,m);return;}
    muted=false;primed=true;samples.warm();
    field.sync(s,m);master(volume,t,.022);
    retire(t);
    for(const e of shots){
      if(s.rollSound===false&&e.key.startsWith('reel'))fade(e,t);
      if(e.at&&!e.fading&&t>=e.t){
        e.levelAt(e.level*e.at.gain,t,.055);
        if(e.panAt)e.panAt(e.at.pan,t,.055);
      }
    }
    continuous(m,s,t);
    service(t);
    joints(m,t);previous=m.distance;last=t;
  }
  // A settled exhibit intentionally stops drawing. A valve release may
  // still have a delayed compressor tail; this is serviced independently
  // by the audio clock without forcing the 3D renderer to stay awake.
  function service(t=ctx.currentTime){
    if(refill<0||t+.001<refill||muted||disposed)return;
    if(t-lastRefill>6.1&&one('compressor',field.groups.compressor,.183,t,{group:'cp'}))lastRefill=t;
    refill=-1;
  }
  function serviceAt(){return !muted&&!disposed?refill:-1;}
  function stats(){
    return {voices:live.size,shots:shots.size,triggered:count,events:{...eventCounts},highWater,skipped:thinned,
      listener:{...field.enclosure},sampleBytes:samples.bytes(),prewarm:samples.stats(),noiseBytes:disposed?0:data.byteLength,muted,disposed,orders:{...o},spooling:rolling};
  }
  function dispose(){
    if(disposed)return;
    disposed=true;muted=true;rolling=false;
    for(const e of shots){try{e.src.stop();}catch{}finish(e);}
    for(const src of live){src.stop();src.disconnect();}
    live.clear();channel.clear();shots.clear();expiry.clear();samples.clear();
    out.disconnect();sum.disconnect();air.disconnect();salon.disconnect();cut.disconnect();limiter.disconnect();
  }
  return {sync,emit,dispose,setSilence,stats,service,serviceAt};
}

