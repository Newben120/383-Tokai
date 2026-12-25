/** Leading-end skirts, Phase 2.1 rebuild.
 * Fitted to production cars: A2 side (Kuro383-2, 2024-01), A9 head-on
 * (2019-06), A5 three-quarter (Kuro383-5) and gangway set A101 (2025-06).
 * What those photographs show, and the previous loft did not have:
 *  - one light-grey painted pressing, NOT a black panel over a silver plough;
 *  - the plan narrows downwards; the toe turns out by a few cm at the centre
 *    only and dies out before the side;
 *  - service slots exist on the observer's right-hand side only.
 * Section offsets are read from photographs, not from drawings.
 */
import {mix,clamp,smooth,lin,spline,surfNormal,add,scale} from './form.js';
import {L} from './head-loft.js';
import {SOLE,partition} from './profile.js';
const BACK=1.55;
const SPEC={
 1:{knee:.66,rake:.250,toe:.085,taper:.150,sideTaper:.105,bottom:.108,lift:.080,crease:.276,
    rearX:spline([[0,8.40],[.5,8.93],[.8,9.27],[1,9.50]]),rearY:spline([[0,.836],[.5,.452],[.8,.262],[1,.196]]),
    slots:[[.535,.663,.03,.165],[.84,1.13,.03,.165]]},
 6:{knee:.70,rake:.105,toe:.048,taper:.120,sideTaper:.085,bottom:.196,lift:.050,crease:.372,
    rearX:spline([[0,8.56],[.5,8.92],[.8,9.16],[1,9.36]]),rearY:spline([[0,.836],[.5,.510],[.8,.330],[1,.250]]),
    slots:[[.735,.792,.03,.24],[.862,1.01,.03,.24]],port:.606}
};
export function apronChart(f,no){
 const p=SPEC[no],dir=no===1?1:-1;
 return (u,v)=>{
  const a=Math.min(L,Math.abs(u)),top=f(a,SOLE);
  const w=clamp((a-BACK)/(L-BACK)),front=1-smooth(1.20,1.60,a),nose=1-smooth(.98,1.46,a);
  const upper=Math.min(1,v/p.knee),lower=clamp((v-p.knee)/(1-p.knee));
  const lead=Math.abs(top[0]);
  // The upper pressing is very slightly hollow; the lower blade is flat.
  const rake=-p.rake*(upper+.035*Math.sin(Math.PI*upper))*front+p.toe*lower*nose;
  const join=1-smooth(1.20,1.60,BACK);
  const x=w>0?mix(Math.abs(f(BACK,SOLE)[0])-p.rake*(upper+.035*Math.sin(Math.PI*upper))*join,p.rearX(v),w):lead+rake;
  const side=mix(p.taper,p.sideTaper,smooth(1.3,L,a))*(v<p.knee?upper:1+.10*lower*(1-nose));
  const z=Math.abs(top[2])*(1-side);
  const foot=p.bottom+p.lift*smooth(.55,BACK,a),crease=p.crease+p.lift*.75*smooth(.55,BACK,a);
  const y0=top[1]-.004,y=v<p.knee?mix(y0,crease,upper):mix(crease,foot,lower);
  return [dir*x,mix(y,p.rearY(v),w*w*(3-2*w)),-dir*Math.sign(u)*z];
 };
}
export function apron(ctx,f,pan){
 const {form,m,detail}=ctx,no=pan?1:6,p=SPEC[no],dir=pan?1:-1,chart=apronChart(f,no);
 const normal=(u,v)=>scale(surfNormal(chart,u===0?.0002:u,clamp(v,.0002,.9998)),-1);
 const skin=(u,v,d=0)=>{const q=chart(u,v);return d?add(q,scale(normal(u,v),d)):q};
 const liner=(u,v)=>{const q=chart(u,v);return [q[0]-dir*.052*(1-smooth(1.2,BACK,Math.abs(u))),q[1],q[2]*.962]};
 const half=[...lin(0,1.2,16),...lin(1.2,BACK,16),...lin(BACK,L,14),...p.slots.flatMap(s=>s.slice(0,2)),...(p.port?[p.port]:[])];
 const us=partition(-L,L,[...half,...half.map(t=>-t)]);
 const vs=partition(0,1,[...lin(0,p.knee,12),...lin(p.knee,1,6),p.knee-.012,p.knee+.012,...p.slots.flatMap(s=>s.slice(2))]);
 for(let j=1;j<vs.length;j++)for(let i=1;i<us.length;i++){
  const u=(us[i]+us[i-1])*.5,v=(vs[j]+vs[j-1])*.5,U=[us[i-1],us[i]],V=[vs[j-1],vs[j]];
  if(p.port&&Math.abs(u)<p.port&&v<p.knee)continue;
  if(p.slots.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d)){
   form.grid(m.gasket,U,V,(x,t)=>liner(x,t),-1);continue;
  }
  form.grid(v>p.knee?m.apronEdge:m.apron,U,V,(x,t)=>skin(x,t),-1,null,(x,t)=>scale(normal(x,t),-1));
  form.grid(m.dark,U,V,liner,1);
 }
 // Returned lower lip, so the pressing has a visible thickness.
 form.grid(m.apron,us,[0,1],(u,k)=>k?skin(u,1):liner(u,1));
 for(const [a,b,c,d] of p.slots){
  for(const e of [a,b])form.grid(m.apron,[c,d],[0,1],(v,k)=>k?skin(e,v):liner(e,v),e===a?1:-1);
  for(const e of [c,d])form.grid(m.apron,lin(a,b,4),[0,1],(u,k)=>k?skin(u,e):liner(u,e),e===c?-1:1);
 }
 if(p.port){
  const mid=us.filter(t=>Math.abs(t)<=p.port+1e-6);
  form.grid(m.apron,mid,[0,1],(u,k)=>k?skin(u,p.knee):liner(u,p.knee),-1);
  for(const s of [-1,1])form.grid(m.apron,vs.filter(t=>t<=p.knee+1e-6),[0,1],(v,k)=>k?skin(p.port*s,v):liner(p.port*s,v),s);
  for(const s of [-1,1])detail.pipe(m.gasket,lin(p.knee,1,6).map(v=>skin(.50*s,v,.0005)),.0028,5);
 }else{
  // Vertical butt joint of the two half skirts (A5 and A9).
  detail.pipe(m.gasket,lin(.01,.995,24).map(v=>skin(0,v,.0006)),.0030,5);
 }
 // Shadow gap below the white shell, and chassis lining behind the fairing.
 detail.pipe(m.gasket,us.filter(u=>!(p.port&&Math.abs(u)<p.port)||false).filter(u=>u<=(p.port?-p.port:L)).map(u=>skin(u,.004,.001)),.0048,5);
 if(p.port)detail.pipe(m.gasket,us.filter(u=>u>=p.port).map(u=>skin(u,.004,.001)),.0048,5);
 const limit=pan?10.20:10.122,base=pan?9.294:9.773;
 for(const s of [-1,1]){
  form.box(m.iron,dir*(limit+base)*.5,.99,(pan?.721:.946)*s,limit-base,.164,pan?.622:.269);
 }
}
