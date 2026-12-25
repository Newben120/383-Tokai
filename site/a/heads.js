/** A · cabin end details on two genuinely different 3-D envelopes.
 * The front apron is a loft with a separate underside, not a vehicle-scaled box.
 */
import {lin} from './form.js';
import {frontLoft,PORTAL} from './head-loft.js';
import {apron} from './apron.js';
import {noseOptics} from './nose-optics.js';
import {fittings} from './nose-layout.js';

function joint(ctx,f,pan){
 const {form,m,detail}=ctx;
 if(pan){
  for(const s of [-1,1]){
    const path=lin(.842,1.43,18).map(q=>f(.545*s,q,.0017));
    detail.pipe(m.gasket,path,.0025,5);
    for(const [u,q] of [[.468,1.352]]) {
     detail.pipe(m.dark,[f(s*u,q,.001),f(s*u,q,.005)],.013,9);
     detail.pipe(m.brushed,[f(s*u,q,.005),f(s*u,q,.007)],.009,7);
    }
  }
  // The lamps and the roll sign sit behind one framed, glazed fascia panel.
  const edge=[],U=1.0,Q=[1.783,1.941],n=26;
  for(let i=0;i<=n;i++)edge.push(f(-U+2*U*i/n,Q[0],.0012));
  for(let i=1;i<=10;i++)edge.push(f(U,Q[0]+(Q[1]-Q[0])*i/10,.0012));
  for(let i=1;i<=n;i++)edge.push(f(U-2*U*i/n,Q[1],.0012));
  for(let i=1;i<=10;i++)edge.push(f(-U,Q[1]+(Q[0]-Q[1])*i/10,.0012));
  detail.pipe(m.fasciaJoint,edge,.0030,5,false);
  detail.pipe(m.gasket,lin(-.545,.545,16).map(u=>f(u,1.43,.0017)),.0025,5);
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

