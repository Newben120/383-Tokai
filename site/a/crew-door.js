/** Crew door of the two leading cars, Phase 2.1.
 * Read from the Kuro383-2 broadside (2024-01-16, 165 px/m at the side sheet) and
 * checked on A101 for the Nagoya car: a round-cornered plug leaf in a wide black
 * seal, grab bars that stand against vertical pockets (not proud arched rails),
 * a tear-drop finger recess, key escutcheon and a narrow kick step.
 * Pocket and seal depths are estimates; outlines are within about 1 cm.
 */
import {clamp,lin,mix,ringXY} from './form.js';
import {bandAt,CAB_WHITE,BANDS,SECTION,partition} from './profile.js';
export const CREW={seal:.256,leaf:.220,y0:1.126,y1:2.873,r:.105,ri:.082,gap:.013,bar:.2685,pocket:[.281,.331],p0:1.337,p1:2.541};
const Y=(CREW.y0+CREW.y1)/2,H=CREW.y1-CREW.y0;
export const crewHoles=x=>[{x,y:Y,w:2*CREW.seal,h:H},...[-1,1].map(s=>({x:x+s*(CREW.pocket[0]+CREW.pocket[1])/2,y:(CREW.p0+CREW.p1)/2,w:CREW.pocket[1]-CREW.pocket[0],h:CREW.p1-CREW.p0}))];
// Finger recess: dark and deep round the handle, running out shallow in the colours of the livery
// towards the lock (A2 square on; A7, A8, A205 in sunlight).
const DEEP=1.735;
// Its outline, as the amount it takes out of the leaf at each height.
const DISH=[[1.591,0],[1.594,.022],[1.603,.044],[1.625,.066],[1.665,.088],[1.715,.112],[1.765,.130],[1.802,.136],[1.835,.128],[1.856,.108],[1.869,.080],[1.8729,.050],[1.873,0]];
const dish=y=>{if(y<=DISH[0][0]||y>=DISH.at(-1)[0])return 0;let i=0;while(y>DISH[i+1][0])i++;return mix(DISH[i][1],DISH[i+1][1],(y-DISH[i][0])/(DISH[i+1][0]-DISH[i][0]));};
const round=(y,lo,hi,half,r)=>{const d=Math.max(lo+r-y,y-hi+r,0);return half-r+Math.sqrt(Math.max(0,r*r-d*d));};
const dim=(mat,m)=>mat===m.white?m.pocketWhite:mat===m.orange?m.pocketOrange:m.pocketWarm;
/** Skin between a square sheet opening and the round-cornered fitting in it. */
export function roundCorners(form,paint,s,side,x0,x1,y0,y1,R){
 for(const [sx,sy] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
  const px=sx>0?x1:x0,py=sy>0?y1:y0,cx=px-sx*R,cy=py-sy*R,h=1e-3,p=s(px,py-h),q=s(px,py+h),a=s(px-h,py),b=s(px+h,py),w=-sx*sy;
  // Same shading as the sheet round it, which leans both ways towards the nose.
  const dx=(b[2]-a[2])/(b[0]-a[0]),dz=(q[2]-p[2])/(2*h)-dx*(q[0]-p[0])/(2*h),k=1/Math.hypot(1,dz,dx);
  const arc=t=>{const a=t*Math.PI/2;return [cx+sx*R*Math.cos(a),cy+sy*R*Math.sin(a)];};
  form.grid(paint(py-sy*R*.4),lin(0,1,6),lin(0,1,10),(k,t)=>{const [a,b]=arc(t);return s(mix(px,a,k),mix(py,b,k));},side*w,null,()=>[-dx*k*w,-dz*k*w,k*w]);
 }
}
export function crewDoor(ctx,s,side,pane,direction,glass){
 const {form,m,detail,marks,car}=ctx,{x}=pane,C=CREW,cab=CAB_WHITE[car.no],paint=y=>bandAt(y,m,cab),back=-direction;
 const bands=[...Object.values(BANDS),cab,...SECTION],leaf=(a,y,d=0)=>s(a,y,d-.007);
 const N=(a,y)=>{const h=1e-3,p=s(a,y-h),q=s(a,y+h),dz=(q[2]-p[2])/(2*h),k=1/Math.hypot(1,dz);return [0,-dz*k,k];};
 // Leaf: rows between paint edges; the rounded ends and the finger recess are
 // part of its outline, so nothing overlaps the seal.
 const lo=C.y0+C.gap,hi=C.y1-C.gap,w0=pane.x-pane.w/2,w1=pane.x+pane.w/2,wy0=pane.y-pane.h/2,wy1=pane.y+pane.h/2;
 const ys=partition(lo,hi,[...bands,wy0,wy1,...DISH.map(d=>d[0]),...lin(lo,lo+C.ri,9),...lin(hi-C.ri,hi,9)]);
 const edge=(sgn,y)=>x+sgn*(round(y,lo,hi,C.leaf,C.ri)-(sgn===back?dish(y):0));
 for(let j=1;j<ys.length;j++){
  const y0=ys[j-1],y1=ys[j],y=(y0+y1)/2,rows=[y0,y1],hole=y>wy0&&y<wy1;
  const span=(L,R)=>form.grid(paint(y),[0,1],rows,(t,v)=>leaf(mix(L(v),R(v),t),v),side,null,(t,v)=>N(x,v));
  if(hole){span(v=>edge(-1,v),()=>w0);span(()=>w1,v=>edge(1,v));}else span(v=>edge(-1,v),v=>edge(1,v));
 }
 // Inside lining: flat, but never outside the skin where the cab is drawn in.
 const inside=(a,y,q=0)=>[a,y,side*(Math.min(1.329,Math.abs(s(a,y,-.042)[2]))-q)];
 for(const [a,b,c,d] of [[-C.seal,C.seal,C.y0,wy0],[-C.seal,C.seal,wy1,C.y1],[-C.seal,w0-x,wy0,wy1],[w1-x,C.seal,wy0,wy1]])form.patch(m.inner,inside,x+a,x+b,c,d,0,-side,2,Math.max(1,Math.ceil((d-c)/.12)));
 roundCorners(form,paint,s,side,x-C.seal,x+C.seal,C.y0,C.y1,C.r);
 roundCorners(form,paint,leaf,side,w0,w1,wy0,wy1,.060);
 // Wide black seal in a stepped gap.
 const ring=(half,yl,yh,r,d)=>{const out=[];for(const [a,y] of ringXY(0,0,2*half,yh-yl,r,9))out.push([a,y]);
  // straight sides need intermediate stations: the section is curved
  const full=[];for(let i=0;i<out.length;i++){const p=out[i],q=out[(i+1)%out.length],n=Math.abs(q[1]-p[1])>.3?18:1;for(let j=0;j<n;j++)full.push([mix(p[0],q[0],j/n),mix(p[1],q[1],j/n)]);}
  return full.map(([a,y])=>s(x+a,y+(yl+yh)/2,d));};
 // On the gangway car the seal is grey, with one dark line, where the livery is light (A205, A3).
 const seal=(mat,a,b,q)=>{
  if(car.no!==6)return form.link(mat,a,b,side);
  const n=a.length,low=i=>a[i%n][1]<1.545&&q<.030&&q!==.008,cut=a.findIndex((_,i)=>low(i)!==low((i+n-1)%n));if(cut<0)return form.link(mat,a,b,side);
  let i=cut;while(i<cut+n){let j=i;while(j<cut+n&&low(j)===low(i))j++;const ks=lin(i,j,j-i);form.grid(low(i)?m.sealPale:mat,ks,[0,1],(k,t)=>(t?b:a)[k%n],side);i=j;}
 };
 const g=C.gap,steps=[[0,0,0],[.002,.0,-.004,m.black],[.008,.0,.0025,m.rubber],[.019,.0,.0015,m.rubber],[.025,.0,-.016,m.black],[C.seal-C.leaf+.002,.0,-.018,m.black],[C.seal-C.leaf,.0,-.007,m.black]];
 let prev=null;for(const [q,,d,mat] of steps){const k=q/(C.seal-C.leaf),next=ring(C.seal-q,C.y0+g*k,C.y1-g*k,mix(C.r,C.ri,Math.min(1,k)),d);if(prev)seal(mat,prev,next,q);prev=next;}
 // Finger recess: floor and rim.
 {
  const rows=partition(DISH[0][0],DISH.at(-1)[0],[...bands,...DISH.map(d=>d[0]),DEEP,...lin(DISH[0][0],DISH.at(-1)[0],24)]),rim=x+back*C.leaf,depth=v=>-mix(.004,.019,clamp((v-1.70)/.06));
  for(let j=1;j<rows.length;j++){
   const y=(rows[j-1]+rows[j])/2,mat=y>DEEP?dim(paint(y),m):paint(y),r=[rows[j-1],rows[j]];
   form.grid(mat,[0,1],r,(t,v)=>leaf(mix(rim-back*dish(v),rim,t),v,depth(v)*Math.min(1,t*4)),side*back,null,(t,v)=>N(x,v).map(q=>q*back));
  }
 }
 const hx=x+back*(C.leaf-.030),hy=1.812;
 detail.slab(m.chrome,s,x+back*C.leaf,1.810,.044,.092,.008,-.012,.006,.003,4,side);
 detail.pipe(m.chrome,[s(x+back*(C.leaf-.012),hy,.004),s(hx,hy,.010),s(x+back*(C.leaf-.090),hy,.007),s(x+back*(C.leaf-.096),hy,.001)],[.0085,.0085,.0070,.0045],9);
 detail.pipe(m.gasket,[s(x+back*(C.leaf+.002),hy,.004),s(x+back*(C.leaf+.002),hy,.0078)],.0075,12);
 {const kx=x+back*(C.leaf-.010),ky=1.639;detail.pipe(m.chrome,[s(kx,ky,-.012),s(kx,ky,-.004)],.0125,14);detail.pipe(m.chrome,[s(kx,ky-.012,-.010),s(kx,ky-.012,-.0045)],.011,12);detail.pipe(m.chrome,[s(kx,ky+.012,-.010),s(kx,ky+.012,-.0045)],.011,12);detail.slab(m.gasket,s,kx,ky,.005,.017,.002,-.005,-.0032,.0005,2,side);}
 // Grab bars standing in front of vertical pockets that keep the livery colours.
 for(const e of [-1,1]){
  const a=x+e*C.pocket[0],b=x+e*C.pocket[1],l=Math.min(a,b),r=Math.max(a,b),D=-.046;
  const rows=partition(C.p0,C.p1,bands.filter(y=>y>C.p0&&y<C.p1));
  for(let j=1;j<rows.length;j++){
   const v=[rows[j-1],rows[j]],mat=dim(paint((v[0]+v[1])/2),m);
   form.grid(mat,[l,r],v,(u,y)=>s(u,y,D),side);
   form.grid(mat,[0,1],v,(t,y)=>s(l,y,D*t),side);form.grid(mat,[0,1],v,(t,y)=>s(r,y,D*t),-side);
  }
  for(const [y,sg] of [[C.p0,-1],[C.p1,1]])form.grid(dim(paint(y-sg*.002),m),[l,r],[0,1],(u,t)=>s(u,y,D*t),side*sg);
  const bx=x+e*C.bar,run=lin(C.p0+.004,C.p1-.004,16);
  form.pipe(m.grab,run.map((y,i)=>s(bx,y,i===0||i===16?.004:.010)),.0105,10);
  for(const y of [C.p0+.010,C.p1-.010])detail.pipe(m.grab,[s(bx,y,.010),s(bx+e*.016,y,-.010)],.0075,7);
 }
 // Kick step under the leaf.
 form.slab(m.white,s,x,1.108,.312,.030,.004,.0,.022,.003,2,side);
 form.patch(m.gasket,s,x-.152,x+.152,1.0895,1.0925,.0035,side);
 glass(form,{...m,glass:m.crewGlass},(a,y,q=0)=>leaf(a,y,q),side,pane,{r:.052,half:.015,back:1.328,thick:true,round:.060});
 const plane=Math.abs(leaf(pane.x,pane.y+pane.h/2)[2])-.005-.012+.0016;
 marks.crew(form,s,side,x,{x:pane.x,at:(a,y)=>[a,y,plane*side]});
}
