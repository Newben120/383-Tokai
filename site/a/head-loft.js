// Separate measured silhouette controls for the panoramic and gangway ends.
// u is the camera-right face coordinate; q is a station on the side profile,
// i.e. *not* the height of a point after sweeping the brow and livery.
import {noseFinishes} from '../d/nose-materials.js';
import {mix,clamp,lin,add,scale,spline,smooth,surfNormal,ringXY,unit,sub,cross} from './form.js';
import {cutFront} from './register.js';
import {apertures} from './nose-layout.js';
import {CAB_WHITE,cabNarrow,tuck6,crown,capEdge,EAVES,SOLE,HEAD_JOIN,ROOF_TRIM,SHAPE,BANDS,bandAt,partition,roofZ} from './profile.js';
import {sideAt,joinX,JOIN_RIGHT} from './kuro-section.js';
import * as PAN from './nose-panorama.js';
import * as GAN from './nose-gangway.js';
export const L=1.68;
export {PORTAL} from './nose-gangway.js';
export function chart(no){
 const skin=no===1?PAN:GAN,raw=skin.point,dir=no===1?1:-1;
 const f=(u,q,d=0)=>d?add(raw(u,q),scale(surfNormal(raw,u,q),d)):raw(u,q);
 f.dir=dir;f.raw=raw;f.no=no;f.place=skin.place;f.roofNormal=skin.roofNormal;f.top=skin.TOP;return f;
}
const panes1=[[-PAN.U_IN,PAN.U_IN,1.997,2.91,.020],[-PAN.U_REAR,-PAN.U_OUT,1.763,2.902,.007],[PAN.U_OUT,PAN.U_REAR,1.763,2.898,.006]];
// Nagoya end, metres from A101 head-on: the two gangway-door lights, then the
// windscreens. The observer's left one starts higher, above the roll sign.
const panes6=[[-.370,-.080,1.832,2.796,.012],[.080,.370,1.832,2.796,.012],[-GAN.U_REAR,-.529,1.990,2.796,.016],[.523,GAN.U_REAR,1.832,2.796,.016]];
// Coupler opening below the doors: paint stations of y=.858 and y=1.044, half width.
// Paint stations of the grid below the bands: close together at the fold of the lower edge.
export const FOOT6=[...lin(SOLE,.885,6),...lin(.885,.915,12),...lin(.915,1.06,8)];
export const STEP=[GAN.place(.5,.858)[1],GAN.place(.2,GAN.PORTAL.bottom)[1],.566];
const FRAME_L=1.932;
const paneSelect=no=>no===1?panes1:panes6;
function where(t,q,no,m){
 const u=Math.abs(t);
 if(no===6){
   if((q<STEP[1]&&u<GAN.PORTAL.w)||(q<STEP[0]&&u<STEP[2]))return null;
 }
 for(const [lo,hi,b,t0,r] of paneSelect(no)){
   if(t>=lo&&t<=hi&&q>=b&&q<=t0)return no===6&&Math.max(-lo,hi)<.4?m.doorPane:m.windshield;
   if(no===1&&t>=lo-r*1.36&&t<=hi+r*1.36&&q>=b-r*1.45&&q<=t0+r*1.45)return m.black;
 }
 if(q>=(no===6?GAN.PANE.cap:BANDS.cabWhite))return m.white;
 if(no===1){
   if(q>=BANDS.brown&&u<PAN.U_POST)return m.black;
   if(q>=BANDS.brown)return m.warm;
 }else{
   if(q<GAN.PANE.top&&q>(t<-GAN.PORTAL.w?FRAME_L:GAN.PANE.frame)&&u<GAN.U_POST)return m.black;
   if(q>=BANDS.brown)return m.warm;
 }
 if(q<=BANDS.thinHigh&&u<(no===1?PAN.U_THIN(t):GAN.U_THIN))return m.white;
 return bandAt(q,m,true);
}
/** Gangway front: flat black metal frames about each light, mitred at the corners
 * (A101 head-on), with the glass set back in a rubber channel. Metres on the face. */
function gateFrames(ctx,f,panes){
 const {form,m,detail}=ctx,at=(s,y,d=0)=>f(...f.place(s,y),d),W=GAN.PORTAL.w;
 panes.forEach(([a,b,c,d,r],i)=>{
  paneFrame(ctx,f,[a,b,c,d],r,'gate');
  // Mitre joints run from the glass corner to the corner of the frame.
  const door=i<2,left=a<0&&b<0,top=GAN.PANE.top-.004,foot=(door||i===3?GAN.PANE.frame:FRAME_L)+.004;
  const inner=door?(left?[-.006,b]:[.006,a]):(left?[-W-.006,b]:[W+.006,a]),outer=door?(left?[-W+.006,a]:[W-.006,b]):null;
  for(const e of [inner,outer])if(e)for(const [y0,y1] of [[d,top],[c,foot]])detail.pipe(m.gasket,lin(.12,1,5).map(t=>at(mix(e[1],e[0],t),mix(y0,y1,t),.0006)),.0016,5);
 });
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
 const steps=trim==='gate'?[[.0125,-.002],[.0115,.0016,m.rubber],[.0045,.0024,m.rubber],[.0005,.0008,m.rubber],[-.0015,-.0020,m.rubber],[-.0015,-.036,m.black]]:trim?[[.024,-.002],[.023,.0022,m.black],[.0115,.0026,m.black],[.0100,.0046,m.paneTrim],[.0015,.0046,m.paneTrim],[-.001,.0012,m.rubber],[-.001,-.036,m.black]]
  :[[.018,-.002],[.0165,.0018,m.rubber],[.0015,.0018,m.rubber],[-.0015,-.0006,m.rubber],[-.0015,-.036,m.black]];
 let prev=ring(...steps[0]);
 for(const [pad,lift,mat] of steps.slice(1)){const next=ring(pad,lift);form.link(mat,prev,next,1,true);prev=next;}
}
// Stitch the shell between a rectangular grid gap and a lamp outline. Both loops
// run counter-clockwise; every grid vertex on the gap is reused, so no cracks.
function surround(ctx,f,paint,inner,outer){
 const cx=inner.reduce((a,p)=>a+p[0],0)/inner.length,cy=inner.reduce((a,p)=>a+p[1],0)/inner.length;
 const U=Math.max(...outer.map(p=>p[0]))-cx,V=Math.max(...outer.map(p=>p[1]))-cy;
 const angle=p=>{const t=Math.atan2((p[1]-cy)/V,(p[0]-cx)/U);return t<0?t+2*Math.PI:t};
 const turn=l=>l.map(p=>[angle(p),p]).sort((a,b)=>a[0]-b[0]);
 const A=turn(outer),B=turn(inner),n=A.length,k=B.length,ids=new Map();let i=0,j=0;
 // Livery edges may cross the gap, so each triangle takes the paint it lies in.
 const put=(b,p)=>{let own=ids.get(b);if(!own)ids.set(b,own=new Map());if(!own.has(p)){own.set(p,b.p.length/3);b.p.push(...f(...p));b.n.push(...surfNormal(f.raw,...p));b.t.push(...p);}return own.get(p);};
 const tri=(...t)=>{const [p,q,r]=t.map(e=>e[1]),b=ctx.form.bucket(paint((p[0]+q[0]+r[0])/3,(p[1]+q[1]+r[1])/3));b.i.push(put(b,p),put(b,q),put(b,r));};
 while(i<n||j<k){
  const na=i<n?(i+1<n?A[i+1][0]:A[0][0]+2*Math.PI):Infinity,nb=j<k?(j+1<k?B[j+1][0]:B[0][0]+2*Math.PI):Infinity;
  if(na<=nb){tri(A[i%n],A[(i+1)%n],B[j%k]);i++}else{tri(A[i%n],B[(j+1)%k],B[j%k]);j++}
 }
}
export function frontLoft(ctx){
 const {car,form}=ctx,no=car.no,dir=no===1?1:-1,glazing=noseFinishes(ctx);
 const m=Object.assign(Object.create(ctx.m),{windshield:glazing.windshield,doorPane:glazing.doorWindshield,black:no===1?glazing.fascia:glazing.frame}),nose={...ctx,m};
 const f=chart(no),curtain=paneSelect(no);
 const hole=cutFront(f,no);
 const uCuts=curtain.flatMap(([a,b,c,d,r])=>no===6?[a,b]:[a-r*1.36,a,b,b+r*1.36]);
 const vCuts=curtain.flatMap(([a,b,c,d,r])=>no===6?[c,d]:[c-r*1.45,c,d,d+r*1.45]);
 if(hole){uCuts.push(hole[0],hole[1]);vCuts.push(hole[2],hole[3]);}
 // Real openings for the recessed lamps: outlines from D's fitting layout.
 const ports=apertures(f,no);
 for(const {box} of ports){uCuts.push(box[0],box[1]);vCuts.push(box[2],box[3]);}
 const t0=[0,.24,.48,.67,.81,.933,1.081,1.205,1.257,1.302,1.352,1.388,1.419,1.449,1.475,1.506,1.545,1.565,1.593,1.604,1.634,1.662];
 if(no===1)t0.splice(0,t0.length,...lin(0,PAN.U_IN,20),...lin(PAN.U_IN,PAN.U_OUT,4),...lin(PAN.U_OUT,PAN.U_REAR,44),...lin(PAN.U_REAR,L,8),PAN.U_POST,PAN.U_THIN(1),PAN.U_THIN(-1),...PAN.THIN_TIP.map(x=>PAN.sideU(x,1.535)));
 if(no===6)t0.splice(0,t0.length,...lin(0,GAN.FLAT,24),...lin(GAN.FLAT,GAN.U_REAR,24),...lin(GAN.U_REAR,L,10),...[-.008,-.005,-.002,0,.002].map(d=>GAN.PORTAL.w+d),STEP[2],GAN.U_POST,GAN.U_THIN);
 // Regular infill: the original stations alone left 0.24 m chords whose
 // skewed triangles streaked the white enamel in grazing light.
 const ts=partition(-L,L,[...t0,...t0.map(x=>-x),...uCuts]);
 const TOP=f.top,door=no===6?[-.008,-.005,-.002,0,.002].flatMap(d=>[GAN.PORTAL.top+d,STEP[1]-d]).concat(STEP[0],FRAME_L,GAN.PANE.frame,GAN.PANE.top,GAN.PANE.cap,3.436,3.438,3.4395):[3.255,3.270,3.284,3.290,3.293,3.296];
 const qs=partition(SOLE,TOP,[...(no===6?FOOT6:[]),...lin(SOLE,TOP,64),...lin(EAVES,3.13,16),...door,...vCuts,EAVES,...Object.values(BANDS),.875,.974,1.039,1.121,1.23,1.284,1.325,1.371,1.414,1.455,1.483,1.751,1.793,1.828,1.867,1.891,1.955,2.223,2.41,2.594,2.736,2.866,2.945,3.094,3.15,3.215,3.247,3.318,3.347,3.379,3.408,3.425,3.433,...(no===1?[3.44,3.443]:[])]);
 // The interior liner is a contracted shell, not an offset from every local
 // gasket or paint-normal. A literal 26 mm normal offset at the 4 mm door
 // pressing self-intersected behind the gangway and the upper shoulders.
 const inner=(u,q)=>{
   const p=f(u,q),tip=1-smooth(1.06,L,Math.abs(u));
   return [p[0]-dir*.026*tip,p[1]-.026*smooth(2.73,TOP,q),p[2]*(1-.026/1.426)];
 };
 const points=new Map();
 function point(i,j){
  const id=j*ts.length+i;
  if(!points.has(id)){
   const u=ts[i],q=qs[j],p=f(u,q),n=q>EAVES+1e-6&&!(no===6&&Math.abs(GAN.gateDistance(p[2],p[1]))<.012)?f.roofNormal(u,q):surfNormal(f.raw,u,q),inside=inner(u,q),ni=surfNormal(inner,u,q);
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
 const glazed=new Map();
 for(let j=0;j+1<qs.length;j++)for(let i=0;i+1<ts.length;i++){
  const q=(qs[j]+qs[j+1])*.5,t=(ts[i]+ts[i+1])*.5,mat=where(t,q,no,m);
  if(hole&&t>hole[0]&&t<hole[1]&&q>hole[2]&&q<hole[3])continue;
  if(ports.some(({box:b})=>t>b[0]&&t<b[1]&&q>b[2]&&q<b[3]))continue;
  if(mat){const pane=mat===m.windshield||mat===m.doorPane;glazed.set(j*ts.length+i,pane);cell(mat,i,j);if(!pane)cell(q>1.87?m.gasket:m.dark,i,j,true)}
 }
 // Edge of the glass opening: joins the skin to the liner behind it.
 const jamb=(i,j,i1,j1,g)=>{
  const a=point(i,j),b=point(i1,j1),c=point(...g),u=sub(b.p,a.p),v=sub(a.inside,a.p),n=cross(u,v),w=sub(c.p,a.p),s=n[0]*w[0]+n[1]*w[1]+n[2]*w[2]>0?1:-1;
  form.grid(m.gasket,[0,1],[0,1],(k,t)=>{const e=k?b:a;return t?e.inside:e.p;},s);
 };
 for(const [id,g] of glazed){
  const j=Math.floor(id/ts.length),i=id%ts.length;
  if(i+2<ts.length&&glazed.has(id+1)&&glazed.get(id+1)!==g)jamb(i+1,j,i+1,j+1,g?[i,j]:[i+2,j]);
  if(glazed.has(id+ts.length)&&glazed.get(id+ts.length)!==g)jamb(i,j+1,i+1,j+1,g?[i,j]:[i,j+2]);
 }
 for(const {loop,box:[a,b,c,d]} of ports)surround(ctx,f,no===6?(u,q)=>where(u,q,no,m)||m.white:()=>where((a+b)*.5,c+.001,no,m),loop,
   [...ts.filter(t=>t>a-1e-9&&t<b-1e-9).map(t=>[t,c]),...qs.filter(q=>q>c-1e-9&&q<d-1e-9).map(q=>[b,q]),
    ...ts.filter(t=>t>a+1e-9&&t<b+1e-9).reverse().map(t=>[t,d]),...qs.filter(q=>q>c+1e-9&&q<d+1e-9).reverse().map(q=>[a,q])]);
 const seam=ROOF_TRIM[no];
 const cap=(u,v)=>{const end=f(u,TOP),x=mix(end[0],dir*seam,v),z=end[2]*capEdge(Math.abs(x),no)/capEdge(Math.abs(end[0]),no);
  // The face loft ends a fraction of a millimetre off the roof surface; start there and ease in.
  return[x,crown(x,z,no)+(end[1]-crown(end[0],end[2],no))*(1-v),z]};
 // Shaded from the roof height field on both sides of the joint, so that no fold shows there.
 const slope=(u,v)=>{const [x,,z]=cap(u,v),h=.0012,e=capEdge(Math.abs(x),no)-.004,w=clamp(z,-e,e),gx=(crown(x+h,w,no)-crown(x-h,w,no))/(2*h),gz=(crown(x,w+h,no)-crown(x,w-h,no))/(2*h),k=1/Math.hypot(gx,1,gz);return [-gx*k,k,-gz*k];};
 form.grid(m.white,ts,[0,.12,.5,1],cap,1,null,slope);
 form.grid(m.gasket,ts,[0,1],(t,v)=>add(cap(t,v),[0,-.026,0]),-1);
 if(no===1)curtain.forEach((pane,i)=>paneFrame(nose,f,pane,i?.022:.030,i>0));
 else gateFrames(nose,f,curtain);
 // Lap behind the joint of the white cap and the body roof: two meshes of different pitch meet there.
 // It lies 6 mm in along the normal, so that it cannot come through where the roof is steep.
 const over=(x,t)=>{const z=t*capEdge(Math.abs(x),no)/1.376;return [x,crown(x,z,no),z];},upward=(x,t)=>{const h=.002,q=clamp(t,-1.374,1.374),n=unit(cross(sub(over(x,q+h),over(x,q-h)),sub(over(x+h,q),over(x-h,q))));return n[1]<0?scale(n,-1):n;};
 form.grid(m.white,lin(dir*seam-.03,dir*seam+.03,4),roofZ,(x,t)=>add(over(x,t),scale(upward(x,t),-.006)),-1,null,(x,t)=>scale(upward(x,t),-1));
 if(no===1){
   // Lap behind the eaves joint, where long side sheets meet the finer roof mesh.
   for(const s of [-1,1])form.grid(m.white,lin(7.29,s>0?8.72:8.80,60),[EAVES-.004,EAVES,EAVES+.003],(x,y)=>[x,y,s*(capEdge(x)-.0016-Math.max(0,y-EAVES)*.75)],s);
   // The same behind the two upright joints between face and side sheets, in the paint of each band.
   const rows=partition(SOLE,EAVES,[...Object.values(BANDS),CAB_WHITE[1],...lin(SOLE,EAVES,30)]);
   for(const side of [-1,1])for(let k=1;k<rows.length;k++)form.grid(bandAt((rows[k-1]+rows[k])/2,m,CAB_WHITE[1]),[-.03,0,.03],[rows[k-1],rows[k]],(d,y)=>{const x=(side>0?JOIN_RIGHT:joinX(y))+d;return [x,y,side*(sideAt(x,y)-.0026-.004*smooth(2.70,2.95,y))];},side);
 }
 else{
  // Laps behind the upright joints with the side sheets and along their lower edge.
  const at=(x,y,d)=>[-x,y,(SHAPE(y)-cabNarrow(x,y)-tuck6(x,y)-d)],rows=partition(GAN.hull(HEAD_JOIN[6]),EAVES,[SOLE,...Object.values(BANDS),CAB_WHITE[6],...lin(SOLE,EAVES,30)]);
  for(const side of [-1,1]){
   const put=(x,y,d)=>{const p=at(x,y,d);return [p[0],p[1],side*p[2]];};
   for(let k=1;k<rows.length;k++)form.grid(bandAt((rows[k-1]+rows[k])/2,m,CAB_WHITE[6]),[HEAD_JOIN[6]-.03,HEAD_JOIN[6],HEAD_JOIN[6]+.03],[rows[k-1],rows[k]],(x,y)=>put(x,y,.0026),-side);
   form.grid(m.white,lin(9.10,HEAD_JOIN[6],24),[SOLE-.004,SOLE,SOLE+.004],(x,y)=>put(x,y,.0022),-side);
   // Behind the eaves joint of the white cap and its side sheets.
   form.grid(m.white,lin(8.46,HEAD_JOIN[6],36),[EAVES-.004,EAVES,EAVES+.003],(x,y)=>[-x,y,side*(capEdge(x,6)-.0016-Math.max(0,y-EAVES)*.75)],-side);
  }
 }
 return f;
}
