/** Leading-end skirts, Phase 2.1 rebuild.
 * Fitted to production cars: A2 side (Kuro383-2, 2024-01), A9 head-on
 * (2019-06), A5 three-quarter (Kuro383-5) and gangway set A101 (2025-06).
 * What those photographs show, and the previous loft did not have:
 *  - one light-grey painted pressing, NOT a black panel over a silver plough;
 *  - the plan narrows downwards; the toe turns out by a few cm at the centre
 *    only and dies out before the side;
 *  - two service slots exist on the observer's right-hand side only.
 * Section offsets are read from photographs, not from drawings.
 */
import {mix,clamp,smooth,lin,spline,surfNormal,add,scale} from './form.js';
import {SOLE,partition} from './profile.js';
import {hull1} from './kuro-section.js';
import {hull as hull6} from './nose-gangway.js';

/** Kuro 383: a separate loft with its own plan at three levels.
 * a = 0..1 runs from the centre joint round the corner, 1..2 along the side.
 * Heights and corners are read from Kuro383-2 broadside and A2 head-on; the toe,
 * crease and rear edge sit .11 m behind the first reading (camera re-solved).
 * The toe keeps turning out round the front corners (A5, A7 broadside). */
const WRAP=9.46,TAIL=8.42,KNEE=.62;
const level=(tip,wide,m,n,W=WRAP)=>({b:wide,
 x:s=>W+(tip-W)*Math.pow(clamp(1-Math.pow(clamp(s/wide),m)),1/n),
 s:x=>wide*Math.pow(clamp(1-Math.pow(clamp((x-W)/(tip-W)),n)),1/m)
});
const wide=spline([[.14,.99],[.24,1.035],[.34,1.062],[.50,1.110],[.67,1.158],[.842,1.232]]);
// The sides close in towards the front corners (far-side outlines of A9 head-on and A7).
const close=spline([[.14,0,0],[.24,.010],[.30,.014],[.40,.021],[.50,.027],[.60,.032],[.70,.037],[.842,.040]]),wideAt=(x,y)=>wide(y)-close(y)*smooth(8.6,9.8,x);
const kneeY=spline([[8.4,.42],[9.5,.392],[9.97,.364],[10.17,.340],[10.30,.322,0]]);
const footY=spline([[TAIL,.861],[8.521,.752],[8.638,.662],[8.847,.543],[9.093,.425],[9.215,.348],[9.300,.293],[9.387,.253],[9.500,.236,-.04],[9.748,.232],[9.90,.230],[10.00,.219],[10.12,.198],[10.21,.177],[10.29,.157],[10.364,.140]]);
const lip=spline([[9.16,.8365],[9.35,.828],[9.60,.806],[10.07,.759],[10.32,.731],[10.49,.709],[10.62,.690]]),topY=x=>x>9.16?lip(x):hull1(x);
const T=level(10.515,1.158,4.0,2.45),K=level(10.288,1.052,2.7,2.75),F=level(10.366,1.020,3.2,2.8);
function row(l,a,W=WRAP){const s0=.80;if(a<=.6)return [l.x(s0*a/.6),s0*a/.6/l.b];const x=mix(l.x(s0),W,Math.min(1,(a-.6)/.4));return [x,l.s(x)/l.b];}
export function kuroApron(u,v){
 const a=Math.abs(u),sign=Math.sign(u);let x,y,k;
 if(a<=1){
  const [xt,st]=row(T,a),[xk,sk]=row(K,a),[xf,sf]=row(F,a),yt=topY(xt)-.006,yk=kneeY(xk),yf=footY(xf);
  if(v<=KNEE){const t=v/KNEE;x=mix(xt,xk,t)-.010*Math.sin(Math.PI*t)*(1-smooth(.7,1,a));y=mix(yt,yk,t);k=mix(st,sk,t);}
  else{const t=(v-KNEE)/(1-KNEE);x=mix(xk,xf,t);y=mix(yk,yf,t);k=mix(sk,sf,t);}
  return [x,y,-sign*k*(k>.75?mix(wide(y),wideAt(x,y),smooth(.75,1,k)):wide(y))];
 }
 x=mix(WRAP,TAIL,a-1);
 const yt=topY(x)-.006,yf=Math.min(yt-.0005,footY(x)),low=kneeY(WRAP),knee=mix(yt,yf,mix(clamp((yt-low)/(yt-yf),.05,.95),KNEE,smooth(1,1.4,a)));
 y=v<=KNEE?mix(yt,knee,v/KNEE):mix(knee,yf,(v-KNEE)/(1-KNEE));
 return [x,y,-sign*wideAt(x,y)];
}
/** Kumoha 383: the same construction, cut open for the coupler. Levels from A101
 * head-on (lower edge, crease, port), A205 (rear edge, plan) and A6/A7. */
// Corner of the plan solved on the far-side outlines of A7, A6 and A101.
const WRAP6=9.68,TAIL6=9.24;
const wide6=spline([[.10,1.043],[.22,1.086],[.34,1.110],[.50,1.141],[.67,1.172],[.785,1.198],[.842,1.216]]);
// The front stands almost upright and some 5 cm behind the lower edge of the shell (A205, A6, A7).
// The front corners stand up to 5.7 cm further out than a plain superellipse: hole and slot edges
// triangulated on A6, A7, A101 and A205 (1 to 5 mm apart) with the far-side outlines kept.
const full6=(l,list)=>{
 const d=spline(list),x=s=>l.x(s)+d(s),N=600,t=lin(0,l.b,N).map(x);
 return {b:l.b,x,s:q=>{if(q>=t[0])return 0;let i=0,j=N;while(j-i>1){const k=(i+j)>>1;t[k]>q?i=k:j=k;}let a=l.b*i/N,b=l.b*j/N;for(let k=0;k<14;k++){const m=(a+b)/2;x(m)>q?a=m:b=m;}return (a+b)/2;}};
};
const T6=full6(level(10.424,1.226,2.96,2.02,WRAP6),[[0,0,0],[.40,0,0],[.55,.014],[.66,.032],[.76,.049],[.84,.057,0],[.93,.052],[1.02,.033],[1.10,.014],[1.17,.002],[1.226,0,0]]),
 K6=full6(level(10.415,1.105,2.55,2.05,WRAP6),[[0,0,0],[.40,0,0],[.55,.014],[.66,.032],[.76,.049],[.84,.056,0],[.91,.049],[.98,.028],[1.04,.009],[1.105,0,0]]),F6=level(10.475,1.088,2.55,2.09,WRAP6);
const kneeY6=spline([[0,.271],[.51,.290],[.79,.302],[1.02,.313],[1.12,.325]]),footY6=spline([[0,.103,0],[.26,.110],[.52,.140],[.73,.164],[.915,.186],[1.0,.203],[1.10,.224]]);
const rear6=spline([[TAIL6,.834],[9.40,.615],[9.56,.410],[9.65,.310],[9.73,.250],[9.80,.224]]);
export function gateApron(u,v){
 const a=Math.abs(u),sign=Math.sign(u);let x,y,k;
 if(a<=1){
  const [xt,st]=row(T6,a,WRAP6),[xk,sk]=row(K6,a,WRAP6),[xf,sf]=row(F6,a,WRAP6),yt=hull6(xt)+.014,yk=kneeY6(sk*K6.b),yf=Math.max(footY6(sf*F6.b),xf<9.80?rear6(xf):0);
  if(v<=KNEE){const t=v/KNEE;x=mix(xt,xk,t)-.008*Math.sin(Math.PI*t)*(1-smooth(.7,1,a));y=mix(yt,yk,t);k=mix(st,sk,t);}
  else{const t=(v-KNEE)/(1-KNEE);x=mix(xk,xf,t);y=mix(yk,yf,t);k=mix(sk,sf,t);}
  return [-x,y,sign*k*wide6(y)];
 }
 x=mix(WRAP6,TAIL6,a-1);
 const yt=hull6(x)+.014*(1-smooth(9.5,TAIL6,x)),yf=Math.min(yt-.0005,rear6(x)),low=kneeY6(K6.b),knee=mix(yt,yf,mix(clamp((yt-low)/(yt-yf),.05,.95),KNEE,smooth(1,1.4,a)));
 y=v<=KNEE?mix(yt,knee,v/KNEE):mix(knee,yf,(v-KNEE)/(1-KNEE));
 return [-x,y,sign*wide6(y)];
}
const uAt=s=>.6*s/.80;
function fairing(ctx,chart,{slots,port=0,joints=[0],backing,soft=0,upper=ctx.m.apron,lower=ctx.m.apronEdge}){
 const {form,m,detail}=ctx,dir=Math.sign(chart(0,0)[0]);
 const at=(u,v)=>chart(u,clamp(v)),facet=(u,v)=>{
  const h=2e-4,uu=Math.abs(u)<h?h:u,vv=clamp(v,h*2,1-h*2),keep=vv>KNEE-h&&vv<KNEE+h?KNEE+(v<KNEE?-2:2)*h:vv;
  return scale(surfNormal((a,b)=>at(a,b),uu,keep),-1);
 };
 // `soft`: half height (in v) of the rolled crease between the upper sheet and the toe.
 const normal=(u,v)=>{
  if(!soft||Math.abs(v-KNEE)>=soft)return facet(u,v);
  const a=facet(u,KNEE-soft),b=facet(u,KNEE+soft),t=smooth(KNEE-soft,KNEE+soft,v),n=a.map((x,i)=>mix(x,b[i],t)),l=Math.hypot(...n);return n.map(x=>x/l);
 };
 const skin=(u,v,d=0,n)=>{const q=at(u,v);return d?add(q,scale(n||normal(u,v),d)):q};
 const liner=(u,v)=>{const q=at(u,v),n=normal(u,Math.min(v,.999)),t=.030;return [q[0]-n[0]*t,q[1],q[2]-n[2]*t]};
 // Every opening is [u0,u1,v0,v1,corner radius in metres]; those that start at
 // v=0 run out under the hull and have no upper corners.
 const cuts=port?[...slots,[-port,port,0,KNEE,.026]]:slots;
 const fine=cuts.flatMap(([a,b])=>[a,b,...lin(a,b,b-a>.5?24:10)]),half=[...lin(0,.6,22),...lin(.6,1,18),...lin(1,1.2,8),...lin(1.2,2,16)];
 const us=partition(-2,2,[...half,...half.map(x=>-x),...fine]),vs=partition(0,1,[...lin(0,KNEE,18),...lin(KNEE,1,8),...(soft?lin(KNEE-soft,KNEE+soft,8):[]),...cuts.flatMap(s=>s.slice(2,4))]);
 const cut=(u,v)=>cuts.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d);
 for(const [lo,hi,mat] of [[0,KNEE,upper],[KNEE,1,lower]]){
  const rows=vs.filter(v=>v>=lo-1e-9&&v<=hi+1e-9),side=(u,v)=>soft?normal(u,clamp(v,6e-4,1-6e-4)):normal(u,v<=lo?lo+6e-4:v>=hi?hi-6e-4:v);
  for(let j=1;j<rows.length;j++)for(let i=1;i<us.length;i++){
   if(cut((us[i]+us[i-1])/2,(rows[j]+rows[j-1])/2))continue;
   form.grid(mat,[us[i-1],us[i]],[rows[j-1],rows[j]],at,-1,null,(u,v)=>scale(side(u,v),-1));
   form.grid(m.dark,[us[i-1],us[i]],[rows[j-1],rows[j]],liner,1);
  }
 }
 form.grid(upper,us,[0,1],(u,k)=>k?at(u,1):liner(u,1));
 // Closed dark box behind the service openings (receptacles are not legible).
 for(const [a,b,low] of backing??[]){
  const span=lin(a,b,Math.max(8,Math.ceil((b-a)*24))),deep=(u,v)=>{const p=liner(u,v),n=normal(u,v),t=.085;return [p[0]-n[0]*t,p[1],p[2]-n[2]*t];},wall=(u,v,k)=>{const p=liner(u,v),q=deep(u,v);return p.map((x,i)=>mix(x,q[i],k));};
  form.grid(m.well,span,lin(0,low,4),deep,-1);
  for(const u of [a,b])for(const w of [1,-1])form.grid(m.well,[0,1],lin(0,low,4),(k,v)=>wall(u,v,k),w);
  for(const v of [0,low])for(const w of [1,-1])form.grid(m.well,span,[0,1],(u,k)=>wall(u,v,k),w);
 }
 for(const [a,b,c,d,r] of cuts){
  // Rounded corners: fill between the square grid gap and the real outline.
  const cu=(a+b)/2,cv=(c+d)/2,um=Math.min(Math.abs(a),Math.abs(b)),ku=b-a>.5?2*b*.8/.6:Math.hypot(at(b,cv)[0]-at(a,cv)[0],at(b,cv)[2]-at(a,cv)[2]),kv=Math.hypot(...at(b,c).map((x,i)=>x-at(b,d)[i]));
  const ru=r*(b-a)/ku,rv=r*(d-c)/kv,edge=[];
  for(const [U,V,su,sv,q] of [[b,d,-1,-1,0],[a,d,1,-1,1],[a,c,1,1,2],[b,c,-1,1,3]]){
   if(c===0&&sv>0){edge.push([U,V]);continue;}
   const arc=lin(0,1,6).map(t=>{const w=(q+t)*Math.PI/2;return [U+su*ru+ru*Math.cos(w),V+sv*rv+rv*Math.sin(w)]});
   for(const w of [1,-1])form.grid(upper,[0,1],arc.map((_,i)=>i),(k,i)=>at(mix(U,arc[i][0],k),mix(V,arc[i][1],k)),w,null,()=>scale(normal((U+arc[3][0])/2,(V+arc[3][1])/2),w));
   edge.push(...arc);
  }
  // Follow the curved skin along long straight sides.
  const ring=edge.flatMap((p,i)=>{const q=edge[(i+1)%edge.length],n=Math.max(1,Math.ceil(Math.abs(q[0]-p[0])/.05));return lin(0,1,n).slice(0,-1).map(t=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]);});
  if(c===0){const k=ring.findIndex((p,i)=>p[1]===0&&ring[(i+1)%ring.length][1]!==0),open=[...ring.slice(k),...ring.slice(0,k)].filter((p,i,l)=>p[1]>0||i===0||l[i-1]?.[1]>0);
   form.grid(m.well,open.map((_,i)=>i),[0,1],(i,k)=>k?at(...open[i]):liner(...open[i]),1);form.grid(m.well,open.map((_,i)=>i),[0,1],(i,k)=>k?at(...open[i]):liner(...open[i]),-1);
  }else form.link(m.well,ring.map(p=>at(...p)),ring.map(p=>liner(...p)),1);
 }
 const line=(u,list)=>detail.pipe(m.gasket,list.map(v=>skin(u,v,.0004)),.0024,5);
 for(const u of joints){if(!(port&&Math.abs(u)<port))line(u,lin(Math.max(.004,...slots.filter(([a,b,c])=>u>a&&u<b&&c<.05).map(r=>r[3]+.004)),KNEE,14));line(u,lin(KNEE,.995,6));}
 for(const part of port?[us.filter(u=>u<=-port),us.filter(u=>u>=port)]:[us])detail.pipe(m.gasket,part.map(u=>skin(u,.0,.0005)),.0050,5);
 return {at,skin,normal};
}
export function apron(ctx,f,pan){
 if(pan){
  // The nose overhangs the fairing by some 7 cm: painted return under its lower edge.
  const ss=lin(-1.12,1.12,56);
  ctx.form.grid(ctx.m.white,ss,lin(0,1,4),(s,t)=>{const a=f(s,SOLE),z=a[2]*mix(1,.985,t),x=T.x(Math.min(Math.abs(z),T.b*.9995))-.012;const w=t*(1-smooth(.96,1.12,Math.abs(s))),X=mix(a[0],Math.min(a[0],x),w);return [X,Math.max(a[1],mix(a[1],topY(X)+.003,w))+.006*Math.sin(Math.PI*t),mix(a[2],z,w)];},-1);
  // No slot under the hatch: A7 has one (2010, 2026), A9 (2019, 2020) and two sets seen in April 2026
  // do not. A4 itself is not documented here, so the commoner form is built.
  fairing(ctx,kuroApron,{slots:[[uAt(.496),uAt(.612),.012,.165,.012],[uAt(.744),.642,.012,.200,.024]],backing:[[uAt(.496)-.05,.80,.32]]});
 }
 else{
  // Painted return under the chamfered edge: the fairing hangs back from it.
  for(const s of [-1,1])for(const w of [1,-1]){
   const h=2e-3,under=(a,t)=>{const p=f(s*a,SOLE),q=f(s*Math.max(.5,a-h),SOLE),r=f(s*Math.min(1.68,a+h),SOLE),dx=r[0]-q[0],dz=r[2]-q[2],l=Math.hypot(dx,dz),d=t*mix(.085,.035,smooth(1.05,1.5,a));return [p[0]+d*Math.abs(dz)/l,p[1]+.005*Math.sin(Math.PI*t),p[2]-s*d*Math.abs(dx)/l];};
   ctx.form.grid(ctx.m.white,lin(.566,1.68,60),lin(0,1,3),under,w,null,()=>[0,-w,0]);
  }
  // A closed slot, one running up behind the shell edge and a drilled hole, on the observer's
  // right only. Edges read off A6, A7, A101 and A205 on the solved skirt surface.
  const {skin}=fairing(ctx,gateApron,{slots:[[.549,.597,.075,.246,.021],[.614,.694,0,.252,.022]],port:uAt(.557),joints:[-uAt(.52),uAt(.52)],backing:[[.525,.80,.34]],soft:.075,upper:ctx.m.apronGate,lower:ctx.m.apronGate});
  ctx.detail.pipe(ctx.m.gasket,[skin(.501,.264,-.010),skin(.501,.264,.0012)],.0235,20,true);
 }
 chassisBox(ctx.form,ctx.m,pan);
}
function chassisBox(form,m,pan){
 const dir=pan?1:-1;
 const limit=pan?9.95:10.122,base=pan?9.294:9.773;
 for(const s of [-1,1]){
  form.box(m.iron,dir*(limit+base)*.5,.99,(pan?.721:.946)*s,limit-base,.164,pan?.622:.269);
 }
}
