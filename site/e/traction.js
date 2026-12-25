/**
 * Spectral order model. Audible branches, not a PWM controller.
 * Coefficients and uncertainty: docs/E-AUDIO.md. Agent E.
 */
import {TAU,WHEEL_R,bound,ramp} from './track.js';
export const REDUCTION=78/14, POLE_PAIRS=2, JOINT_M=25, AXLE_HALF=1.125;
export const FE_PER_KMH=REDUCTION*POLE_PAIRS/(3.6*TAU*WHEEL_R);
export function orders(m,o={}){
  const v=bound(m.speed,0,130), brake=m.drive==='brake',power=m.drive==='power';
  const load=ramp(.95,.998,m.panto)*(power?ramp(.12,1.6,v):brake?ramp(3.5,8,v)*.86:0);
  const wheel=v/(3.6*TAU*WHEEL_R),motor=wheel*REDUCTION;
  const slip=power?2.96-.85*ramp(37,90,v):brake?-1.68:0;
  const fe=Math.max(1.5,motor*POLE_PAIRS+slip);
  const enter=ramp(12.5,13.1,fe);
  const drop1=ramp(brake?25.7:31.3,brake?26.7:31.94,fe);
  const drop2=ramp(brake?41.7:50.2,brake?42.9:51.65,fe);
  const drop3=ramp(brake?53.5:78,brake?55:79.6,fe);
  o.wheel=wheel;o.gear=wheel*78;o.motor=motor;o.fe=fe;o.speed=v;
  o.load=load;o.brake=brake;
  o.carrier=brake?344+17*ramp(3,12,fe):349+13*ramp(3,5.25,fe);
  o.asyn=load*(1-enter);o.order30=load*enter*(1-drop1);
  o.order18=load*drop1*(1-drop2);o.order10=load*drop2*(1-drop3);o.order6=load*drop3;
  o.audible=enter<.5?2*o.carrier:fe*(drop1<.5?30:drop2<.5?18:drop3<.5?10:6);
  return o;
}
export function emitter(out,eye,right,x,y,z,ref=5){
  const dx=x-eye[0],dy=y-eye[1],dz=z-eye[2], r2=dx*dx+dy*dy+dz*dz;
  out.pan=.93*(dx*right[0]+dy*right[1]+dz*right[2])/Math.sqrt(3.3+r2);
  out.distance=Math.sqrt(r2);
  out.gain=1/Math.sqrt(1+r2/(ref*ref));return out;
}

