// Separate measured silhouette controls for the panoramic and gangway ends.
// u is the camera-right face coordinate; q is a station on the side profile,
// i.e. *not* the height of a point after sweeping the brow and livery.
import {noseFinishes} from '../d/nose-materials.js';
import {mix,clamp,lin,add,scale,spline,smooth,surfNormal,ringXY,unit,sub,cross} from './form.js';
import {cutFront} from './register.js';
import {apertures} from './nose-layout.js';
import {crown,capEdge,EAVES,SOLE,HEAD_JOIN,ROOF_TRIM,SHAPE,BANDS,bandAt,partition,roofZ} from './profile.js';
import * as PAN from './nose-panorama.js';
export const L=1.68;
const crossZ=spline([[0,0,1],[.84,.84,1],[1.044,1.044,1],[1.162,1.162],[1.258,1.25],[1.361,1.332],[1.433,1.374],[1.559,1.413],[L,1.426,0]]);
const long6=spline([[0,1,0],[.410,.9999,0],[.68,.978],[.94,.921],[1.145,.827],[1.302,.674],[1.465,.486],[1.574,.257],[L,0,-2.86]]);
const y6=spline([[SOLE,.744],[.95,.824],[1.035,.921],[1.121,1.034],[1.193,1.136],[1.33,1.331],[1.422,1.467],[1.506,1.558],[1.522,1.562],[1.55,1.566],[1.571,1.57],[1.701,1.611],[1.724,1.639],[1.83,1.805],[1.965,1.96],[2.887,2.898],[2.974,2.982],[EAVES,EAVES,1]]);
const x6=spline([[.744,10.352,.318],[.842,10.387],[1.037,10.43],[1.162,10.478],[1.33,10.499],[1.566,10.52],[1.772,10.525,0],[1.946,10.513],[2.37,10.478],[2.754,10.433],[2.98,10.397],[EAVES,10.38,-.195]]);
const crown6=spline([[EAVES,0,.195],[3.17,.035],[3.25,.056],[3.33,.097],[3.397,.165],[3.432,.249],[3.444,.385,22]]);
// Measured from oblique and head-on uncoupled photographs: the gangway cover
// is a pair of FLUSH leaves, with a thin curved reveal about its top corners.
export const PORTAL={w:.4105,top:3.293,r:.046,bottom:1.193};
export function gateDistance(u,q){
 const {w,top,r,bottom}=PORTAL;
 const a=Math.abs(u)-w+r,b=q-top+r;
 return Math.max(bottom-q,Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0))-r);
}
export function chart(no){
 const raw=no===1?PAN.point:gangwayFace,dir=no===1?1:-1;
 const f=(u,q,d=0)=>d?add(raw(u,q),scale(surfNormal(raw,u,q),d)):raw(u,q);
 f.dir=dir;f.raw=raw;f.no=no;if(no===1)f.place=PAN.place;return f;
}
function gangwayFace(u,q){
 const join=HEAD_JOIN[6],au=Math.min(L,Math.abs(u)),z=Math.sign(u)*crossZ(au)/1.426,flush=.0038*(1-smooth(-.010,.002,gateDistance(u,q)));
 if(q<=EAVES){
  const y=mix(y6(q),q,smooth(.92,L,au)),t=long6(au),revet=.019*smooth(1.86,SOLE,q)*Math.sin(t*Math.PI);
  return [-(join+(x6(y6(q))-join)*t-revet-flush),y,z*SHAPE(q)];
 }
 const w=z*SHAPE(EAVES),x=-(join+(x6(EAVES)-join)*long6(au)-crown6(Math.min(3.444,q))-flush);
 return [x,mix(EAVES,crown(x,w,6),clamp((q-EAVES)/.399)),w];
}
const panes1=[[-PAN.U_IN,PAN.U_IN,1.997,2.91,.020],[-PAN.U_REAR,-PAN.U_OUT,1.763,2.91,.017],[PAN.U_OUT,PAN.U_REAR,1.763,2.91,.017]];
const panes6=[[-1.573,-.467,2.104,2.908,.021],[.467,1.576,1.965,2.908,.021],[-.344,-.064,1.957,2.90,.014],[.064,.344,1.957,2.90,.014]];
const paneSelect=no=>no===1?panes1:panes6;
function where(t,q,no,m){
 const u=Math.abs(t);
 if(no===6){
   if((q<1.193&&u<.46)||(q<1.083&&u<.607))return null;
   if(u<.0032&&gateDistance(t,q)<0)return m.gasket;
 }
 for(const [lo,hi,b,t0,r] of paneSelect(no)){
   if(t>=lo&&t<=hi&&q>=b&&q<=t0)return m.windshield;
   if(t>=lo-r*1.36&&t<=hi+r*1.36&&q>=b-r*1.45&&q<=t0+r*1.45)return m.black;
 }
 if(q>=BANDS.cabWhite)return m.white;
 if(no===1){
   if(q>=BANDS.brown&&u<PAN.U_POST)return m.black;
   if(q>=BANDS.brown)return m.warm;
 }else{
   if((q>=1.921&&u<.427)||(q>=2.066&&t<-.41&&u<1.61)||(q>=1.925&&t>.41&&u<1.61))return m.black;
   if(q>=BANDS.brown)return m.warm;
 }
 if(q<=BANDS.thinHigh&&u<(no===1?PAN.U_THIN:1.449))return m.white;
 return bandAt(q,m,true);
}
function paneRim(ctx,f,pane){
 const {form,m}=ctx;
 const [a,b,c,d,r]=pane,s=(b-a)>.5?16:7;
 const edges=(pad,h)=>{
  const round=(x,y)=>f(Math.max(-L,x),y,h),u=a-pad,v=b+pad,t=c-pad,w=d+pad;
  const k=r*.52+pad,cs=[[v-k,w-k],[u+k,w-k],[u+k,t+k],[v-k,t+k]],end=[];
  for(let i=0;i<4;i++){
    const [cx,cy]=cs[i],next=cs[(i+1)%4];
    const tx=Math.cos(Math.PI*.5*(i+1)),ty=Math.sin(Math.PI*.5*(i+1));
    for(let j=0;j<=3;j++){let angle=(i+j/3)*Math.PI*.5;end.push(round(cx+k*Math.cos(angle),cy+k*Math.sin(angle)))}
    const count=i%2?14:s;
    for(let j=1;j<count;j++)end.push(round(mix(cx,next[0],j/count)+k*tx,mix(cy,next[1],j/count)+k*ty));
  }return end;
 };
 let base=edges(r,-.018),outer=edges(r,.004),ridge=edges(.58*r,.008),glass=edges(-.003,.004),rebate=edges(-.003,-.028);
 form.link(m.rubber,base,outer);form.link(m.black,outer,ridge);form.link(m.rubber,ridge,glass);form.link(m.black,glass,rebate);form.link(m.gasket,rebate,base);
}
/** Pane frame laid out in metres. The side chart is stretched along the body, so
 * a frame drawn in (u,q) swelled towards the front; this one keeps its width. */
function paneFrame(ctx,f,[a,b,c,d],radius,trim){
 const {form,m}=ctx,loop=[],h=1e-3,cs=[[b,d,-1,-1],[a,d,1,-1],[a,c,1,1],[b,c,-1,1]];
 const span=(p,q)=>Math.hypot(...sub(p,q));
 cs.forEach(([u,q,su,sq],i)=>{
  const ru=radius*h/span(f(u,q),f(u+su*h,q)),rq=radius*h/span(f(u,q),f(u,q+sq*h)),next=cs[(i+1)%4];
  for(let j=0;j<=5;j++){const t=(i+j/5)*Math.PI/2;loop.push([u+su*ru+ru*Math.cos(t),q+sq*rq+rq*Math.sin(t)]);}
  const nu=radius*h/span(f(next[0],next[1]),f(next[0]+next[2]*h,next[1])),nq=radius*h/span(f(next[0],next[1]),f(next[0],next[1]+next[3]*h));
  const from=loop[loop.length-1],t=(i+1)*Math.PI/2,to=[next[0]+next[2]*nu+nu*Math.cos(t),next[1]+next[3]*nq+nq*Math.sin(t)],k=26;
  for(let j=1;j<k;j++)loop.push([mix(from[0],to[0],j/k),mix(from[1],to[1],j/k)]);
 });
 const P=loop.map(([u,q])=>f(u,q)),N=loop.map(([u,q])=>surfNormal(f.raw,u,q)),n=P.length;
 const O=P.map((_,i)=>unit(cross(unit(sub(P[(i+1)%n],P[(i+n-1)%n])),N[i])));
 const ring=(pad,lift)=>P.map((p,i)=>add(p,add(scale(O[i],pad),scale(N[i],lift))));
 const steps=trim?[[.024,-.002],[.023,.0022,m.black],[.0115,.0026,m.black],[.0100,.0046,m.paneTrim],[.0015,.0046,m.paneTrim],[-.001,.0012,m.rubber],[-.001,-.020,m.black]]
  :[[.018,-.002],[.0165,.0018,m.rubber],[.0015,.0018,m.rubber],[-.0015,-.0006,m.rubber],[-.0015,-.020,m.black]];
 let prev=ring(...steps[0]);
 for(const [pad,lift,mat] of steps.slice(1)){const next=ring(pad,lift);form.link(mat,prev,next,1,true);prev=next;}
}
// Stitch the shell between a rectangular grid gap and a lamp outline. Both loops
// run counter-clockwise; every grid vertex on the gap is reused, so no cracks.
function surround(ctx,f,mat,inner,outer){
 const b=ctx.form.bucket(mat),cx=inner.reduce((a,p)=>a+p[0],0)/inner.length,cy=inner.reduce((a,p)=>a+p[1],0)/inner.length;
 const U=Math.max(...outer.map(p=>p[0]))-cx,V=Math.max(...outer.map(p=>p[1]))-cy;
 const angle=p=>{const t=Math.atan2((p[1]-cy)/V,(p[0]-cx)/U);return t<0?t+2*Math.PI:t};
 const turn=l=>l.map(p=>[angle(p),p]).sort((a,b)=>a[0]-b[0]);
 const A=turn(outer),B=turn(inner),put=([,p])=>{const id=b.p.length/3;b.p.push(...f(...p));b.n.push(...surfNormal(f.raw,...p));b.t.push(...p);return id};
 const ia=A.map(put),ib=B.map(put),n=A.length,k=B.length;let i=0,j=0;
 while(i<n||j<k){
  const na=i<n?(i+1<n?A[i+1][0]:A[0][0]+2*Math.PI):Infinity,nb=j<k?(j+1<k?B[j+1][0]:B[0][0]+2*Math.PI):Infinity;
  if(na<=nb){b.i.push(ia[i%n],ia[(i+1)%n],ib[j%k]);i++}else{b.i.push(ia[i%n],ib[(j+1)%k],ib[j%k]);j++}
 }
}
export function frontLoft(ctx){
 const {car,form}=ctx,no=car.no,dir=no===1?1:-1,glazing=noseFinishes(ctx);
 const m=Object.assign(Object.create(ctx.m),{windshield:no===1?glazing.windshield:glazing.doorWindshield,...(no===1?{black:glazing.fascia}:{})}),nose={...ctx,m};
 const f=chart(no),curtain=paneSelect(no);
 const hole=cutFront(f,no);
 const uCuts=curtain.flatMap(([a,b,c,d,r])=>[a-r*1.36,a,b,b+r*1.36]);
 const vCuts=curtain.flatMap(([a,b,c,d,r])=>[c-r*1.45,c,d,d+r*1.45]);
 uCuts.push(hole[0],hole[1]);vCuts.push(hole[2],hole[3]);
 // Real openings for the recessed lamps: outlines from D's fitting layout.
 const ports=apertures(f,no);
 for(const {box} of ports){uCuts.push(box[0],box[1]);vCuts.push(box[2],box[3]);}
 const t0=[0,.24,.48,.67,.81,.933,1.081,1.205,1.257,1.302,1.352,1.388,1.419,1.449,1.475,1.506,1.545,1.565,1.593,1.604,1.634,1.662];
 if(no===1)t0.splice(0,t0.length,...lin(0,PAN.U_IN,20),...lin(PAN.U_IN,PAN.U_OUT,4),...lin(PAN.U_OUT,PAN.U_REAR,34),...lin(PAN.U_REAR,L,8),PAN.U_POST,PAN.U_THIN);
 if(no===6)t0.push(.0032,.361,.383,.397,.406,.409,.412,.415,.427,.46,.607,1.61);
 // Regular infill: the original stations alone left 0.24 m chords whose
 // skewed triangles streaked the white enamel in grazing light.
 const ts=partition(-L,L,[...(no===1?[]:lin(-L,L,72)),...t0,...t0.map(x=>-x),...uCuts]);
 const qs=partition(SOLE,3.444,[...lin(SOLE,3.444,64),...(no===1?lin(EAVES,3.13,16):[]),...vCuts,EAVES,...Object.values(BANDS),.875,.974,1.039,1.083,1.121,1.193,1.23,1.284,1.325,1.371,1.414,1.455,1.483,1.751,1.793,1.828,1.867,1.891,1.921,1.925,1.955,2.066,2.223,2.41,2.594,2.736,2.866,2.945,3.094,3.15,3.215,3.247,3.255,3.270,3.284,3.290,3.293,3.296,3.318,3.347,3.379,3.408,3.425,3.433,3.44,3.443]);
 // The interior liner is a contracted shell, not an offset from every local
 // gasket or paint-normal. A literal 26 mm normal offset at the 4 mm door
 // pressing self-intersected behind the gangway and the upper shoulders.
 const inner=(u,q)=>{
   const p=f(u,q),tip=1-smooth(1.06,L,Math.abs(u));
   return [p[0]-dir*.026*tip,p[1]-.026*smooth(2.73,3.444,q),p[2]*(1-.026/1.426)];
 };
 const points=new Map();
 function point(i,j){
  const id=j*ts.length+i;
  if(!points.has(id)){
   const u=ts[i],q=qs[j],p=f(u,q),n=f.no===1&&q>EAVES+1e-6?PAN.roofNormal(u,q):surfNormal(f.raw,u,q),inside=inner(u,q),ni=surfNormal(inner,u,q);
   points.set(id,{p,n,ni,inside});
  }return points.get(id);
 }
 const idByMaterial=new Map();
 function put(mat,i,j,back){
   let b=form.bucket(mat),ids=idByMaterial.get(mat);
   if(!ids){ids=new Map();idByMaterial.set(mat,ids)}
   const key=((j*ts.length+i)<<1)|(back?1:0);
   if(ids.has(key))return ids.get(key);
   const id=b.p.length/3,pt=point(i,j);
   b.p.push(...(back?pt.inside:pt.p));b.n.push(...(back?scale(pt.ni,-1):pt.n));
   b.t.push(ts[i],qs[j]);ids.set(key,id);return id;
 }
 function cell(mat,i,j,back=false){
  const a=put(mat,i,j,back),b=put(mat,i+1,j,back),c=put(mat,i+1,j+1,back),d=put(mat,i,j+1,back);
  if(!back)form.bucket(mat).i.push(a,b,d,b,c,d);else form.bucket(mat).i.push(a,d,b,b,d,c);
 }
 for(let j=0;j+1<qs.length;j++)for(let i=0;i+1<ts.length;i++){
  const q=(qs[j]+qs[j+1])*.5,t=(ts[i]+ts[i+1])*.5,mat=where(t,q,no,m);
  if(t>hole[0]&&t<hole[1]&&q>hole[2]&&q<hole[3])continue;
  if(ports.some(({box:b})=>t>b[0]&&t<b[1]&&q>b[2]&&q<b[3]))continue;
  if(mat){cell(mat,i,j);if(mat!==m.windshield)cell(q>1.87?m.gasket:m.dark,i,j,true)}
 }
 for(const {loop,box:[a,b,c,d]} of ports)surround(ctx,f,where((a+b)*.5,c+.001,no,m),loop,
   [...ts.filter(t=>t>a-1e-9&&t<b-1e-9).map(t=>[t,c]),...qs.filter(q=>q>c-1e-9&&q<d-1e-9).map(q=>[b,q]),
    ...ts.filter(t=>t>a+1e-9&&t<b+1e-9).reverse().map(t=>[t,d]),...qs.filter(q=>q>c+1e-9&&q<d+1e-9).reverse().map(q=>[a,q])]);
 const seam=ROOF_TRIM[no];
 const cap=(u,v)=>{const end=f(u,3.444),x=mix(end[0],dir*seam,v),z=no===1?end[2]*capEdge(x)/capEdge(end[0]):end[2];return[x,crown(x,z,no),z]};
 form.grid(m.white,ts,[0,.12,.5,1],cap);
 form.grid(m.gasket,ts,[0,1],(t,v)=>add(cap(t,v),[0,-.026,0]),-1);
 if(no===1)curtain.forEach((pane,i)=>paneFrame(nose,f,pane,i?.022:.030,i>0));
 else for(const pane of curtain)paneRim(ctx,f,pane);
 if(no===1){
   // Lap behind the eaves joint, where long side sheets meet the finer roof mesh.
   for(const s of [-1,1])form.grid(m.white,lin(7.29,9.16,60),[EAVES-.004,EAVES,EAVES+.003],(x,y)=>[x,y,s*(capEdge(x)-Math.max(0,y-EAVES)*.75)],s);
   // Real centre windscreen joint: narrow seal follows both cambers rather
   // than a structural post that would obstruct the panorama from inside.
   const seal=lin(panes1[0][2]+.001,panes1[0][3]-.001,27).map(q=>f(0,q,.0005));
   form.pipe(m.black,seal,.0036,6);
 }
 return f;
}
