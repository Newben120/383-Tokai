/** A · skins, sectioned window apertures, single-leaf entryways.
 * All positions are in nominal metres in the common car-local frame.
 * Join conventions and evidence levels: see docs/A.md.
 */
import {Form,node,label,ringXY,lin,mix,clamp,frame,axis} from './form.js';
import {layout} from './layout.js';
import {pressings} from './pressing.js';
import {DEST_X,RULE_X,PORT_SIDE} from './register.js';
import {SHAPE,S,headEnd,endwall,sheet,roof,bottom,CAB_START,EAVES,SOLE} from './profile.js';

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
function glass(form,m,f,side,p,{r=.074,half=.021,back=1.323,metal=false,thick=false,entryInner=false}={}){
 const {x,y,w,h}=p;
 const profile=[[0,.0001,-.002],[.002,r+.008,.002,m.black],[.007,r+.003,.005,metal?m.brushed:m.black],[.012,r-.002,.009,m.rubber],[half-.008,r-.009,.006,m.black],[half,r-.017,-.005,m.rubber],[half+.004,r-.021,-.013,m.black]];
 const lip=gasket(form,f,side,x,y,w,h,profile,4,7);
 const plane=Math.abs(f(x,y+h/2)[2])-.005;
 const uv=(a,b,d=0)=>[a,b,(plane+d)*side];
 const pad=half+.005;
 // Pane inset is planar, not an alpha texture on top of uncut steel.
 const pane=rim(uv,x,y,w-pad*2,h-pad*2,r-.022,-.012,4,7);
 form.link(m.rubber,lip,pane,side);
 form.fill(m.glass,pane,side);
 const inner=rim(uv,x,y,w-pad*2+.013,h-pad*2+.013,r-.018,back-plane,4,7);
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
 const cap=rim(uv,x,y,w+(thick?.075:.018),h+(thick?.05:.018),r+.002,back-plane,4,7);
 form.link(m.gasket,inner,cap,side);
 if(thick){
  const ring=rim(uv,x,y,w+.056,h+.036,r-.002,back-plane-.006,4,7);
  form.link(m.brushed,cap,ring,-side);form.link(m.gasket,ring,inner,-side);
 }
}
function boxholes(form,m,s,sign,d){
 const x=d.x,w=d.w,h=d.h,y=d.y+h*.5;
 const A=rim(s,x,y,w,h,.0001,0,4,8),B=rim(s,x,y,w+.011,h+.009,.026,.0055,4,8);
 form.link(m.rubber,B,A,sign);
 const jamb=(x,y,d)=>[x,y,sign*(1.35+d)];
 form.link(m.brushed,A,rim(jamb,x,y,w-.015,h-.023,.019,0,4,8),sign);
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
 sheet(g,m,x-w*.5+.006,x+w*.5-.006,y+.008,y+h-.004,[window],f,sign,{cab:false});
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
 g.slab(m.brushed,f,x,1.173,w-.031,.066,.003,0,.002,.001,2,sign);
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
function crew(ctx,s,side,crew,direction){
 const {form,m,detail,marks}=ctx;
 const {x}=crew,w=.511,h=1.828,y=2.07;
 const f=(x,y,q=0)=>s(x,y,q-.009),back=(x,y,q=0)=>[x,y,side*(1.329-q)];
 sheet(form,m,x-w*.5,x+w*.5,y-h*.5,y+h*.5,[crew],f,side,{cab:true});
 sheet(form,m,x-w*.5,x+w*.5,y-h*.5,y+h*.5,[crew],back,side,{flat:m.inner,inside:true});
 glass(form,m,f,side,crew,{r:.027,half:.019,back:1.328,thick:true});
 gasket(form,s,side,x,y,w+.025,h+.021,[[0,0,-.0001],[.002,.069,.002,m.black],[.012,.059,.007,m.rubber],[.019,.054,-.008,m.gasket],[.023,.049,-.011,m.rubber]],5,12);
 for(let t of [-1,1]){
  const p=x+t*.315;
  const ys=[1.385,1.400,1.431,1.521,1.684,1.909,2.229,2.572,2.609,2.63];
  detail.pipe(m.chrome,ys.map((y,i)=>s(p,y,[.001,.028,.042,.045,.045,.045,.045,.044,.028,0][i])),.0125,10);
  for(let v of [1.385,2.63])detail.slab(m.dark,s,p,v,.029,.038,.004,.001,.008,.003,2,side);
 }
 const lx=x-direction*.161;
 form.slab(m.black,s,lx,1.806,.151,.105,.042,-.008,.001,.003,4,side);
 detail.slab(m.chrome,s,lx,1.813,.14,.097,.045,.001,.005,.004,5,side);
 detail.slab(m.dark,s,lx,1.808,.129,.06,.028,.005,.007,.002,4,side);
 detail.pipe(m.chrome,[s(lx-.054,1.804,.004),s(lx-.044,1.815,.018),s(lx+.046,1.815,.019),s(lx+.058,1.816,.005)],.0095,8);
 detail.pipe(m.brushed,[s(lx,1.739,.0001),s(lx,1.739,.006)],.014,8);
 for(let yy of [1.326,1.94,2.662])detail.slab(m.chrome,s,x+direction*.246,yy,.019,.084,.004,-.01,.008,.002,3,side);
 marks.crew(form,s,side,x+direction*.482);
}
function vent(f,m,s,side,x){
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
 const p=layout(n,side),s=S(side);
 const holes=[{x:DEST_X[n],y:PORT_SIDE.y,w:PORT_SIDE.w+.014,h:PORT_SIDE.h+.010},...p.doors.map(d=>({...d,y:d.y+d.h/2})),...p.windows.map(g=>g.kind==='crew'?{...g,w:.536,h:1.849,y:2.07}:g)];
 const c=CAB_START[n];
 if(n===1){sheet(form,m,x0,c,SOLE,EAVES,holes,s,side);sheet(form,m,c,x1,SOLE,EAVES,holes,s,side,{cab:true})}
 else if(n===6){sheet(form,m,x0,-c,SOLE,EAVES,holes,s,side,{cab:true});sheet(form,m,-c,x1,SOLE,EAVES,holes,s,side)}
 else sheet(form,m,x0,x1,SOLE,EAVES,holes,s,side);
 const cabin=p.windows.filter(g=>g.kind==='saloon');
 for(let i=1;i<cabin.length;i++){
  const lo=cabin[i].x+cabin[i].w/2,hi=cabin[i-1].x-cabin[i-1].w/2;
  form.patch(m.black,s,lo,hi,1.822,2.733,.0034,side,1,9);
  for(let t of [lo+.028,hi-.028])detail.patch(m.rubber,s,t-.004,t+.004,1.833,2.718,.0045,side,1,8);
 }
 for(const pane of p.windows){
   if(pane.kind==='crew')crew(ctx,s,side,pane,car.no===1?1:-1);
   else glass(form,m,s,side,pane,{r:pane.kind==='saloon'?.056:.039,half:pane.kind==='saloon'?.022:.019});
 }
 p.doors.forEach((d,i)=>entry(ctx,s,side,d,i));
 for(let x of side>0?({2:[8.59],4:[8.72],6:[8.705,-8.19]}[n]||[]):({2:[-8.69],4:[-10.025],6:[-8.19]}[n]||[]))vent(detail,m,s,side,x);
 // Exterior call / door indicators between door groups. Fittings differ by car.
 const k=[0,.168,.926,.114,1.154,1.14,1.15][n];
 detail.slab(m.brushed,s,k,2.954,.127,.302,.012,-.002,.005,.002,3,side);
 for(const [i,y] of [2.863,2.952,3.035].entries()){
    detail.pipe(m.brushed,[s(k,y,.004),s(k,y,.014)],.038,12);
    detail.pipe(i===1?m.ember:m.rubber,[s(k,y,.014),s(k,y,.029),s(k,y,.034)],[.025,.022,.016],10);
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
 roof(form,m,x0,x1,n);bottom(form,m,x0,x1);
}

