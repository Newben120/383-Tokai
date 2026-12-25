/** A · cabin end details on two genuinely different 3-D envelopes.
 * The front apron is a loft with a separate underside, not a vehicle-scaled box.
 */
import {lin,mix} from './form.js';
import {frontLoft,PORTAL,STEP,FOOT6} from './head-loft.js';
import {SOLE} from './profile.js';
import {apron} from './apron.js';
import {noseOptics} from './nose-optics.js';
import {fittings} from './nose-layout.js';

// Paint station of height y in column u of the panoramic face.
function qAt(f,u,y){let lo=.842,hi=2.974;for(let i=0;i<34;i++){const q=(lo+hi)/2;if(f.raw(u,q)[1]<y)lo=q;else hi=q;}return (lo+hi)/2;}
function joint(ctx,f,pan){
 const {form,m,detail}=ctx;
 if(pan){
  const at=(x,y,d=0)=>f(...f.place(x,y),d);
  // Coupler hatch: near-vertical sides that run out through the lower lip.
  // Its upper corners are rounded; the two locks are dark rings with a bright pin (A5).
  const turn=s=>lin(0,1,5).map(t=>{const a=(s<0?t:1-t)*Math.PI/2;return at(s*(HW-.016+.016*Math.cos(a)),HT-.016+.016*Math.sin(a),.0009);});
  const foot=f(f.place(.572,.72)[0],.842)[1]+.002,HW=.560,HT=1.119;
  const line=[...lin(foot,HT-.016,22).map(y=>at(-mix(.573,HW,(y-foot)/(HT-foot)),y,.0009)),...turn(-1),...lin(.016-HW,HW-.016,26).slice(1,-1).map(x=>at(x,HT,.0009)),...turn(1),...lin(HT-.016,foot,22).map(y=>at(mix(.573,HW,(y-foot)/(HT-foot)),y,.0009))];
  detail.pipe(m.hatchJoint,line,.0034,6);
  for(const s of [-1,1]){
   detail.pipe(m.dark,[at(s*.498,1.046,.0004),at(s*.498,1.046,.0020)],.0125,14);
   detail.pipe(m.white,[at(s*.498,1.046,.0018),at(s*.498,1.046,.0030)],.0048,10);
  }
  // Lamps and roll sign sit behind one glazed fascia panel between the pillars.
  const U=1.0,edge=[],n=30,low=u=>1.325+.039*Math.abs(u)**3,Q=[0,1.737],rim=(u,y)=>f(u,qAt(f,u,y),.0009);
  for(let i=0;i<=n;i++){const u=-U+2*U*i/n;edge.push(rim(u,low(u)));};
  for(let i=1;i<=10;i++)edge.push(rim(U,mix(low(U),Q[1],i/10)));
  for(let i=1;i<=n;i++)edge.push(rim(U-2*U*i/n,Q[1]));
  for(let i=1;i<=10;i++)edge.push(rim(-U,mix(Q[1],low(U),i/10)));
  detail.pipe(m.fasciaJoint,edge,.0040,6,false);
  // Washer nozzle in the middle of the cowl, seated on a small flange (A5, A9).
  detail.pipe(m.gasket,[at(0,1.792,-.001),at(0,1.792,.0055)],.0165,16,true);
  detail.pipe(m.dark,[at(0,1.792,.005),at(0,1.799,.017),at(0,1.806,.024)],.0098,12,true);
  detail.pipe(m.iron,[at(0,1.806,.0235),at(0,1.821,.030)],.0055,10,true);
 }else{
  const at=(x,y,d=0)=>f(...f.place(x,y),d),{w,top,r,bottom}=PORTAL,T=-.040;
  // Returned edges of the coupler opening: doors, step, and the outer cheeks.
  form.grid(m.white,lin(-w,w,18),[T,0],(x,d)=>at(x,bottom,d),1);
  for(const s of [-1,1]){
   const y0=.858,o=STEP[2];
   form.grid(m.white,lin(y0,bottom,5),[T,0],(y,d)=>at(s*w,y,d),-s);
   form.grid(m.white,lin(w,o,3),[T,0],(x,d)=>at(s*x,y0,d),s);
   form.grid(m.white,[...FOOT6.filter(q=>q<STEP[0]-1e-4),STEP[0]],[T,0],(q,d)=>f(s*o,q,d),-s);
   // Shut line of the two leaves; it runs on up through the white brow.
   const reveal=lin(bottom,top-r,44).map(y=>at(s*w,y,.0002));
   for(let i=1;i<=8;i++){const t=i*Math.PI/16;reveal.push(at(s*(w-r+r*Math.cos(t)),top-r+r*Math.sin(t),.0002));}
   for(let i=1;i<=8;i++)reveal.push(at(s*(w-r)*(1-i/8),top,.0002));
   form.pipe(m.gasket,reveal,.0029,6);
   // Bottom latches beside the meeting line (A101).
   detail.slab(m.iron,(x,y,d)=>at(x,y,d),s*.066+.010,bottom+.007,.074,.020,.003,-.012,.004,.002,2,1);
   for(const y of [1.30,3.02])detail.pipe(m.gasket,[at(s*(w-.004),y-.020,.0008),at(s*(w-.004),y+.020,.0008)],.0036,6);
  }
  form.pipe(m.gasket,lin(bottom,top,60).map(y=>at(0,y,.0002)),.0030,6);
 }
}
export function faces(ctx){
 const f=frontLoft(ctx),{car,form,m,detail,marks}=ctx,pan=car.no===1;
 noseOptics(ctx,f,fittings(car.no));
 joint(ctx,f,pan);apron(ctx,f,pan);marks.code(form,f,car.no);
 return f;
}

