// Exhibition geometry, not measured room impulse responses. Agent E.
// The existing static 'interior' presets know their location. Free/listener
// movement needs a continuous, car-relative estimate that follows car tilt.
import {ramp} from './track.js';
import {INNER_Z} from '../a/layout.js';
export function enclosureAt(eye,body,car,layout,coupled,out){
  const m=body.matrixWorld.elements,xw=eye[0]-m[12],yw=eye[1]-m[13],zw=eye[2]-m[14];
  // Inverse of the rigid, orthonormal source frame (+X Nagano, +Z right).
  const x=xw*m[0]+yw*m[1]+zw*m[2],y=xw*m[4]+yw*m[5]+zw*m[6],z=xw*m[8]+yw*m[9]+zw*m[10];
  const sz=Math.abs(z),floor=car.floor,ceiling=floor+2.086-.261*ramp(.67,1.325,sz);
  const [lo,hi]=layout.ends,cab=layout.cab;
  // Cab windshield tapers in plan and elevation. Conservative verified cab
  // controls envelope; do not classify the portion ahead of the windshield
  // as an acoustic room simply because the exterior nose reaches that far.
  const min=car.no===6&&cab?cab.front:lo,max=car.no===1&&cab?cab.front:hi;
  let margin=Math.min(x-min,max-x,y-floor,ceiling-y,INNER_Z-sz);
  if(coupled){
    // The attached B gangway, not the full car width. Left/right connection
    // disappears in solo view. Use both half-openings with a small overlap
    // at the coupling plane; this is not an operational door-clearance model.
    const h=car.no===2?.46:.435,gapMargin=Math.min(h-sz,y-floor,3.04-y);
    if(car.no<6)margin=Math.max(margin,Math.min(gapMargin,x+car.length*.5+.16,lo+.26-x));
    if(car.no>1)margin=Math.max(margin,Math.min(gapMargin,x-hi+.26,car.length*.5+.16-x));
  }
  let near=1000;
  for(const d of layout.doors)near=Math.min(near,Math.max(0,Math.abs(x-d.x)-d.w*.5));
  out.mix=ramp(-.13,.13,margin);
  out.atDoor=(1-ramp(.28,1.75,near))*(1-ramp(.80,1.90,Math.abs(y-2.0)));
  out.car=car.no;out.localX=x;out.localY=y;out.localZ=z;
  return out;
}
