// Separate measured silhouette controls for the panoramic and gangway ends.
// u is the camera-right face coordinate; q is a station on the side profile,
// i.e. *not* the height of a point after sweeping the brow and livery.
import {mix,clamp,lin,add,scale,spline,smooth,surfNormal,ringXY,unit,sub,cross} from './form.js';
import {cutFront} from './register.js';
import {apertures} from './nose-layout.js';
import {crown,EAVES,SOLE,HEAD_JOIN,ROOF_TRIM,SHAPE,BANDS,bandAt,partition,roofZ} from './profile.js';
export const L=1.68;
const crossZ=spline([[0,0,1],[.84,.84,1],[1.044,1.044,1],[1.162,1.162],[1.258,1.25],[1.361,1.332],[1.433,1.374],[1.559,1.413],[L,1.426,0]]);
const long1=spline([[0,1,0],[.55,.989],[.87,.963],[1.025,.937],[1.186,.882],[1.327,.791],[1.45,.638],[1.544,.428],[L,0,-3.36]]);
const long6=spline([[0,1,0],[.410,.9999,0],[.68,.978],[.94,.921],[1.145,.827],[1.302,.674],[1.465,.486],[1.574,.257],[L,0,-2.86]]);
const y1=spline([[SOLE,.622],[1.12,.887],[1.37,1.111],[1.505,1.232],[1.522,1.235],[1.55,1.238],[1.571,1.244],[1.701,1.285],[1.724,1.309],[1.749,1.353],[1.833,1.545],[1.938,1.775],[1.995,1.895],[2.256,2.22],[2.702,2.686],[2.914,2.905],[2.974,2.968],[EAVES,EAVES,1]]);
const x1=spline([[.622,10.634,1.27],[.745,10.789],[.836,10.894],[.945,10.971],[1.065,11.044],[1.145,11.0575,0],[1.245,11.042],[1.35,11.003],[1.55,10.88],[1.795,10.704],[1.88,10.651],[2.045,10.515],[2.292,10.288],[2.632,9.982],[2.854,9.741],[2.97,9.597],[EAVES,9.493,-1.40]]);
// The A4 side scans show the upper vermilion band starting its long descent
// at the front of the crew side window. It is NOT horizontal up to the nose.
// Longitudinal scan ordinates were first registered to coupling pitch; each
// paint edge then fitted separately so the wide stripe narrows into the face.
const liveryUpper=spline([[0,0,0],[.87,0],[1.06,.005],[1.16,.010],[1.25,.031],[1.35,.091],[1.43,.214],[1.49,.345],[1.54,.490],[1.59,.668],[1.63,.83],[L,1,0]]);
const liveryLower=spline([[0,0,0],[.87,0],[1.06,.012],[1.16,.022],[1.25,.050],[1.35,.128],[1.43,.277],[1.49,.421],[1.54,.563],[1.59,.803],[1.63,.970],[L,1,0]]);
const y6=spline([[SOLE,.744],[.95,.824],[1.035,.921],[1.121,1.034],[1.193,1.136],[1.33,1.331],[1.422,1.467],[1.506,1.558],[1.522,1.562],[1.55,1.566],[1.571,1.57],[1.701,1.611],[1.724,1.639],[1.83,1.805],[1.965,1.96],[2.887,2.898],[2.974,2.982],[EAVES,EAVES,1]]);
const x6=spline([[.744,10.352,.318],[.842,10.387],[1.037,10.43],[1.162,10.478],[1.33,10.499],[1.566,10.52],[1.772,10.525,0],[1.946,10.513],[2.37,10.478],[2.754,10.433],[2.98,10.397],[EAVES,10.38,-.195]]);
const crown1=spline([[EAVES,0,1.40],[3.11,.109],[3.19,.233],[3.26,.376],[3.34,.56],[3.401,.797],[3.434,.997],[3.444,1.19,30]]);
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
 const dir=no===1?1:-1;
 const join=HEAD_JOIN[no],X=no===1?x1:x6,Y=no===1?y1:y6,K=no===1?long1:long6,C=no===1?crown1:crown6;
 function raw(u,q){
   const au=Math.min(L,Math.abs(u)),z=Math.sign(u)*crossZ(au)/1.426,blend=no===1?smooth(.83,L,au):smooth(.92,L,au);
   if(q<=EAVES){
    const seam=no===1?smooth(1.23,1.52,q)*(1-smooth(1.89,2.37,q)):0;
    const livery=seam?mix(liveryLower(au),liveryUpper(au),smooth(1.569,1.701,q)):blend;
    const y=mix(Y(q),q,mix(blend,livery,seam));
    const tipX=X(Y(q)),t=K(au);
    const revet=(no===1?.061:.019)*smooth(1.86,SOLE,q)*Math.sin(t*Math.PI);
    const w=SHAPE(q),mid=SHAPE(y);
    const gap=no===1?mix(.966*mid+.034*w,w,smooth(1.41,1.92,y)+blend*(1-smooth(1.41,1.92,y))):w;
    const p=join+(tipX-join)*t-revet-(no===6?.0038*(1-smooth(-.010,.002,gateDistance(u,q))):0);
    return [dir*p,y,-dir*z*gap];
   }
   const shift=C(Math.min(3.444,q)),w=z*SHAPE(EAVES);
   const p=join+(X(EAVES)-join)*K(au)-shift-(no===6?.0038*(1-smooth(-.010,.002,gateDistance(u,q))):0);
   return [dir*p,mix(EAVES,crown(dir*p,w,no),clamp((q-EAVES)/.399)),-dir*w];
 }
 const f=(u,q,d=0)=>d?add(raw(u,q),scale(surfNormal(raw,u,q),d)):raw(u,q);
 f.dir=dir;f.raw=raw;return f;
}
const panes1=[[-1.005,1.005,1.997,2.91,.020],[-1.67999,-1.057,1.763,2.913,.017],[1.057,1.633,1.763,2.913,.017]];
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
   if(q>=BANDS.brown&&u<1.662)return m.black;
   if(q>=BANDS.brown)return m.warm;
 }else{
   if((q>=1.921&&u<.427)||(q>=2.066&&t<-.41&&u<1.61)||(q>=1.925&&t>.41&&u<1.61))return m.black;
   if(q>=BANDS.brown)return m.warm;
 }
 if(q<=BANDS.thinHigh&&u<(no===1?1.593:1.449))return m.white;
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
 const {car,m,form}=ctx,no=car.no,dir=no===1?1:-1;
 const f=chart(no),curtain=paneSelect(no);
 const hole=cutFront(f,no);
 const uCuts=curtain.flatMap(([a,b,c,d,r])=>[a-r*1.36,a,b,b+r*1.36]);
 const vCuts=curtain.flatMap(([a,b,c,d,r])=>[c-r*1.45,c,d,d+r*1.45]);
 uCuts.push(hole[0],hole[1]);vCuts.push(hole[2],hole[3]);
 // Real openings for the recessed lamps: outlines from D's fitting layout.
 const ports=apertures(f,no);
 for(const {box} of ports){uCuts.push(box[0],box[1]);vCuts.push(box[2],box[3]);}
 const t0=[0,.24,.48,.67,.81,.933,1.081,1.205,1.257,1.302,1.352,1.388,1.419,1.449,1.475,1.506,1.545,1.565,1.593,1.604,1.634,1.662];
 if(no===6)t0.push(.0032,.361,.383,.397,.406,.409,.412,.415,.427,.46,.607,1.61);
 // Regular infill: the original stations alone left 0.24 m chords whose
 // skewed triangles streaked the white enamel in grazing light.
 const ts=partition(-L,L,[...lin(-L,L,72),...t0,...t0.map(x=>-x),...uCuts]);
 const qs=partition(SOLE,3.444,[...lin(SOLE,3.444,64),...vCuts,EAVES,...Object.values(BANDS),.875,.974,1.039,1.083,1.121,1.193,1.23,1.284,1.325,1.371,1.414,1.455,1.483,1.751,1.793,1.828,1.867,1.891,1.921,1.925,1.955,2.066,2.223,2.41,2.594,2.736,2.866,2.945,3.094,3.15,3.215,3.247,3.255,3.270,3.284,3.290,3.293,3.296,3.318,3.347,3.379,3.408,3.425,3.433,3.44,3.443]);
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
   const u=ts[i],q=qs[j],p=f(u,q),n=surfNormal(f.raw,u,q),inside=inner(u,q),ni=surfNormal(inner,u,q);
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
 const cap=(u,v)=>{const end=f(u,3.444),x=mix(end[0],dir*seam,v);return[x,crown(x,end[2],no),end[2]]};
 form.grid(m.white,ts,[0,.12,.5,1],cap);
 form.grid(m.gasket,ts,[0,1],(t,v)=>add(cap(t,v),[0,-.026,0]),-1);
 for(const pane of curtain)paneRim(ctx,f,pane);
 if(no===1){
   // Real centre windscreen joint: narrow seal follows both cambers rather
   // than a structural post that would obstruct the panorama from inside.
   const seal=lin(panes1[0][2]+.001,panes1[0][3]-.001,27).map(q=>f(0,q,.0005));
   form.pipe(m.black,seal,.0036,6);
 }
 return f;
}
