/** A · skins, sectioned window apertures, single-leaf entryways.
 * All positions are in nominal metres in the common car-local frame.
 * Join conventions and evidence levels: see docs/A.md.
 */
import {crewDoor,crewHoles,roundCorners} from './crew-door.js';
import {Form,node,label,ringXY,lin,mix,clamp,frame,axis} from './form.js';
import {layout} from './layout.js';
import {entry,entryHole,ENTRY} from './entry-door.js';
import {pressings} from './pressing.js';
import {DEST_X,RULE_X,RULE,PORT_SIDE,CORNER} from './register.js';
import {lamps,louvre,louvreHoles,corner,frameJoints} from './side-fittings.js';
import {HEAD_JOIN,CAB6_TAPER,cabNarrow,tuck6,SHAPE,S,bandAt,STRIP,capInset,CAP0,headEnd,endwall,sheet,roof,bottom,foot,CAB_START,CAB_SKEW,CAB_WHITE,EAVES,SOLE,SILL} from './profile.js';
import {sheetX,JOIN_RIGHT,liningAt,tuck1,hull1,hull6,footLine,sideAt} from './kuro-section.js';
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
function glass(form,m,f,side,p,{lining=null,r=.074,half=.021,back=1.323,metal=false,thick=false,entryInner=false,round=0,turned=0,arc=4}={}){
 const {x,y,w,h}=p;
 const profile=turned?[[0,.0001,-.002],[.0002,.002,.0008,m.brushed],[.0016,.002,.0006,m.brushed],[.0022,.002,-.004,m.brushed],[.0026,.002,-turned,m.black],[half-.002,.002,-turned+.001,m.rubber],[half+.004,.002,-turned-.004,m.rubber]]
  :[[0,round||.0001,-.002],[.002,r+.008-(round?.002:0),.002,m.black],[.007,r+.003,.005,metal?m.brushed:m.black],[.012,r-.002,.009,m.rubber],[half-.008,r-.009,.006,m.black],[half,r-.017,-.005,m.rubber],[half+.004,r-.021,-.013,m.black]];
 const lip=gasket(form,f,side,x,y,w,h,profile,arc,7);
 const plane=Math.abs(f(x,y+h/2)[2])-.005-turned;
 const uv=(a,b,d=0)=>[a,b,(plane+d)*side];
 // Room side of the frame: flat, or on a lining that curves away from the plane.
 const room=lining?(a,b,d=0)=>[a,b,Math.min(plane+d,lining(a,b)-.002+plane+d-back)*side]:uv;
 const pad=half+.005;
 // Pane inset is planar, not an alpha texture on top of uncut steel.
 const pane=rim(uv,x,y,w-pad*2,h-pad*2,r-.022,-.012,arc,7);
 form.link(m.rubber,lip,pane,side);
 form.fill(m.glass,pane,side);
 const inner=rim(room,x,y,w-pad*2+.013,h-pad*2+.013,r-.018,back-plane,arc,7);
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
 const cap=rim(room,x,y,w+(thick?.075:.018),h+(thick?.05:.018),lining?.026:r+.002,back-plane,arc,7);
 form.link(m.gasket,inner,cap,side);
 if(thick){
  const ring=rim(room,x,y,w+.056,h+.036,r-.002,back-plane-.006,4,7);
  form.link(m.brushed,cap,ring,-side);form.link(m.gasket,ring,inner,-side);
 }
}
function wall(ctx,side,x0,x1){
 const {m,form,car,detail,marks}=ctx,n=car.no;
 const p=layout(n,side),base=S(side),s=n===1?(x,y,w=0)=>base(x,y,x>CAP0?w-(y>2.001?capInset(x,y):tuck1(x,y)):w):n===6?(x,y,w=0)=>base(x,y,x<-CAB6_TAPER[0]?w-cabNarrow(x,y)-tuck6(-x,y):w):base;
 const holes=[{x:DEST_X[n],y:PORT_SIDE.y,w:PORT_SIDE.open[0],h:PORT_SIDE.open[1]},...RULE_X[n].map(x=>({x,y:RULE.y,w:RULE.open[0],h:RULE.open[1]})),...p.doors.map(entryHole),...p.windows.flatMap(g=>g.kind==='crew'?crewHoles(g.x):[g]),...louvreHoles(n,side)];
 const c=CAB_START[n]-(n===1&&side>0?CAB_SKEW:0),cabin=p.windows.filter(g=>g.kind==='saloon'),strip=[cabin.at(-1).x-cabin.at(-1).w/2-STRIP.beyond,cabin[0].x+cabin[0].w/2+STRIP.beyond];
 // The three fine steps of the bare steel: between the openings, clear of door jambs, body ends and cab.
 const a0=n===6?x0:x0+CORNER.w,a1=n===1?x1:x1-CORNER.w; // the plain sheets end before the body-end corners
 const steel=[n===6?-c:x0,n===1?c:x1],stops=[[steel[0],n===6?.03:.095],...p.doors.map(d=>[d.x,d.w/2+ENTRY.roll+.07]).sort((a,b)=>a[0]-b[0]),[steel[1],n===1?.022:.095]];
 const steps=stops.slice(1).map((b,i)=>[stops[i][0]+stops[i][1],b[0]-b[1]]).filter(([a,b])=>b-a>.6),plate={strip,steps,sill:true};
 if(n===1){const long=side>0,end=long?JOIN_RIGHT:x1,f=(x,y,w)=>s(long?x:sheetX(x,y),footLine(hull1(x),y+(long?0:bandDrop(x,y))),w);
  sheet(form,m,a0,c,SILL,EAVES,holes,s,side,plate);
  sheet(form,m,c,end,SOLE,EAVES,holes,f,side,{cab:CAB_WHITE[1],fine:lin(CAP0,end,40),fineFrom:0,rows:[2.06,2.14,2.29,2.36,2.42,2.50,2.59,2.68,2.74,2.80,2.85,2.91,2.96,3.0]});
  foot(form,m.white,lin(c,end,14),hull1,x=>sideAt(x,hull1(x)),side);
 }else if(n===6){
  const f=(x,y,w)=>s(x,footLine(hull6(-x),y),w),rows=[...lin(SOLE,.884,10),...lin(.884,1.0,10)];
  sheet(form,m,x0,-c,SOLE,EAVES,holes,f,side,{cab:CAB_WHITE[6],fine:lin(x0,-c,32),fineFrom:0,rows});
  foot(form,m.white,lin(x0,-c,14),x=>hull6(-x),x=>Math.abs(s(x,hull6(-x))[2]),side);
  // Between the cab and the first saloon door only the joint of the sill crosses the panel (A205, A6x broadsides).
  const door=p.doors.reduce((a,b)=>b.x<a.x?b:a),aft=door.x+door.w/2;
  sheet(form,m,-c,aft,SILL,EAVES,holes,s,side,{...plate,fine:lin(-c,-CAB6_TAPER[0],6),fineFrom:0});sheet(form,m,aft,a1,SILL,EAVES,holes,s,side,plate);
 }
 else sheet(form,m,a0,a1,SILL,EAVES,holes,s,side,plate);
 {
  // Raised black frame with a thin bright edge round the whole strip (A2, A5 car 6).
  const [a,b]=strip,{low,high}=STRIP,e=.0032,hard=[[a,b,high-e,high],[a,a+e,low,high],[b-e,b,low,high]];
  for(const [x0,x1,y0,y1] of hard)detail.patch(m.rib,s,x0,x1,y0,y1,.0032,side,x1-x0>1?24:1,x1-x0>1?1:9);
 }
 for(let i=1;i<cabin.length;i++){
  const lo=cabin[i].x+cabin[i].w/2,hi=cabin[i-1].x-cabin[i-1].w/2;
  form.patch(m.bandBlack,s,lo+.012,hi-.012,STRIP.low+.012,STRIP.high-.012,.0034,side,1,9);
  for(let t of [lo+.028,hi-.028])detail.patch(m.rubber,s,t-.004,t+.004,1.752,2.690,.0045,side,1,8);
 }
 for(const pane of p.windows){
   if(pane.kind==='crew')crewDoor(ctx,s,side,pane,car.no===1?1:-1,glass);
   else if(pane.kind==='cab'){
     const {x,y,w,h}=pane;roundCorners(form,v=>bandAt(v,m,CAB_WHITE[n]),s,side,x-w/2,x+w/2,y-h/2,y+h/2,.060);
     glass(form,m,s,side,pane,{r:.052,half:.015,round:.060,lining:liningAt});
   }
   else if(pane.kind==='saloon')glass(form,m,s,side,pane,{r:.056,half:.022,arc:8});
   // Crew-room window: square corners, the sheet turned in and a pane set well back (Moha383-7 left, 2010).
   else{
    glass(form,m,s,side,pane,{r:.004,half:.010,turned:.026});
    // A yellow blind hangs close behind it, a hand short of the head and of one jamb (Moha383-7, 2010). How far it is
    // drawn changes from day to day; car 1 has the same window and gets the same blind by analogy.
    const {x,y,w,h}=pane,z=y=>SHAPE(y)-.050,at=(X,Y,q)=>[X,Y,(z(Y)+q)*side],lo=y-h/2+.012,hi=y+h/2-.012;
    form.patch(m.roomBlind,at,x-w/2+.012,x+w/2-.040,lo,hi-.075,0,side,1,5);form.box(m.cabTrim,x-.014,hi-.066,(z(hi)-.004)*side,w-.052,.018,.012);
   }
 }
 p.doors.forEach((d,i)=>entry(ctx,s,side,d,i));
 louvre(form,m,s,side,n); // always drawn: the skin is open behind it
 lamps(detail,m,n,side);
 for(const [xe,dir] of [[n!==6?x0:null,-1],[n!==1?x1:null,1]])if(xe!==null)corner(form,m,s,xe,dir,side);
 for(const d of p.doors)frameJoints(detail,m,s,side,d.x,d.w/2+ENTRY.roll+.006);
 roundCorners(form,y=>bandAt(y,m),s,side,DEST_X[n]-PORT_SIDE.open[0]/2,DEST_X[n]+PORT_SIDE.open[0]/2,PORT_SIDE.y-PORT_SIDE.open[1]/2,PORT_SIDE.y+PORT_SIDE.open[1]/2,PORT_SIDE.r);
 pressings(detail,n,side,DEST_X[n],...PORT_SIDE.open,PORT_SIDE.y);
 for(const x of RULE_X[n]){const [w,h]=RULE.open;roundCorners(form,y=>bandAt(y,m),s,side,x-w/2,x+w/2,RULE.y-h/2,RULE.y+h/2,RULE.r);pressings(detail,n,side,x,w,h,RULE.y);}
 marks.side(ctx,s,side,n,p);
}
export function shell(ctx){
 const {form,m,car}=ctx,n=car.no,ends=layout(n).ends,[x0,x1]=headEnd(n,ends);
 for(let s of [-1,1])wall(ctx,s,x0,x1);
 if(n!==6)endwall(form,m,x0,-1,n===1?.92:.87);
 if(n!==1)endwall(form,m,x1,1,n===2?.92:.87);
 roof(form,m,x0,x1,n,side=>layout(n,side).doors.map(d=>[d.x,d.w/2+ENTRY.roll+.026]));
 bottom(form,m,n===6?-CAB_START[6]:x0,n===1?CAB_START[1]:x1);
 if(n===6||n===1){
  // Both cabs are drawn in and their lower edge falls towards the nose: the floor behind follows, clear of the skin.
  const cab=n===1?[CAB_START[1],x1]:[x0,-CAB_START[6]],X=lin(...cab,12),low=n===1?hull1:x=>hull6(-x),half=n===1?(x,y)=>SHAPE(y)-tuck1(x,y):(x,y)=>SHAPE(y)-cabNarrow(x,y)-tuck6(-x,y);
  form.box(m.iron,(cab[0]+cab[1])*.5,.985,0,cab[1]-cab[0],.18,2*half(n===1?x1:x0,.90)-.05);
  for(const s of [-1,1])form.grid(m.iron,X,[0,1],(x,k)=>{const y=low(x)+.010+.12*k;return [x,y,s*(half(x,y)-.027)];},-s);
 }
}
