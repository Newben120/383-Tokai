/**
 * Agent D, Phase2.1. Lamp modules and wiper geometry conform to B/C's new
 * face chart; all shape dimensions in metres. An opening MUST be cut into
 * both the exterior/inside skins by its producer before installation.
 * No duplication of the old Phase1 light/wiper meshes.
 */
import {frame,lin,mix,clamp,smooth,ringXY,oval,add,sub,scale,dot,cross,unit,surfNormal} from './form.js';
import {noseFinishes,updateNoseLights} from '../d/nose-materials.js';
export {noseFinishes,updateNoseLights};
function column(f,u,q){
 const a=scale(sub(f(u+.0001,q,0),f(u-.0001,q,0)),5000);
 const b=scale(sub(f(u,q+.0001,0),f(u,q-.0001,0)),5000);
 const X=unit(a),Y=unit(sub(b,scale(X,dot(X,b))));
 const aa=dot(X,a),ab=dot(X,b),bb=dot(Y,b);
 if(aa<.04||bb<.04)throw Error('P21 nose fitting chart singular at '+u+'/'+q);
 return {aa,ab,bb,X,Y};
}
/** Metric local frame: x,y in metres tangent to the surface, z follows an
 * actual surface normal (not body X). Uses projected first derivatives to
 * place nominal lamp apertures on curved faces without mirror transforms.
 */
export function metricFace(f,u,q,upright=false) {
 if(f.place){
  // (u,q) are metres here: camera-right and height above rail.
  const F=(s,y,d=0)=>f(...f.place(s,y),d);
  if(upright){
   // Sides stay vertical when seen from ahead (roof lamps). 'level': top and bottom
   // edges stay horizontal as well, as on the panoramic car (A9 head-on).
   if(upright==='level'){
    const h=1e-3,X=scale(sub(F(u+h,q),F(u-h,q)),500),Y=scale(sub(F(u,q+h),F(u,q-h)),500),w=Math.hypot(...X),l=Math.hypot(...Y);
    const chart=(x,y)=>f.place(u+x/w,q+y/l),map=(x,y,z=0)=>f(...chart(x,y),z);map.chart=chart;return map;
   }
   const h=1e-3,ts=scale(sub(F(u+h,q),F(u-h,q)),500),ty=scale(sub(F(u,q+h),F(u,q-h)),500),Y=unit(ty),k=dot(ts,Y),w=Math.sqrt(dot(ts,ts)-k*k),l=Math.sqrt(dot(ty,ty));
   const chart=(x,y)=>f.place(u+x/w,q+(y-x/w*k)/l),map=(x,y,z=0)=>f(...chart(x,y),z);map.chart=chart;return map;
  }
  const {aa,ab,bb}=column(F,u,q);
  const chart=(x,y)=>{const dq=y/bb;return f.place(u+(x-ab*dq)/aa,q+dq);};
  const map=(x,y,z=0)=>f(...chart(x,y),z);
  map.chart=chart;return map;
 }
 const {aa,ab,bb}=column(f,u,q);
 const chart=(x,y)=>{
   const dq=y/bb;return [u+(x-ab*dq)/aa,q+dq];
 };
 const map=(x,y,z=0)=>{const [a,b]=chart(x,y);return f(a,b,z)};
 map.chart=chart;return map;
}
function roundRing(s,pad=0,n=8) {
 const w=s.w+2*pad,h=s.h+2*pad,r=Math.max(.001,(s.corner??.018)+pad);
 let a=s.shape==='ellipse'?oval(0,0,w,h,Math.max(48,n*8)):ringXY(0,0,w,h,r,n);
 if(s.bottomWidth&&s.bottomWidth!==s.w){
  const b=(s.bottomWidth+2*pad)/w;
  // `rake`: only the outboard edge slopes (A101 housings), otherwise both.
  a=a.map(([x,y])=>[s.rake&&x*s.rake<0?x:x*mix(s.rake?2*b-1:b,1,clamp(.5+y/h)),y]);
 }
 // Long straight sides follow the curved skin and give the shell stitching enough points.
 if(s.dense)a=a.flatMap((p,i)=>{const q=a[(i+1)%a.length],n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/s.dense));return lin(0,1,n).slice(0,-1).map(t=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]);});
 return a;
}
/** Shared exact outline for body cutters. The clear unit's base coincides
 * with this loop; the bevel extends only <=2 mm beyond the cut line.
 * Returned array is ordered CCW on the face, [u,q] pairs.
 */
export function opening(f,s){
 const at=metricFace(f,s.u,s.q,s.upright);
 return roundRing(s,s.pad||0).map(([x,y])=>at.chart(x,y));
}
export function lowerHole(l){
 const r=l.r;
 return {...l,shape:'ellipse',w:2*(r+.009),h:2*((l.ry??r)+.009),pad:0};
}
const ringAt=(at,s,z,pad=0)=>roundRing(s,pad).map(([x,y])=>at(x,y,z));
function ellipseAt(at,r,ry,k,z,n=48,twist=0){
 const p=[];
 for(let i=0;i<n;i++){
 const t=i*2*Math.PI/n,c=Math.cos(t),s=Math.sin(t);
 // The segmented optical reflector is rotational but with a gentle molded
 // relief. This is not the exact internal lens prescription (not available).
 const d=z+twist*(.48*Math.cos(4*t)+.28*Math.cos(8*t+.2)+.24*Math.cos(12*t+.1));
 p.push(at(r*k*c,ry*k*s,d));
 }return p;
}
function fillEllipse(form,mat,at,r,ry,z,k=1,n=48){
 const loop=ellipseAt(at,r,ry,k,z,n);
 return form.fill(mat,loop,1,loop.map((_,i)=>{const t=i*2*Math.PI/n;return [.5+.5*Math.cos(t),.5+.5*Math.sin(t)]}));
}
/** A tessellated round-corner sheet, not a fan across a compound nose. */
export function roundSheet(form,mat,at,s,z,uv=true,n=24){
 if(s.shape==='ellipse')return fillEllipse(form,mat,at,s.w/2,s.h/2,z);
 const h=s.h/2,w=s.w/2,rad=Math.min(h-.0001,w-.0001,s.corner??.018);
 const arc=s.arc??8,ys=[...new Set([...lin(-h,h,s.rows??Math.max(10,n/2)),...lin(-h,-h+rad,arc),...lin(h-rad,h,arc)])].sort((a,b)=>a-b);
 const width=(x,y)=>{
   const p=Math.max(0,Math.abs(y)-h+rad),b=s.bottomWidth?s.bottomWidth/s.w:1;
   const k=s.rake?(x*s.rake<0?1:2*b-1):b;
   return x*(w-rad+Math.sqrt(Math.max(0,rad*rad-p*p)))*mix(k,1,.5+y/s.h);
 };
 form.grid(mat,lin(-1,1,n),ys,(x,y)=>at(width(x,y),y,z),1,
   uv?(x,y)=>[clamp(.5+width(x,y)/s.w),clamp(.5+y/s.h)]:null);
}
function rectangularCavity(form,m,at,s,{depth=.045,bezel=true,base=0}={}){
 const outer=ringAt(at,s,base-.001),lips=ringAt(at,s,base+.0016,.0018),
  ledge=ringAt(at,s,base-.0045,-.003),inward=ringAt(at,s,base-depth,-.0065);
 form.link(bezel?m.rim:m.graphite,outer,lips);
 form.link(m.gasket,lips,ledge);
 form.link(m.inner,ledge,inward,1,true);
 const back={...s,w:s.w-.013,h:s.h-.013,corner:Math.max(.002,(s.corner??.018)-.0065),
 bottomWidth:s.bottomWidth?s.bottomWidth-.013:undefined};
 roundSheet(form,m.inner,at,back,base-depth-.002,false,16);
}
/** Lamp well of the gangway nose: straight sides run back from the opening to two
 * plates square to the track; the outboard one stands further back. */
function deepWell(form,m,at,p){
 const lip=ringAt(at,p,-.001),edge=ringAt(at,p,.0012,.0022),seat=ringAt(at,p,-.0035,-.0045),dir=Math.sign(at(0,0,1)[0]-at(0,0,0)[0]);
 form.link(m.gasket,lip,edge);form.link(m.gasket,edge,seat);
 const far=q=>dir*p.plates[Math.abs(q[2])>Math.abs(p.split)?1:0];
 form.link(m.inner,seat,seat.map(q=>[far(q),q[1],q[2]]),1,true);
 const side=Math.sign(p.u),Z=[.590,Math.abs(p.split),1.095],Y=[p.q-p.h*.5-.012,p.q+p.h*.5+.012],n=64;
 p.lamps.forEach((l,i)=>{
  // Face plate with the lamp set in it: outline and hole share the same rays.
  const x=dir*p.plates[i],hole=[],edge=[];
  for(let k=0;k<n;k++){
   const t=k/n*2*Math.PI,c=Math.cos(t),v=Math.sin(t),z0=Z[i]-l.u,z1=Z[i+1]-l.u,y0=Y[0]-l.q,y1=Y[1]-l.q;
   const reach=Math.min(c>1e-9?z1/c:c<-1e-9?z0/c:9,v>1e-9?y1/v:v<-1e-9?y0/v:9);
   hole.push([x,l.q+(l.r+.0085)*v,side*(l.u+(l.r+.0085)*c)]);edge.push([x,l.q+reach*v,side*(l.u+reach*c)]);
  }
  form.link(i?m.inner:m.carrier,edge,hole,-side*dir);
 });
 for(const w of [-1,1])form.grid(m.carrier,p.plates.map(v=>dir*v),Y,(x,y)=>[x,y,p.split],w);
 // Thrown light: a warm patch on the wall next to the head lamp, a halo on both plates.
 const [a,b]=p.lamps,uv=(x,y)=>[x,y],inner=Math.min(...seat.map(q=>Math.abs(q[2])));
 form.grid(m.headSpill,[0,.5,1],[0,.5,1],(s,t)=>[dir*mix(p.plates[0]+.004,p.plates[0]+.112,s),a.q+(t-.5)*.120,side*(inner+.0012)],1,uv);
 for(const [mat,l,x,k] of [[m.headSpill,a,p.plates[0],1.22],[m.tailSpill,b,p.plates[1],1.62]])form.grid(mat,lin(0,1,8),lin(0,1,8),(s,t)=>{const z=clamp(l.u+(s*2-1)*l.r*k,Math.max(inner+.002,l===b?Math.abs(p.split)+.001:0),l===a?Math.abs(p.split)-.001:9);return [dir*(x+.0008),l.q+(t*2-1)*l.r*k,side*z];},1,uv);
}
/** Roof lamp of the gangway nose: a rectangular sealed beam that stands square to
 * the track 9 cm behind the opening (parallax between A101 and A6). */
/** Upper lamp of the gangway end: beam unit in a dark well close behind the cover. */
function sealedBeam(ctx,f,at,p){
 const {form,detail}=ctx,m=noseFinishes(ctx),{w,h,x}=p.beam,dir=f.dir;
 const lip=ringAt(at,p,-.001),edge=ringAt(at,p,.0012,.0022),seat=ringAt(at,p,-.0035,-.0045),far=dir*(x-.030);
 form.link(m.gasket,lip,edge);form.link(m.gasket,edge,seat);
 form.link(m.inner,seat,seat.map(q=>[Math.min(Math.abs(q[0]),Math.abs(far))*dir,q[1],q[2]]),1,true);
 // The lit lens throws one small streak on each side wall, at mid height (A8, A102).
 for(const s of [-1,1]){
  // The side walls lean with the opening: their line is taken between its upper and lower corner.
  const end=k=>seat.filter(q=>(q[1]-p.q)*k>0).reduce((a,q)=>s*Math.abs(q[2])>s*Math.abs(a[2])?q:a),A=end(-1),B=end(1);
  const at=y=>Math.abs(mix(A[2],B[2],(y-A[1])/(B[1]-A[1])))-s*.0018;
  form.grid(m.headSpill,[0,.5,1],[0,.5,1],(a,b)=>{const y=p.q+(b-.5)*.056;return [dir*mix(x-.002,x+.062,a),y,-dir*Math.sign(p.u)*at(y)];},1,(a,b)=>[a,b]);
 }
 beamUnit(ctx,p,dir);
 const top={...p,w:p.w-.010,h:p.h-.010,corner:Math.max(.005,(p.corner??.018)-.005)};
 roundSheet(form,m.lampGlass,at,top,.0014,true,22);
}
/** Panoramic end: the bowl stands about 0.3 m back at the end of a satin metal box. Box and
 * bowl run into each other without a rim or lens pattern: an oblique view meets one soft
 * silver-brown surface (A7, A8, A9 unlit), and lit it glows amber beside the hot spot. */
function boxedBeam(ctx,f,at,p){
 const {form}=ctx,m=noseFinishes(ctx),{x}=p.beam,dir=f.dir;
 const lip=ringAt(at,p,-.001,.0040),edge=ringAt(at,p,.0012,.0062),seat=ringAt(at,p,-.0030,-.0035);
 const line=ringAt(at,p,-.0014,.0004);
 form.link(m.gasket,lip,edge);form.link(m.gasket,edge,line);form.link(m.upperWell,line,seat);
 const far=k=>seat.map(q=>[mix(q[0],dir*x,k),q[1],q[2]]);
 // The last part draws in from the opening's outline to the barrel shape of the bowl.
 const {w,h}=p.beam,cy=p.q+(p.beam.drop??0),cz=-dir*p.u,bowl=q=>{const a=(q[2]-cz)/w,b=(q[1]-cy)/h,e=Math.pow(Math.abs(a)**5+Math.abs(b)**5,-.2);return [dir*(x+.006),cy+b*e*(h/2-.0055),cz+a*e*(w/2-.0055)];};
 let prev=seat;for(const k of [.12,.4,.62]){const next=far(k);form.link(m.upperWell,prev,next,1,true);prev=next;}
 const from=prev,to=seat.map(bowl);for(const k of [.35,.7,1]){const t=1-(1-k)**1.8,next=from.map((q,i)=>[mix(q[0],to[i][0],k),mix(q[1],to[i][1],t),mix(q[2],to[i][2],t)]);form.link(m.upperWell,prev,next,1,true);prev=next;}
 beamUnit(ctx,p,dir,.010);
 roundSheet(form,m.lampGlass,at,{...p,w:p.w-.008,h:p.h-.008,corner:Math.max(.005,(p.corner??.018)-.004)},.0010,true,22);
}
function beamUnit(ctx,p,dir,lift=0){
 const {form,detail}=ctx,m=noseFinishes(ctx),{w,h}=p.beam,x=p.beam.x+lift;
 const o=frame([dir*x,p.q+(p.beam.drop??0),-dir*p.u],[0,0,-dir],[0,1,0],[dir,0,0]);
 // One-piece bowl: barrel-sided rectangle at the rim, round at the bulb, so it reads
 // as a single lamp facing down the track (A7, A205, A6 close views).
 const N=64,turn=lin(0,2*Math.PI,N),at2=(k,t,z,d=0)=>{
  const n=mix(2,5,k**5),c=Math.cos(t),v=Math.sin(t),e=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(v),n),-1/n)*k;
  return o((w/2+d)*e*c,(h/2+d)*e*v,z);
 },ring=(z,d=0)=>turn.slice(0,-1).map(t=>at2(1,t,z,d)),bowl=(k,t)=>at2(k,t,-.004-.036*(1-k*k),-.0055);
 if(!p.beam.box)roundSheet(form,m.inner,o,{w:w+.10,h:h+.10,corner:.01},-.042,false,8);
 const plain=p.beam.box;
 if(!plain){form.link(m.graphite,ring(-.042),ring(-.002),1,true);form.link(m.rimMetal,ring(-.002),ring(.002,-.0035),1,true);form.link(m.rimMetal,ring(.002,-.0035),ring(-.004,-.0055),1,true);}
 form.grid(m.upperMirror,turn,lin(.05,1,14),(t,k)=>bowl(k,t),-1,null,(t,k)=>{
  const h=1e-3,K=Math.min(k,1-h),A=sub(bowl(K+h,t),bowl(K-h,t)),B=sub(bowl(K,t+h),bowl(K,t-h));let q=unit(cross(A,B));return dot(q,[dir,0,0])>0?scale(q,-1):q;
 });
 form.fill(m.upperMirror,turn.slice(0,-1).map(t=>bowl(.05,t)));
 if(!plain)detail.pipe(m.screw,[o(0,0,-.040),o(0,0,-.024)],.010,16);detail.pipe(m.upperFilament,[o(0,0,-.024),o(0,0,-.013)],.011,16,true);
 const lens={w:w-.011,h:h-.011,corner:.040};
 if(!plain)roundSheet(form,m.lampGlass,(a,b,z)=>o(a,b,z+.007*(1-(2*a/w)**2)*(1-(2*b/h)**2)),lens,.0005,true,20);
 // Moulded prism ribs of the lens: vertical columns and three cross bars.
 if(!plain)for(let i=-4;i<=4;i++)detail.pipe(m.lampGlass,lin(-1,1,6).map(t=>o(i*w*.104,t*h*.43,.0025+.006*(1-t*t)*(1-(i*.2)**2))),.0011,4);
 if(!plain)for(const v of [-.24,0,.24])detail.pipe(m.lampGlass,lin(-1,1,8).map(t=>o(t*w*.45,v*h,.0025+.006*(1-t*t)*(1-4*v*v))),.0011,4);
 roundSheet(form,m.upperExit,o,{w:w-.016,h:h-.016,corner:.038},.0092,true,16);
}
function bulb(ctx,at,r,ry,kind,z,depth,clear=false,plain=false){
 const {form,detail}=ctx, m=noseFinishes(ctx),tail=kind==='tail',upper=kind==='upper';
 // Gasket, machined edge, reflector dish, separate filament volume, and
 // transparent lens. The shell/chamber behind this loop must have real depth.
 const g=tail?(clear?m.clearTail:m.redMirror):upper?m.upperMirror:m.mirror;
 let prev=ellipseAt(at,r+.009,ry+.009,1,z-.002);
 for(const [a,b,d,mt] of [
  [r+.008,ry+.008,z+.0018,m.graphite],
  [r+.0035,ry+.0035,z+.0022,m.rim],
  [r+.0012,ry+.0012,z-.0018,tail?m.gasket:m.rimMetal],
  [r*.967,ry*.967,z-.004,tail?m.rim:m.rimMetal]
 ]){const p=ellipseAt(at,a,b,1,d);form.link(mt,prev,p,1,true);prev=p;}
 for(let i=0;i<9;i++){
   const k=1-(i+1)*.0965, dr=depth*(1-k*k)*.85;
   const p=ellipseAt(at,r*.967,ry*.967,k,z-.004-dr,48,(.00025+.0010*(1-k))*Math.sin(Math.PI*k));
   form.link(g,prev,p,1,true);prev=p;
 }
 form.fill(g,prev);
 if(clear){
  // Panoramic nose: a small drum lens stands deep inside each clear reflector. Seen
  // obliquely it drifts to the near upper side of the lamp (A5 by night, A9).
  const cup=tail?m.redCup:m.drumLens,R=r*.47,Y=ry*.47,z0=z-depth*.92,z1=z-depth*.70;
  let ring=ellipseAt(at,R,Y,1,z0);
  for(const [k,d,mt] of [[1,z1,tail?cup:m.graphite],[.955,z1+.0022,m.graphite],[.90,z1+.0030,cup],[.7,z1+.0056,cup],[.4,z1+.0074,cup]]){const next=ellipseAt(at,R,Y,k,d);form.link(mt,ring,next,1,true);ring=next;}
  form.fill(cup,ring);
  if(tail)for(let i=-5;i<=5;i++){const y=i*Y*.165,w=R*Math.sqrt(Math.max(0,.80-(i*.165)**2)),lift=x=>z1+.0084*(1-.6*((x/R)**2+(y/Y)**2));
   detail.pipe(cup,lin(-1,1,8).map(t=>at(t*w,y,lift(t*w))),.0011,4,false);}
 }
 const pin=tail?g:upper?m.upperFilament:m.filament;
 if(!tail&&!clear){
  // Short centred bulb neck. Disc diameter is much smaller than the lamp.
  let c=at(0,0,z-depth*.81),end=at(0,0,z-depth*.52);
  detail.pipe(m.screw,[c,end],r*.077,12);
  detail.pipe(pin,[end,at(0,0,z-depth*.30)],r*.102,16,true);
  // Metallic supports reflected in the bowl: bounded dark wires rather than
  // arbitrary bright decorations on the exterior glass.
  for(const s of [-1,1])detail.pipe(m.rimMetal,[at(s*r*.075,-r*.13,z-depth*.48),at(s*r*.049,r*.020,z-depth*.31)],.0012,5);
 }
 // Refracting curved surface, independent of the reflector. Tail lens
 // has absorption in the deep red family instead of a neutral mirror.
 let lens=tail&&!clear?m.redLens:m.lampGlass,first=ellipseAt(at,r*.946,ry*.946,1,z-.0005);
 for(const k of [.86,.68,.47,.24]){
   const next=ellipseAt(at,r*.946,ry*.946,k,z+.0026*(1-k*k));
   form.link(lens,first,next,1,true);first=next;
 }
 form.fill(lens,first);
 // Tiny optical flutes are actual tilted strips at a radius of >5 mm,
 // not a printed photograph or opaque flat disk superimposed on the lens.
 if(!plain)for(let i=-4;i<=4;i++){
   const x=r*i*.19,span=ry*Math.sqrt(Math.max(.0,.835-(i*.19)**2));
   if(span<.006)continue;
   const atline=t=>at(x,t*span,z+.0013-.0012*t*t);
   // Shallow ridges catch the real environment. Their thickness is estimated.
   detail.pipe(lens,lin(-1,1,8).map(atline),r*.0062,4,false);
 }
 const exit=tail?m.tailExit:upper?m.upperExit:m.headExit;
 fillEllipse(form,exit,at,r*.94,ry*.94,z+.0032);
}
/** Gently articulate the two support arms of the pantograph wiper. All spans
 * follow the window manifold and maintain the blade against the glass.
 */
function wiper(ctx,f,s){
 const m=noseFinishes(ctx),{form,detail}=ctx;
 const {pivot,blade,hand=1,taper=false}=s,[u0,q0]=pivot,[[u1,q1],[u2,q2]]=blade;
 const centre=[(u1+u2)*.5,(q1+q2)*.5],du=centre[0]-u0,dq=centre[1]-q0;
 const len=Math.hypot(du,dq)||1,px=-dq/len,py=du/len;
 const at=f.place?(s,y,d=0)=>f(...f.place(s,y),d):(u,q,d=0)=>f(u,q,d);
 const pivotF=metricFace(f,u0,q0);
 const p0=pivotF(0,0,-.003),p1=pivotF(0,0,.009),p2=pivotF(0,0,.020);
 // Gangway car: both bars run right down to a small clevis; no round boss shows (A7, A101, A205).
 form.pipe(m.gasket,[p0,p1,p2],taper?[.019,.019,.015]:[.031,.032,.026],18,true);
 form.pipe(m.wiperPaint,[p2,pivotF(0,0,.036)],.018,12,true);
 detail.pipe(m.screw,[pivotF(0,0,.036),pivotF(0,0,.041)],.0075,10,true);
 // Distinct U-channel main arm and narrower link offset transverse to it.
 for(let k=0;k<2;k++){
  const offset=hand*(k?.034:0),w0=k?.012:.024,wide=t=>taper&&!k?mix(.040,.022,smooth(0,.55,t)):w0;
  const a=(t,j,h)=>at(u0+du*t+px*(offset+j*wide(t)/2),
     q0+dq*t+py*(offset+j*wide(t)/2),.028+(k?.003:0)+.011*Math.sin(Math.PI*t)+h);
  const seg=lin(taper?(k?.035:.02):.16,.987,taper?26:22),A=seg.map(t=>a(t,-1,.006)),B=seg.map(t=>a(t,1,.006)),
    C=seg.map(t=>a(t,1,-.004)),D=seg.map(t=>a(t,-1,-.004));
  // Indexed strip bodies, including thickness; contour follows small glass curvature.
  form.grid(m.wiperPaint,seg,[-1,1],(t,j)=>a(t,j,.006),1);
  form.grid(m.wiperPaint,seg,[-1,1],(t,j)=>a(t,j,-.004),-1);
  form.grid(m.wiperPaint,seg,[-.004,.006],(t,h)=>a(t,1,h),1);
  form.grid(m.wiperPaint,seg,[-.004,.006],(t,h)=>a(t,-1,h),-1);
 }
 // Arm head: a chunky cast box round the spindle, from which both bars start (A9 close-up).
 if(taper){
  // Folded sheet-metal root over the spindle, with its cap nut.
  const f2=(t,j,h)=>at(u0+du*t+px*(j*(t<.03?.016:.0215)),q0+dq*t+py*(j*(t<.03?.016:.0215)),h);
  const ts=[-.035,-.012,.02,.09,.17],hs=[.030,.040,.043,.042,.0395];
  for(const w of [1,-1]){form.grid(m.wiperPaint,ts,[-1,1],(t,j)=>f2(t,j,hs[ts.indexOf(t)]),w);for(const j of [-1,1])form.grid(m.wiperPaint,ts,[0,1],(t,k)=>f2(t,j,k*hs[ts.indexOf(t)]+(1-k)*.012),w);for(const t of [ts[0],ts.at(-1)])form.grid(m.wiperPaint,[-1,1],[0,1],(j,k)=>f2(t,j,k*hs[ts.indexOf(t)]+(1-k)*.012),w);}
  detail.pipe(m.screw,[f2(0,0,.040),f2(0,0,.049)],.0085,10,true);
 }
 else{
  const h=1e-3,o=pivotF(0,0,0),X=scale(sub(pivotF(h,0),pivotF(-h,0)),500),Y=scale(sub(pivotF(0,h),pivotF(0,-h)),500),aim=sub(at(u0+du*.12,q0+dq*.12),o),ax=dot(aim,X),ay=dot(aim,Y),k=Math.hypot(ax,ay),c=ax/k,e=ay/k;
  const side=(ax*py-ay*px)*hand>0?1:-1,head=(x,y,z)=>pivotF(c*y-e*x*side,e*y+c*x*side,z);
  const body=lin(-.026,.105,8),half=y=>mix(.030,.022,smooth(-.026,.105,y)),mid=y=>.017*smooth(0,.05,y),top=y=>mix(.041,.036,smooth(0,.105,y));
  const ring=y=>[[1,.004],[1,.82],[.78,1],[-.78,1],[-1,.82],[-1,.004]].map(([a,b])=>head(mid(y)+a*half(y),y,b*top(y)));
  for(let i=1;i<body.length;i++){const A=ring(body[i-1]),B=ring(body[i]);for(let j=1;j<A.length;j++)for(const w of [1,-1])form.grid(m.gasket,[0,1],[0,1],(s,t)=>(t?(s?B[j]:B[j-1]):(s?A[j]:A[j-1])),w);}
  for(const y of [body[0],body.at(-1)])for(const w of [1,-1])form.fill(m.gasket,ring(y),w);
  detail.pipe(m.screw,[head(0,0,.040),head(0,0,.046)],.0085,12,true);
 }
 const q=(t,dep=0)=>at(mix(u1,u2,t),mix(q1,q2,t),dep);
 // Physical blade: compressed rubber line at 4 mm; separate metal carriage
 // above it, small lower arms and hinged center connector.
 form.pipe(m.blade,lin(0,1,21).map(t=>q(t,.0048)),.0054,8,true);
 form.pipe(m.wiperPaint,lin(.028,.972,24).map(t=>q(t,.015+.004*Math.sin(Math.PI*t))),.0067,8,true);
 for(const t of [.19,.50,.81]){
  detail.pipe(m.wiperPaint,[q(t-.105,.013),q(t,.023),q(t+.105,.013)],.0043,7,true);
 }
 form.pipe(m.rim,[q(.5,.015),q(.5,.037),at(centre[0]+hand*.018*px,centre[1]+hand*.018*py,.036)],.011,9);
 // Head bracket: the two arms end on pins in one carrier, so the blade stays upright.
 {
  const o=k=>at(centre[0]-du/len*.013+hand*k*px,centre[1]-dq/len*.013+hand*k*py,.031);
  form.pipe(m.wiperPaint,[o(-.010),o(.017),o(.044)],.0078,9,true);
  for(const k of [0,.034]){const c=[centre[0]-du/len*.013+hand*k*px,centre[1]-dq/len*.013+hand*k*py];detail.pipe(m.screw,[at(...c,.030),at(...c,.0435)],.0062,9,true);}
 }
 detail.pipe(m.screw,[q(.5,.033),q(.5,.041)],.0038,10);
}
/** Washer hose that leaves the wiper foot and loops into the skin (A6, A101, A1). */
function hose(ctx,f,list){
 const m=noseFinishes(ctx),p=list.map(([s,y,d])=>f(...f.place(s,y),d));
 ctx.detail.pipe(m.blade,p,.0052,7);ctx.detail.pipe(m.rim,[f(...f.place(list.at(-1)[0],list.at(-1)[1]),-.002),p.at(-1)],.0135,12,true);
}
export function noseOptics(ctx,f,opts={}){
 const {form}=ctx,m=noseFinishes(ctx),pan=ctx.car.no===1;
 // Lower pair housing needed on the gangway nose only. Panoramic lower lamps
 // sit independently behind the broad dark glazed fascia supplied by B.
 const panels=opts.panels||opts.panel||[];
 for(const p of panels){
   const at=metricFace(f,p.u,p.q);
   if(p.deep)deepWell(form,m,at,p);else rectangularCavity(form,m,at,p,{depth:p.depth??.055});
   // Dark-grey reflector carrier that fills the housing behind both lamps.
   if(!p.deep)roundSheet(form,m.carrier,at,{...p,w:p.w-.010,h:p.h-.010,corner:Math.max(.004,(p.corner??.018)-.005),bottomWidth:p.bottomWidth?p.bottomWidth-.010:undefined},-.0215,false,16);
   // Cover nests flush within the black gasket. Its slight curve shares
   // identical parameterization with body-edge cut, so does not cut paint.
   const plate={...p,w:p.w-.012,h:p.h-.012,corner:Math.max(.006,(p.corner??.02)-.006),
      bottomWidth:p.bottomWidth?p.bottomWidth-.012:undefined};
   if(p.cover!==false)roundSheet(form,m.lampGlass,at,plate,.0012,true,24);
 }
 for(const p of opts.lowers||[]){
    let at=p.x?frame([f.dir*p.x,p.q,p.u],[0,0,-f.dir],[0,1,0],[f.dir,0,0]):metricFace(f,p.u,p.q);
    // Behind the raked cover the reflectors look straight down the track, so their
    // depth runs back level instead of along the surface normal (A5, A9).
    if(pan&&!p.x){const face=at;at=(x,y,z=0)=>z<0?add(face(x,y,0),[f.dir*z,0,0]):face(x,y,z);}
    bulb(ctx,at,p.r,p.ry??p.r,p.kind,p.base??(p.x?.003:pan?0:-.006),p.depth??(p.x?.055:pan?.092:.042),p.clear,!!p.x);
 }
 for(const p of opts.uppers||[]){
    const at=metricFace(f,p.u,p.q,p.upright);
    if(p.beam){(p.beam.box?boxedBeam:sealedBeam)(ctx,f,at,p);continue;}
    rectangularCavity(form,m,at,p,{depth:p.depth??.042,base:0});
    const r=p.r??Math.min(p.w*.35,p.h*.408),ry=p.ry??r;
    bulb(ctx,at,r,ry,'upper',-.013,p.depth??.038);
    const top={...p,w:p.w-.010,h:p.h-.010,corner:Math.max(.005,(p.corner??.018)-.005)};
    roundSheet(form,m.lampGlass,at,top,.0014,true,22);
    // The rectangular outer secondary lens has a low-amplitude luminous
    // field; physical round reflector visible with lamp off.
    const glow={...top,w:top.w*.91,h:top.h*.86,corner:Math.max(.005,top.corner*.85)};
    roundSheet(form,m.upperExit,at,glow,.0021,true,18);
 }
 for(const w of opts.wipers||[])wiper(ctx,f,w);
 for(const h of opts.hoses||[])hose(ctx,f,h);
 const update=s=>updateNoseLights(ctx,s);
 (ctx.noseUpdates??=[]).push(update);
 return {update,m};
}
