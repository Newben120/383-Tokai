/**
 * Finite rolls, no wrap. 1-based centres, signed frame velocity [frames/s].
 * This is an inspection model, not the hardware's real contact sequence.
 * Motion constants are provisional. See docs/E-BLINDS.md.
 * Author: train383_phase1_e
 */
import {approach,clamp,ease} from './track.js';
export const REELS=Object.freeze({
  front:Object.freeze({size:19,initial:5,rate:1.02,rise:.24,fall:.245}),
  side:Object.freeze({size:30,initial:8,rate:1.31,rise:.207,fall:.233})
});
function reel(kind,no,lit) {
  const spec=REELS[kind],current=spec.initial;
  return {kind,no,position:current,current,target:current,moving:false,speed:0,light:+lit,
    fullSpeed:spec.rate,phase:'still',paused:false,stopping:false,lightState:+lit,
    // Used only for the mechanical sound; count detents crossed separately.
    passed:0,distance:0};
}
function advance(b,lit,dt,emit){
  b.lightState=approach(b.lightState,+lit,lit?5.3:7.1,dt);
  b.light=ease(b.lightState);
  if(!b.moving)return;
  const spec=REELS[b.kind], dx=b.target-b.position;
  const vel=b.speed;
  const accel=spec.rate/spec.rise, brake=spec.rate/spec.fall;
  const sign=Math.sign(dx), before=b.position;
  // Solve D = (v+u) dt / 2 + u² / (2a) for the next safe velocity u.
  // This starts braking BEFORE the final frame rather than zeroing a fast
  // roll on the first sample beyond the frame centre. A late new order may
  // require braking past that intermediate centre, then coming back.
  const tail=brake*dt, speed=Math.abs(vel), dist=Math.abs(dx);
  const tooLate=vel*dx>=0&&speed*speed>2*brake*dist+1e-9;
  const brakingFirst=b.stopping||vel*dx<0||tooLate;
  const limit=.5*(Math.sqrt(Math.max(0,tail*tail+8*brake*dist-4*tail*speed))-tail);
  const want=brakingFirst?0:sign*clamp(limit,0,spec.rate);
  const braking=brakingFirst||Math.abs(want)<speed;
  b.speed=approach(vel,want,braking?brake:accel,dt);
  // Constant-deceleration stop can occur partway through one fixed step.
  const elapsed=b.speed===0&&speed>0?Math.min(dt,speed/brake):dt;
  b.position=clamp(before+.5*(vel+b.speed)*elapsed,1,spec.size);
  const landed=Math.abs(b.position-b.target)<1e-7&&Math.abs(b.speed)<1e-5;
  // Stop pressed: coast until zero, preserving a partial frame unless
  // the roll first reaches its target. Re-selecting the same target resumes.
  if(landed||(b.stopping&&Math.abs(b.speed)<1e-8)){
    if(landed)b.position=b.target;
    b.speed=0;b.moving=false;b.paused=!landed;b.stopping=false;
    b.phase=b.paused?'paused':'still';
    emit('blind:end',b.no,b.position);
  }else b.phase=b.stopping?'stopping':braking?'braking':Math.abs(b.speed)<spec.rate?'starting':'running';
  b.distance+=Math.abs(b.position-before);
  const next=clamp(Math.floor(b.position+.5),1,spec.size);
  if(next!==b.current){b.passed+=Math.abs(next-b.current);b.current=next;}
}
export function createBlinds(state,emit=()=>{}){
  const lit=state.rollLight!==false;
  const front=reel('front',0,lit),side=Array.from({length:6},(_,i)=>reel('side',i+1,lit));
  const bank=[front,...side],blinds={front,side,moving:false,lighting:false};
  function apply(kind,no,fn){
    if(kind==='front')fn(front);
    else if(kind==='side'&&no===0)for(const b of side)fn(b);
    else if(kind==='side'&&Number.isInteger(no)&&no>=1&&no<=6)fn(side[no-1]);
    else return false;
    blinds.moving=bank.some(b=>b.moving);
    return true;
  }
  function setBlind(kind,frame,no=0){
    if((kind!=='front'&&kind!=='side')||!Number.isInteger(frame)||frame<1||frame>REELS[kind].size)return false;
    return apply(kind,no,b=>{
      b.target=frame;b.paused=b.stopping=false;
      if(!b.moving&&b.position!==frame){
        b.moving=true;b.phase='starting';
        emit('blind:start',b.no,b.position);
      }else if(!b.moving)b.phase='still';
    });
  }
  function stopBlind(kind,no=0){
    return apply(kind,no,b=>{if(b.moving){b.stopping=true;b.phase='stopping';}});
  }
  function resetBlinds(){
    // Reset is a command, not a teleport: non-home reels spool back in order.
    setBlind('front',REELS.front.initial);setBlind('side',REELS.side.initial);
  }
  function step(s,dt){
    blinds.moving=blinds.lighting=false;
    const lit=s.rollLight!==false;
    for(const b of bank){
      advance(b,lit,dt,emit);
      if(b.moving)blinds.moving=true;
      if(b.light!==+lit)blinds.lighting=true;
    }
  }
  return {blinds,setBlind,stopBlind,resetBlinds,step};
}

