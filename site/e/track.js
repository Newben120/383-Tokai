/** Agent E | stationary running rig, metres, radians, positive right turns. */
export const WHEEL_R=.405, GAUGE_MM=1067, LIMIT_RAD=Math.PI/36, G=9.80665, TAU=Math.PI*2;
export const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export const bound=(v,a,b,f=a)=>Number.isFinite(+v)?clamp(+v,a,b):f;
export const ease=t=>t*t*(3-2*t);
export const ramp=(a,b,x)=>ease(clamp((x-a)/(b-a),0,1));
export const approach=(v,target,speed,dt)=>v<target?Math.min(v+speed*dt,target):Math.max(v-speed*dt,target);

export function sampleTrack(s,k=0,bank=0,y=0,z=0,out={}){
  const a=s*k, sa=Math.sin(a), ca=Math.cos(a), h=Math.sin(a/2);
  const c=Math.cos(bank), d=Math.sin(bank), r=d*y+c*z;
  out.x=k?sa/k-sa*r:s;
  out.y=c*y-d*z;
  out.z=k?2*h*h/k+ca*r:r;
  out.yaw=-a;out.bank=bank;
  return out;
}
/** Match the chord between the bogie centres, preserving asymmetric overhang. */
export function poseCar(car,k,bank,pose){
  const [a,b]=car.bogies, mid=.5*(a+b), half=.5*(a-b);
  const alpha=Math.asin(clamp(k*half,-1,1)), sag=k*half*half/(1+Math.cos(alpha));
  const s=car.x+mid;
  sampleTrack(s,k,0,0,sag,pose);
  pose.x-=mid*Math.cos(k*s);pose.z-=mid*Math.sin(k*s);pose.bank=bank;
  for(let i=0;i<2;i++){
    const t=pose.bogies[i];
    t.x=car.bogies[i];t.y=t.z=0;t.yaw=i?alpha:-alpha;
    t.s=s+(k?-t.yaw/k:t.x-mid);
    const sn=Math.sin(t.yaw*.5);
    // X(-bank) Y(t.yaw) X(bank) gives the exact local tangent on banked track.
    t.qx=0;t.qy=sn*Math.cos(bank);t.qz=-sn*Math.sin(bank);t.qw=Math.cos(t.yaw*.5);
  }
  return pose;
}
export function tiltDemand(v,k,bank){
  const s=Math.sign(k), natural=Math.atan2(v*v*Math.abs(k),G);
  const deficit=Math.max(0,natural-s*bank);
  return s*Math.min(LIMIT_RAD,.86*deficit)*ramp(2,9,v);
}

