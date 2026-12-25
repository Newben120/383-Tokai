/** A · cabin end details on two genuinely different 3-D envelopes.
 * The front apron is a loft with a separate underside, not a vehicle-scaled box.
 */
import {lin,mix} from './form.js';
import {frontLoft,PORTAL} from './head-loft.js';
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
  const foot=f(f.place(.555,.72)[0],.842)[1]+.002,HW=.546,HT=1.127;
  const line=[...lin(foot,HT,22).map(y=>at(-mix(.556,HW,(y-foot)/(HT-foot)),y,.0009)),...lin(-HW,HW,26).slice(1,-1).map(x=>at(x,HT,.0009)),...lin(HT,foot,22).map(y=>at(mix(.556,HW,(y-foot)/(HT-foot)),y,.0009))];
  detail.pipe(m.hatchJoint,line,.0034,6);
  for(const s of [-1,1]){
   detail.pipe(m.dark,[at(s*.488,1.066,.0004),at(s*.488,1.066,.0020)],.0125,14);
   detail.pipe(m.gasket,[at(s*.488,1.066,.0018),at(s*.488,1.066,.0030)],.0070,6);
  }
  // Lamps and roll sign sit behind one glazed fascia panel between the pillars.
  const U=1.0,edge=[],Q=[1.352,1.731],n=30,rim=(u,y)=>{return f(u,qAt(f,u,y),.0009)};
  for(let i=0;i<=n;i++)edge.push(rim(-U+2*U*i/n,Q[0]));
  for(let i=1;i<=10;i++)edge.push(rim(U,mix(Q[0],Q[1],i/10)));
  for(let i=1;i<=n;i++)edge.push(rim(U-2*U*i/n,Q[1]));
  for(let i=1;i<=10;i++)edge.push(rim(-U,mix(Q[1],Q[0],i/10)));
  detail.pipe(m.fasciaJoint,edge,.0026,5,false);
 }else{
  for(const s of [-1,1]){
   // Centre cut at the base of the cab doors: retain the exposed sill above B's coupler.
   form.grid(m.gasket,[.46,.61],[-.082,.002],(x,d)=>f(x*s,1.083,d),s);
   form.grid(m.brushed,[1.083,1.193],[-.079,.002],(q,d)=>f(.46*s,q,d),-s);
   const {w,top,r}=PORTAL;
   const reveal=lin(1.198,top-r,28).map(q=>f(s*w,q,.0013));
   for(let i=1;i<=8;i++){let a=i*Math.PI/16;reveal.push(f(s*(w-r+r*Math.cos(a)),top-r+r*Math.sin(a),.0013));}
   for(let i=1;i<=8;i++)reveal.push(f(s*(w-r)*(1-i/8),top,.0013));
   form.pipe(m.gasket,reveal,.003,7);
   // The moving leaves meet around the central ridge beneath the windshield.

   for(let q of [1.271,1.968,2.886]){
     detail.pipe(m.gasket,[f(s*.408,q-.023,.001),f(s*.408,q+.023,.001)],.006,7);
   }
   detail.pipe(m.rubber,[f(s*.06,1.204,.001),f(s*.027,1.219,.01),f(s*.004,1.215,.003)],.008,7);
   detail.pipe(m.dark,[f(s*.066,1.954,.001),f(s*.067,2.903,.002)],.006,5);
  }
  form.grid(m.gasket,lin(-.46,.46,8),[-.078,.001],(u,d)=>f(u,1.193,d));

 }
}
export function faces(ctx){
 const f=frontLoft(ctx),{car,form,m,detail,marks}=ctx,pan=car.no===1;
 noseOptics(ctx,f,fittings(car.no));
 joint(ctx,f,pan);apron(ctx,f,pan);marks.code(form,f,car.no);
 return f;
}

