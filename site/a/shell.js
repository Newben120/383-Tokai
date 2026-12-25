/** A · skins, sectioned window apertures, single-leaf entryways.
 * All positions are in nominal metres in the common car-local frame.
 * Join conventions and evidence levels: see docs/A.md.
 */
import {crewDoor,crewHoles,roundCorners} from './crew-door.js';
import {Form,node,label,ringXY,lin,mix,clamp,frame,axis} from './form.js';
import {layout} from './layout.js';
import {pressings} from './pressing.js';
import {DEST_X,RULE_X,PORT_SIDE} from './register.js';
import {hull as hull6} from './nose-gangway.js';
import {HEAD_JOIN,CAB6_TAPER,cabNarrow,tuck6,SHAPE,S,bandAt,STRIP,capInset,CAP0,headEnd,endwall,sheet,roof,bottom,CAB_START,CAB_SKEW,CAB_WHITE,EAVES,SOLE} from './profile.js';
import {sheetX,JOIN_RIGHT,liningAt,tuck1} from './kuro-section.js';
import {bandDrop} from './nose-panorama.js';

// A rounded return consists of four rolled corners and straight gasket runs.
// The long vertical runs pick up intermediate stations from the section;
// straight chords here would clip the curved, tapering sides at shoulder height.
export function rim(f,cx,cy,w,h,r,z,n=4,k=5){
 const out=[],x=w/2,y=h/2;
 r=clamp(r,.00001,Math.min(x,y)-.00001);
 for(let a=0;a<4;a++){
  const tx= Math.cos((a+1)*Math.PI/2),ty= Math.sin((a+1)*Math.PI/2);
  const xx=cx+(a===0||a===3?x-r:r-x),yy=cy+(a<=1?y-r:r-y);
  for(let i=0;i<=n;i++){
   const t=(a+i/n)*Math.PI*.5;
   out.push(f(xx+r*Math.cos(t),yy+r*Math.sin(t),z));
  }
  if(a%2===1)for(let j=1;j<k;j++)out.push(f(xx+r*tx,mix(yy,2*cy-yy,j/k)+r*ty,z));
 }return out;
}
export function gasket(form,f,sign,x,y,w,h,spec,n=3,k=4){
 const r=([p,t,h0])=>rim(f,x,y,w-2*p,h-2*p,t,h0,n,k);
 let l=r(spec[0]);for(let j=1;j<spec.length;j++){
  let b=spec[j],q=r(b);form.link(b[3],l,q,sign);l=q
 }return l;
}
function glass(form,m,f,side,p,{lining=null,r=.074,half=.021,back=1.323,metal=false,thick=false,entryInner=false,round=0}={}){
 const {x,y,w,h}=p;
 const profile=[[0,round||.0001,-.002],[.002,r+.008-(round?.002:0),.002,m.black],[.007,r+.003,.005,metal?m.brushed:m.black],[.012,r-.002,.009,m.rubber],[half-.008,r-.009,.006,m.black],[half,r-.017,-.005,m.rubber],[half+.004,r-.021,-.013,m.black]];
 const lip=gasket(form,f,side,x,y,w,h,profile,4,7);
 const plane=Math.abs(f(x,y+h/2)[2])-.005;
 const uv=(a,b,d=0)=>[a,b,(plane+d)*side];
 // Room side of the frame: flat, or on a lining that curves away from the plane.
 const room=lining?(a,b,d=0)=>[a,b,Math.min(plane+d,lining(a,b)-.002+plane+d-back)*side]:uv;
 const pad=half+.005;
 // Pane inset is planar, not an alpha texture on top of uncut steel.
 const pane=rim(uv,x,y,w-pad*2,h-pad*2,r-.022,-.012,4,7);
 form.link(m.rubber,lip,pane,side);
 form.fill(m.glass,pane,side);
 const inner=rim(room,x,y,w-pad*2+.013,h-pad*2+.013,r-.018,back-plane,4,7);
 form.link(m.rubber,pane,inner,side);
 if(entryInner){
   // Visible vestibule face: radiused slim metal reveal, dark seal immediately
   // against the glass. Replaces the old wide black crew-style inside flange.
   const narrow=rim(uv,x,y,w-pad*2+.007,h-pad*2+.007,r-.020,back-plane-.003,4,7);
   const mid=rim(uv,x,y,w+.010,h+.009,r+.001,back-plane-.008,4,7);
   const outer=rim(uv,x,y,w+.021,h+.020,r+.009,back-plane-.003,4,7);
   const flange=rim(uv,x,y,w+.025,h+.024,r+.009,back-plane-.0005,4,7);
   form.link(m.rubber,inner,narrow,side);
   form.link(m.doorReveal,narrow,mid,side);form.link(m.brushed,mid,outer,side);
   form.link(m.doorReveal,outer,flange,side);
   return;
 }
 const cap=rim(room,x,y,w+(thick?.075:.018),h+(thick?.05:.018),lining?.026:r+.002,back-plane,4,7);
 form.link(m.gasket,inner,cap,side);
 if(thick){
  const ring=rim(room,x,y,w+.056,h+.036,r-.002,back-plane-.006,4,7);
  form.link(m.brushed,cap,ring,-side);form.link(m.gasket,ring,inner,-side);
 }
}
function boxholes(form,m,s,sign,d){
 const x=d.x,w=d.w,h=d.h,y=d.y+h*.5;
 const A=rim(s,x,y,w,h,.0001,0,4,8),B=rim(s,x,y,w+.011,h+.009,.026,.0055,4,8);
 form.link(m.rubber,B,A,sign);
 const jamb=(x,y,d)=>[x,y,sign*(1.35+d)];
 form.link(m.steel,A,rim(jamb,x,y,w-.015,h-.023,.019,0,4,8),sign);
 const inside=(x,y,w=0)=>[x,y,(1.324+w)*sign];
 form.link(m.gasket,rim(jamb,x,y,w-.015,h-.023,.019,0,4,8),rim(inside,x,y,w-.028,h-.034,.013,0,4,8),sign);
}
function entry(ctx,s,sign,d,i){
 const {form,m,car,body,leaves,detail,marks}=ctx;
 const {x,w,y,h,slide}=d,leaf=node(body,label(car,'entry',x,sign,i+1));
 const g=new Form(leaf,'A/slider');
 const f=(x,y,w=0)=>[x,y,sign*(1.357+Math.min(0,SHAPE(y)-1.399)*.30+w)];
 const back=(x,y,w=0)=>[x,y,sign*(1.337-w)];
 const window={x:x+.004*slide,y:2.421,w:.508,h:.946};
 boxholes(form,m,s,sign,d);
 sheet(g,m,x-w*.5+.006,x+w*.5-.006,y+.008,y+h-.004,[window],f,sign,{pressed:false}); // ribs cross the leaf above the band only (A5, A7)
 sheet(g,m,x-w*.5+.006,x+w*.5-.006,y+.008,y+h-.004,[window],back,sign,{flat:m.entryInner,inside:true});
 glass(g,m,f,sign,window,{r:.048,half:.014,back:1.336,metal:false,thick:true,entryInner:true});
 const doorY=y+.5*h,sx=x-w*.5+.008,ex=x+w*.5-.008;
 for(let dx of [sx,ex]){
  let t=dx<x?-1:1;
  g.grid(m.rubber,[0,1],lin(y+.003,y+h-.004,9),(p,q)=>[dx+.006*t,q,mix(f(dx,q)[2],back(dx,q)[2],p)],t*sign);
  g.patch(m.black,f,dx-.009,dx+.009,y+.007,y+h,-.0003,sign,1,10);
  g.patch(m.brushed,back,dx-.012,dx+.012,y+.01,y+h,.001,-sign);
 }
 // Recessed passenger-side lock plate and inset pull, not fictitious push buttons.
 const lockX=x-slide*(.5*w-.087);
 g.slab(m.brushed,back,lockX,1.825,.076,.153,.016,.0001,.004,.003,3,-sign);
 g.slab(m.gasket,back,lockX,1.829,.052,.115,.018,.004,.006,.001,3,-sign);
 g.slab(m.brushed,back,lockX+slide*.018,1.829,.014,.089,.003,.007,.013,.002,3,-sign);
 g.slab(m.doorReveal,back,x,1.180,w-.023,.084,.004,.0004,.0028,.001,3,-sign);
 g.patch(m.brushed,back,x-w*.5+.02,x+w*.5-.02,1.216,1.220,.0032,-sign);
 marks.door(g,back,sign,x,y+h,slide,w);
 g.flush();leaves.push({leaf,w,slide});
 // Rolled stainless threshold, anti-slip grooving, header and recessed rain lip.
 form.box(m.brushed,x,1.108,1.361*sign,w+.021,.023,.132);
 for(let k=0;k<5;k++)detail.box(m.dark,x,1.1201,(1.358+k*.0122)*sign,w-.018,.0019,.003);
 const rail=w*.5+.036;
 const path=[[x-rail,2.955],[x-rail,2.998],[x-rail+.016,3.027],[x-rail+.049,3.041],[x+rail-.049,3.041],[x+rail-.016,3.027],[x+rail,2.998],[x+rail,2.955]];
 form.pipe(m.brushed,path.map(([xx,yy])=>s(xx,yy,.02)),.019,8);
 form.pipe(m.rubber,path.map(([xx,yy])=>s(xx,yy-.019,.005)),.012,7);
 for(let t of [-1,1]){
  const p=x+t*(w/2+.046);
  detail.pipe(m.gasket,[s(p,1.098,.0005),s(p,2.954,.001)],.003,5);
  for(const y0 of [1.145,1.207,2.958])detail.pipe(m.brushed,[s(p,y0),s(p,y0,.005)],.0065,7);
 }
}
function vent(f,m,s,side,x,cab=false){
 if(cab){
  // Kumoha, ahead of the passenger door: a small dark louvre without a bright frame (A205).
  f.slab(m.black,s,x,2.515,.292,.352,.012,-.004,.004,.002,3,side);
  for(let k=0;k<8;k++){const y=2.371+k*.041;f.grid(m.iron,[x-.132,x+.132],[0,1,2],(u,v)=>s(u,y+[.016,-.007,-.010][v],[.004,.014,.013][v]),-side);}
  return;
 }
 f.slab(m.brushed,s,x,2.53,.391,.476,.011,-.004,.004,.002,3,side);
 f.slab(m.black,s,x,2.53,.361,.454,.005,.003,.006,.001,2,side);
 for(let k=0;k<8;k++){
  const y=2.331+k*.056;
  f.grid(m.iron,[x-.18,x+.18],[0,1,2],(u,v)=>s(u,y+[.022,-.009,-.013][v],[.006,.022,.021][v]),-side);
  f.patch(m.brushed,s,x-.18,x+.18,y-.014,y-.009,.023,side);
 }
}
function wall(ctx,side,x0,x1){
 const {m,form,car,detail,marks}=ctx,n=car.no;
 const p=layout(n,side),base=S(side),s=n===1?(x,y,w=0)=>base(x,y,x>CAP0?w-(y>2.001?capInset(x,y):tuck1(x,y)):w):n===6?(x,y,w=0)=>base(x,y,x<-CAB6_TAPER[0]?w-cabNarrow(x,y)-tuck6(-x,y):w):base;
 const holes=[{x:DEST_X[n],y:PORT_SIDE.y,w:PORT_SIDE.w+.014,h:PORT_SIDE.h+.010},...p.doors.map(d=>({...d,y:d.y+d.h/2})),...p.windows.flatMap(g=>g.kind==='crew'?crewHoles(g.x):[g])];
 const c=CAB_START[n]-(n===1&&side>0?CAB_SKEW:0),cabin=p.windows.filter(g=>g.kind==='saloon'),strip=[cabin.at(-1).x-cabin.at(-1).w/2-STRIP.beyond,cabin[0].x+cabin[0].w/2+STRIP.beyond];
 if(n===1){const long=side>0,end=long?JOIN_RIGHT:x1;sheet(form,m,x0,c,SOLE,EAVES,holes,s,side,{strip});sheet(form,m,c,end,SOLE,EAVES,holes,long?s:(x,y,w)=>s(sheetX(x,y),y+bandDrop(x,y),w),side,{cab:CAB_WHITE[1],fine:lin(CAP0,end,40),fineFrom:0,rows:[2.06,2.14,2.29,2.36,2.42,2.50,2.59,2.68,2.74,2.80,2.85,2.91,2.96,3.0]})}
 else if(n===6){sheet(form,m,x0,-c,SOLE,EAVES,holes,s,side,{cab:CAB_WHITE[6],fine:lin(x0,-c,32),fineFrom:0,rows:lin(SOLE,.884,10)});
  // Between the cab and the first saloon door only the foot step crosses the panel (A205, A6x broadsides).
  const door=p.doors.reduce((a,b)=>b.x<a.x?b:a),aft=door.x+door.w/2;
  sheet(form,m,-c,aft,SOLE,EAVES,holes,s,side,{fine:lin(-c,-CAB6_TAPER[0],6),fineFrom:0,strip,pressed:'foot'});sheet(form,m,aft,x1,SOLE,EAVES,holes,s,side,{strip});
  // The hull line starts to fall ahead of the crew door.
  form.grid(m.white,lin(-HEAD_JOIN[6],-9.10,24),lin(0,1,3),(x,v)=>s(x,mix(SOLE,hull6(-x),v)),-side);
 }
 else sheet(form,m,x0,x1,SOLE,EAVES,holes,s,side,{strip});
 {
  // Raised black frame with a thin bright edge round the whole strip (A2, A5 car 6).
  const [a,b]=strip,{low,high}=STRIP,e=.0032,hard=[[a,b,high-e,high],[a,a+e,low,high],[b-e,b,low,high]];
  for(const [x0,x1,y0,y1] of hard)detail.patch(m.rib,s,x0,x1,y0,y1,.0032,side,x1-x0>1?24:1,x1-x0>1?1:9);
 }
 for(let i=1;i<cabin.length;i++){
  const lo=cabin[i].x+cabin[i].w/2,hi=cabin[i-1].x-cabin[i-1].w/2;
  form.patch(m.black,s,lo+.012,hi-.012,STRIP.low+.012,STRIP.high-.012,.0034,side,1,9);
  for(let t of [lo+.028,hi-.028])detail.patch(m.rubber,s,t-.004,t+.004,1.752,2.690,.0045,side,1,8);
 }
 for(const pane of p.windows){
   if(pane.kind==='crew')crewDoor(ctx,s,side,pane,car.no===1?1:-1,glass);
   else if(pane.kind==='cab'){
     const {x,y,w,h}=pane;roundCorners(form,v=>bandAt(v,m,CAB_WHITE[n]),s,side,x-w/2,x+w/2,y-h/2,y+h/2,.060);
     glass(form,m,s,side,pane,{r:.052,half:.015,round:.060,lining:liningAt});
   }
   else glass(form,m,s,side,pane,{r:pane.kind==='saloon'?.056:.039,half:pane.kind==='saloon'?.022:.019});
 }
 p.doors.forEach((d,i)=>entry(ctx,s,side,d,i));
 for(let x of side>0?({2:[8.59],4:[8.72],6:[8.705,-8.19]}[n]||[]):({2:[-8.69],4:[-10.025],6:[-8.19]}[n]||[]))vent(detail,m,s,side,x,n===6&&x<-8);
 // Exterior call / door indicators between door groups. Fittings differ by car.
 const k=[0,.168,.926,.114,1.154,1.14,1.15][n];
 // Two small dark side lamps without a back plate, one on each side of the upper
 // pressing line (Kuro383-7 broadside).
 for(const [y,mat] of [[2.862,m.rubber],[3.036,m.ember]]){
    detail.pipe(m.black,[s(k,y,.001),s(k,y,.008)],.036,16);
    detail.pipe(mat,[s(k,y,.008),s(k,y,.024),s(k,y,.031)],[.026,.022,.012],14);
 }
 for(const x of [n!==6?x0+.082:null,n!==1?x1-.082:null].filter(v=>v!=null)){
   detail.pipe(m.gasket,lin(.853,3.04,17).map(y=>s(x,y,.001)),.003,5);
   for(let yy of [.92,1.031,1.158,1.309,1.454,2.882,2.978])detail.pipe(m.brushed,[s(x,yy,.001),s(x,yy,.007)],.009,7);
 }
 pressings(detail,n,side,DEST_X[n],PORT_SIDE.w,PORT_SIDE.h,PORT_SIDE.y);
 for(const x of (RULE_X[n]||[]))pressings(detail,n,side,x,.365,.119,2.952);
 marks.side(form,s,side,n,p);
}
export function shell(ctx){
 const {form,m,car}=ctx,n=car.no,ends=layout(n).ends,[x0,x1]=headEnd(n,ends);
 for(let s of [-1,1])wall(ctx,s,x0,x1);
 if(n!==6)endwall(form,m,x0,-1,n===1?.92:.87);
 if(n!==1)endwall(form,m,x1,1,n===2?.92:.87);
 roof(form,m,x0,x1,n);if(n===6){
  // The cab is drawn in below the crew door: its frame follows, clear of the skin.
  const w=SHAPE(SOLE)-cabNarrow(9.3,SOLE)-.022;bottom(form,m,-CAB_START[6],x1,true);
  form.box(m.iron,(x0-CAB_START[6])*.5,.975,0,-CAB_START[6]-x0,.20,2*w);
 }else if(n===1){
  // The same at the Nagano end, with the shadow line following the drawn-in foot.
  const X=lin(CAP0,x1,12),foot=(x,w=0)=>SHAPE(SOLE)-tuck1(x,SOLE)+w;bottom(form,m,x0,CAP0,true);
  form.box(m.iron,(CAP0+x1)*.5,.975,0,x1-CAP0,.20,2*foot(x1,-.022));
  for(const s of [-1,1]){form.pipe(m.dark,X.map(x=>[x,SOLE,s*foot(x,-.007)]),.005,6);form.grid(m.iron,X,[0,1],(x,k)=>[x,SOLE+.002+.12*k,s*(foot(x,-.027)+.020*k)],-s);}
 }else bottom(form,m,x0,x1);
}

