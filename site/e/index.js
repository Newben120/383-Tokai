/**
 * 383 Phase 1 | vehicle experiment entry point | Agent E.
 * Motion is independent of sound availability. No sound context until
 * explicit unlock() from the browser UI. No remote media or polling.
 */
import {createMotion, defaults} from './motion.js';
import {createStage} from './sound.js';
export {defaults};
export function build({cars,camera,state:initial}){
  let state=initial,ctx=null,audio=null,opening=null,suspendTimer=0,disposed=false;
  let audioError='',hidden=!!globalThis.document?.hidden,asleep=false;
  let serviceTimer=0,serviceDue=-1,suspending=null;
  let pendingDemoRelease=false;
  function clearService(){
    if(serviceTimer)clearTimeout(serviceTimer);
    serviceTimer=0;serviceDue=-1;
  }
  function armService(){
    const end=audio?.serviceAt()??-1;
    if(end<0||!audible()||!ctx||ctx.state!=='running'){clearService();return;}
    if(serviceTimer&&serviceDue===end)return;
    clearService();serviceDue=end;
    // Audio hardware time may stop advancing in a background tab. Avoid
    // spin/retries there; visibility will resync the field on return.
    serviceTimer=setTimeout(()=>{
      serviceDue=-1;serviceTimer=0;
      if(!audible()||ctx?.state!=='running')return;
      audio.service(ctx.currentTime);armService();
    },Math.max(50,1000*(end-ctx.currentTime)+4));
  }
  const audible=()=>!disposed&&!hidden&&!state.muted&&(state.volume??defaults.volume)>0;
  function trigger(name,to,phase){
    if(audible()&&!hidden&&audio){
      if(pendingDemoRelease&&name==='air:release')return;
      audio.emit(name,to,phase);armService();
    }
  }
  const rig=createMotion(cars,state,trigger);
  const diagnostics=()=>({available:!!(globalThis.AudioContext||globalThis.webkitAudioContext),
    context:ctx?.state??'none',rate:ctx?.sampleRate??0,error:audioError,
    audio:audio?.stats()??null,disposed,pendingSound:serviceDue>=0,dropped:rig.motion.dropped});
  const noteError=e=>{audioError=String(e?.message||e||'audio unavailable');return false;};
  function wake(){
    clearTimeout(suspendTimer);suspendTimer=0;asleep=false;
    if(!ctx||disposed||hidden)return Promise.resolve(false);
    // On some engines suspend() commits asynchronously. Wait for that
    // transition before deciding a resumed context is still running.
    if(suspending)return suspending.then(()=>!asleep&&!disposed&&!hidden?wake():false);
    if(ctx.state==='running')return Promise.resolve(true);
    try{return Promise.resolve(ctx.resume()).then(()=>ctx?.state==='running',noteError);}
    catch(e){return Promise.resolve(noteError(e));}
  }
  function rest(){
    clearService();pendingDemoRelease=false;
    if(!audio||asleep||disposed)return;
    audio.setSilence();asleep=true;
    clearTimeout(suspendTimer);
    suspendTimer=setTimeout(()=>{
      suspendTimer=0;
      if(ctx&&asleep&&!disposed&&ctx.state==='running'){
        try{suspending=Promise.resolve(ctx.suspend()).catch(noteError).finally(()=>{suspending=null;});}catch(e){noteError(e);}
      }
    },155);
  }
  function visibility(){
    hidden=!!globalThis.document?.hidden;
    if(hidden)rest();
    else if(audible()&&ctx)wake().then(ok=>{if(ok&&audible()&&audio){audio.sync(state,rig.motion);armService();}});
  }
  globalThis.document?.addEventListener('visibilitychange',visibility);
  function unlock(){
    if(disposed||hidden)return Promise.resolve(false);
    if(opening)return opening;
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!AC){noteError('Web Audio 非対応');return Promise.resolve(false);}
    try{
      if(ctx?.state==='closed'){audio?.dispose();audio=ctx=null;}
      if(!ctx)ctx=new AC({latencyHint:'interactive'});
      const running=wake();
      if(!audio)audio=createStage(ctx,cars,camera);
      // Do not force a false muted flag just because opening succeeded.
      // The UI can cancel the action or become hidden while resume is pending.
      // The first confirmed lab.update() / horn() will set the audible level.
      let timer;
      const expiry=new Promise(resolve=>{timer=setTimeout(()=>resolve(false),2400);});
      opening=Promise.race([running,expiry]).then(ok=>{
        if(!ok||disposed||hidden){rest();return false;}
        audioError='';return true;
      },noteError).finally(()=>{clearTimeout(timer);opening=null;});
      return opening;
    }catch(e){
      audio?.dispose();audio=null;
      if(ctx)try{Promise.resolve(ctx.close()).catch(()=>{});}catch{}
      ctx=null;
      return Promise.resolve(noteError(e));
    }
  }
  function update(next,dt){
    if(disposed)return rig.motion;
    state=next;
    const m=rig.update(state,dt);
    if(audio&&!opening){
      if(!audible())rest();
      else {
        if(asleep)wake();
        audio.sync(state,m);
        // First activation can resolve after the demo button. Primary air
        // release belongs to this specific gesture, never to earlier silent
        // movements. Discard a stale cue rather than sounding it late.
        if(pendingDemoRelease){
          pendingDemoRelease=false;
          if(m.demo&&m.demoSeconds<1&&ctx?.state==='running')audio.emit('air:release');
        }
        armService();
      }
    }
    return m;
  }
  function startDemo(){
    if(disposed||rig.motion.demo)return;
    // Derived from the actual opening request, not from a mutable UI flag.
    // Calling startDemo() by itself while muted never queues an audible cue.
    pendingDemoRelease=!!opening&&!hidden;
    if(!pendingDemoRelease&&audible()&&audio&&ctx?.state==='running')audio.sync(state,rig.motion);
    rig.startDemo();
  }
  function stopDemo(){pendingDemoRelease=false;rig.stopDemo();}
  function horn(){
    if(!audible()||!audio||hidden||opening||ctx?.state!=='running')return false;
    audio.sync(state,rig.motion,undefined,true);  // voice origin must reflect a just-selected cab, even before the next render
    return audio.emit('horn');
  }
  function dispose(){
    if(disposed)return;
    disposed=true;pendingDemoRelease=false;clearService();
    globalThis.document?.removeEventListener('visibilitychange',visibility);
    clearTimeout(suspendTimer);
    if(audio)audio.dispose();
    if(ctx&&ctx.state!=='closed')try{Promise.resolve(ctx.close()).catch(noteError);}catch(e){noteError(e);}
    audio=null;ctx=null;
  }
  return {update,unlock,horn,startDemo,stopDemo,
    setBlind:rig.setBlind,stopBlind:rig.stopBlind,resetBlinds:rig.resetBlinds,
    diagnostics,dispose};
}

