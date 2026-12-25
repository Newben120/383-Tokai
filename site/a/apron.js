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
/** Kuro 383: a separate loft with its own plan at three levels.
 * a = 0..1 runs from the centre joint round the corner, 1..2 along the side.
 * Heights and corners are read from Kuro383-2 broadside and A2 head-on. */
const WRAP=9.55,TAIL=8.43,KNEE=.62;
const level=(tip,wide,m,n)=>({b:wide,
 x:s=>WRAP+(tip-WRAP)*Math.pow(clamp(1-Math.pow(clamp(s/wide),m)),1/n),
 s:x=>wide*Math.pow(clamp(1-Math.pow(clamp((x-WRAP)/(tip-WRAP)),n)),1/m)
});
const wide=spline([[.14,.99],[.24,1.035],[.34,1.062],[.50,1.110],[.67,1.158],[SOLE,1.232]]);
const kneeY=spline([[8.4,.42],[9.6,.392],[10.08,.364],[10.28,.340],[10.41,.325,0]]);
const footY=spline([[TAIL,.838],[8.541,.783],[8.724,.671],[8.906,.560],[9.137,.430],[9.271,.360],[9.356,.312],[9.453,.274],[9.574,.253,-.05],[9.815,.245],[10.0,.238],[10.177,.222],[10.30,.196],[10.39,.168],[10.474,.147]]);
const lip=spline([[9.16,.842],[9.35,.828],[9.60,.806],[10.07,.759],[10.32,.731],[10.49,.709],[10.62,.690]]),topY=x=>x>9.16?lip(x):SOLE;
const T=level(10.612,1.158,2.5,2.45),K=level(10.402,1.052,2.35,2.55),F=level(10.476,1.020,2.1,2.3);
function row(l,a){const s0=.80;if(a<=.6)return [l.x(s0*a/.6),s0*a/.6/l.b];const x=mix(l.x(s0),WRAP,Math.min(1,(a-.6)/.4));return [x,l.s(x)/l.b];}
export function kuroApron(u,v){
 const a=Math.abs(u),sign=Math.sign(u);let x,y,k;
 if(a<=1){
  const [xt,st]=row(T,a),[xk,sk]=row(K,a),[xf,sf]=row(F,a),yt=topY(xt)-.006,yk=kneeY(xk),yf=footY(xf);
  if(v<=KNEE){const t=v/KNEE;x=mix(xt,xk,t)-.010*Math.sin(Math.PI*t)*(1-smooth(.7,1,a));y=mix(yt,yk,t);k=mix(st,sk,t);}
  else{const t=(v-KNEE)/(1-KNEE);x=mix(xk,xf,t);y=mix(yk,yf,t);k=mix(sk,sf,t);}
  return [x,y,-sign*k*wide(y)];
 }
 x=mix(WRAP,TAIL,a-1);
 const yt=topY(x)-.006,yf=Math.min(yt-.0005,footY(x)),low=kneeY(WRAP),knee=mix(yt,yf,mix(clamp((yt-low)/(yt-yf),.05,.95),KNEE,smooth(1,1.4,a)));
 y=v<=KNEE?mix(yt,knee,v/KNEE):mix(knee,yf,(v-KNEE)/(1-KNEE));
 return [x,y,-sign*wide(y)];
}
function kuro(ctx){
 const {form,m,detail}=ctx;
 const at=(u,v)=>kuroApron(u,clamp(v)),normal=(u,v)=>{
  const h=2e-4,uu=Math.abs(u)<h?h:u,vv=clamp(v,h*2,1-h*2),keep=vv>KNEE-h&&vv<KNEE+h?KNEE+(v<KNEE?-2:2)*h:vv;
  return scale(surfNormal((a,b)=>at(a,b),uu,keep),-1);
 };
 const skin=(u,v,d=0,n)=>{const q=at(u,v);return d?add(q,scale(n||normal(u,v),d)):q};
 const liner=(u,v)=>{const q=at(u,v),n=normal(u,Math.min(v,.999)),t=.030;return [q[0]-n[0]*t,q[1],q[2]-n[2]*t]};
 // Openings under the hull on the observer's right only: small and large.
 const uAt=(s,l=T)=>.6*s/.80,slots=[[uAt(.455),uAt(.585),.015,.235,.012],[uAt(.735),.640,.015,.215,.024]];
 const fine=slots.flatMap(([a,b])=>[a,b,...lin(a,b,10)]),half=[...lin(0,.6,22),...lin(.6,1,18),...lin(1,1.2,8),...lin(1.2,2,16)];
 const us=partition(-2,2,[...half,...half.map(x=>-x),...fine]),vs=partition(0,1,[...lin(0,KNEE,18),...lin(KNEE,1,8),...slots.flatMap(s=>s.slice(2,4))]);
 const cut=(u,v)=>slots.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d);
 for(const [lo,hi,mat] of [[0,KNEE,m.apron],[KNEE,1,m.apronEdge]]){
  const rows=vs.filter(v=>v>=lo-1e-9&&v<=hi+1e-9),side=(u,v)=>normal(u,v<=lo?lo+6e-4:v>=hi?hi-6e-4:v);
  for(let j=1;j<rows.length;j++)for(let i=1;i<us.length;i++){
   if(cut((us[i]+us[i-1])/2,(rows[j]+rows[j-1])/2))continue;
   form.grid(mat,[us[i-1],us[i]],[rows[j-1],rows[j]],at,-1,null,(u,v)=>scale(side(u,v),-1));
   form.grid(m.dark,[us[i-1],us[i]],[rows[j-1],rows[j]],liner,1);
  }
 }
 form.grid(m.apron,us,[0,1],(u,k)=>k?at(u,1):liner(u,1));
 // Dark well behind the openings (receptacles themselves are not legible).
 form.grid(m.gasket,lin(slots[0][0]-.10,slots[1][1]+.16,10),lin(0,.42,4),(u,v)=>{const p=liner(u,v);return [p[0]-.075,p[1],p[2]*.93]},-1);
 for(const [a,b,c,d,r] of slots){
  // Rounded corners: fill between the square grid gap and the real outline.
  const cu=(a+b)/2,cv=(c+d)/2,ku=(at(b,cv)[0]-at(a,cv)[0])**2+(at(b,cv)[2]-at(a,cv)[2])**2,kv=Math.hypot(...at(cu,c).map((x,i)=>x-at(cu,d)[i]));
  const ru=r*(b-a)/Math.sqrt(ku),rv=r*(d-c)/kv,edge=[];
  for(const [U,V,su,sv,q] of [[b,d,-1,-1,0],[a,d,1,-1,1],[a,c,1,1,2],[b,c,-1,1,3]]){
   const arc=lin(0,1,6).map(t=>{const w=(q+t)*Math.PI/2;return [U+su*ru+ru*Math.cos(w),V+sv*rv+rv*Math.sin(w)]});
   for(const w of [1,-1])form.grid(m.apron,[0,1],arc.map((_,i)=>i),(k,i)=>at(mix(U,arc[i][0],k),mix(V,arc[i][1],k)),w,null,()=>scale(normal((U+arc[3][0])/2,(V+arc[3][1])/2),w));
   edge.push(...arc);
  }
  form.link(m.apron,edge.map(p=>at(...p)),edge.map(p=>liner(...p)),1);
 }
 const line=(u,list)=>detail.pipe(m.gasket,list.map(v=>skin(u,v,.0004)),.0024,5);
 line(0,lin(.004,KNEE,14));line(0,lin(KNEE,.995,6));
 detail.pipe(m.gasket,us.map(u=>skin(u,.0,.0005)),.0050,5);
}
export function apron(ctx,f,pan){
 if(pan){kuro(ctx);chassisBox(ctx.form,ctx.m,true);return;}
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
 chassisBox(form,m,pan);
}
function chassisBox(form,m,pan){
 const dir=pan?1:-1;
 const limit=pan?9.95:10.122,base=pan?9.294:9.773;
 for(const s of [-1,1]){
  form.box(m.iron,dir*(limit+base)*.5,.99,(pan?.721:.946)*s,limit-base,.164,pan?.622:.269);
 }
}
