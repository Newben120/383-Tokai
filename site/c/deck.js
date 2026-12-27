// Ends of the saloons, vestibules, baggage bays, gangway doors and the former sales counter.
// Read from od/16, 26, 28, 30, 46, ats deck and table, sev 05-16, 25, 31, 39 and 383_41-43, 52-55, 74-76 (docs/phase3/REFERENCES.md).
import {Batch} from './mesh.js';
import {doorTravel} from './layout.js';
import {PAINT,SATIN,skinOf,Wall,sheet,arc,crossWall,downlight,wallTables,infoDisplay,baggageNote} from './parts.js';
const CEIL=1.9915,TRIM=PAINT.trim,RUBBER=0x1f2122;
const endOf=(s,front)=>front?'f':'a';
/** Bright edging of a doorway in a cross wall t thick. */
function jamb(b,x,w,h,t,c=TRIM){for(const d of [-1,1])b.box('metal',c,x,h/2,d*(w/2+.009),t,h,.022);b.box('metal',c,x,h+.010,0,t,.022,w+.040);}
/** Leaf with a long round-ended window, bright moulding on both faces. */
export function capsuleLeaf(sheet0,key,color,W,h,{pane,low,high,t=.014,ring=0xd6d7d3}){
 const R=pane/2,N=12,ys=[{y:0,w:0},{y:low,w:0}],k=W/2;
 for(let i=1;i<=N;i++){const a=Math.PI*.5*i/N;ys.push({y:low+R*(1-Math.cos(a)),w:R*Math.sin(a)});}
 for(let i=0;i<=N;i++){const a=Math.PI*.5*i/N;ys.push({y:high-R+R*Math.sin(a),w:R*Math.cos(a)});}
 ys.push({y:h,w:0});
 for(let i=1;i<ys.length;i++){const l=ys[i-1],u=ys[i];
  for(const d of [-1,1])for(const f of [-1,1]){const x=f*t,q=[[x,l.y,d*l.w],[x,l.y,d*k],[x,u.y,d*k],[x,u.y,d*u.w]];if(d===f)q.reverse();sheet0.quad(key,color,...q,d===f?[u.w*1.9*d,u.y*1.9,d*k*1.9,l.y*1.9]:[l.w*1.9*d,l.y*1.9,d*k*1.9,u.y*1.9]);}
  if(u.w||l.w)sheet0.quad('glass',0x9fadb0,[0,l.y,l.w],[0,l.y,-l.w],[0,u.y,-u.w],[0,u.y,u.w]);
 }
 const loop=[];for(let i=0;i<=10;i++){const a=Math.PI*i/10;loop.push([R*Math.cos(a),high-R+R*Math.sin(a)]);}for(let i=0;i<=10;i++){const a=Math.PI*(1+i/10);loop.push([R*Math.cos(a),low+R+R*Math.sin(a)]);}
 for(const f of [-1,1]){sheet0.pipe('metal',ring,loop.map(([z,y])=>[f*(t+.0015),y,z]),[.0095,.0052],6,{closed:true,up:[1,0,0]});}
 sheet0.pipe('base',0x4a4c4a,loop.map(([z,y])=>[0,y,z]),[.007,t],4,{closed:true,up:[1,0,0]});
}
function saloonDoor(ctx,p,i){
 const {s,b,hi,mat,near,slides}=ctx,{x,w,front,side}=p,sal=front?-1:1,h=1.783,T=.0355,g=s.green,through=s.no===6&&!front,bay=(s.baggage.in>0)===!front;
 const lining=bay?(g?PAINT.liningGreen:PAINT.lining):g?PAINT.warm:PAINT.wall;
 // Car 6, Nagoya end: panes either side of the doorway give the last row its view through the vestibule.
 const cut=through?[[.462,1.196,.800,1.700]]:[];
 crossWall(b,'laminate',lining,x+sal*T,sal,w,h,cut);crossWall(b,...skinOf(s),x-sal*T,-sal,w,h,cut);
 jamb(b,x,w,h,2*T+.008);
 if(through)for(const d of [-1,1]){
  const [z0,z1,y0,y1]=cut[0],zc=d*(z0+z1)/2,yc=(y0+y1)/2;
  for(const z of [z0,z1])b.box('metal',0xd2d2c8,x,yc,d*z,.080,y1-y0+.020,.020);for(const y of [y0,y1])b.box('metal',0xd2d2c8,x,y,zc,.080,.020,z1-z0+.020);
  b.face('cabglass',0xe8eeee,x,yc,zc,z1-z0,y1-y0,1,0);
  // Box of the blind above, plain curtain drawn back to the outer edge (sev 15).
  hi.prism('base',0xdccfa9,[[x+T,1.780],[x+T+.052,1.780],[x+T+.060,1.772],[x+T+.060,1.716],[x+T+.052,1.708],[x+T,1.708]],zc,z1-z0+.050,{bevel:.004});
  const N=42,rows=[0,.10,.22,.27,.32,.45,.7,1].map(q=>{const y=.835+q*.875,k=Math.exp(-(((q-.27)/.08)**2)),W=q<.27?.115+.03*(.27-q)/.27:.105+.135*((q-.27)/.73)**.8;return Array.from({length:N+1},(_,j)=>{const u=j/N,f=Math.cos(u*7*Math.PI*2+Math.sin(u*8)*.4);return [x+T+.024+.0105*f*(1-.4*k),y,d*(z1+.030-W*u),.86+.14*(f+1)/2-.10*k];});});
  hi.skin('cover',0xe4ddcb,rows,{closed:false,uv:6,flip:d<0});hi.plate('metal',0xc4c4bd,x+T+.040,1.071,d*(z1-.026),.120,.020,.008,.008,[0,Math.PI/2,0],{n:2});
 }
 // The leaf slides into the wall.
 const leaf=new Batch(mat),W=w+.011,k=W/2,key=g?'gloss':'doorFace',color=g?0x707974:0xffffff;
 if(through){
  const z=.285,lo=.870,up=1.700;
  leaf.box(key,color,0,lo/2,0,.026,lo,W);leaf.box(key,color,0,(up+h)/2,0,.026,h-up,W);for(const d of [-1,1])leaf.box(key,color,0,(lo+up)/2,d*(z+k)/2,.026,up-lo,k-z);
  for(const f of [-1,1])leaf.bezel('metal',0xdcdcd4,f*.013,(lo+up)/2,0,2*z+.030,up-lo+.030,.010,[[0,0],[.002,.004],[.013,.005],[.017,-.004]],[0,f*Math.PI/2,0],{n:2});
  leaf.face('glass',0xb9c4c2,0,(lo+up)/2,0,2*z,up-lo,1,0);
 }else capsuleLeaf(leaf,key,color,W,h,{pane:.284,low:.272,high:1.690});
 leaf.box('panel',RUBBER,0,h/2,-side*(k+.001),.030,h,.014);leaf.box('metal',0x8f908b,0,h/2,side*k,.031,h,.006);
 for(const f of [-1,1]){leaf.bezel('metal',0x8f908a,f*.0142,.820,-side*(k-.070),.030,.088,.014,[[0,0],[.002,.002],[.007,.002],[.011,-.0005]],[0,f*Math.PI/2,0],{n:3,fill:'base',fillColor:0x55564f});if(g&&f===-sal)leaf.tag('greenmark',f*.0150,1.47,side*(k-.085),.085,.085,f,0);}
 const door=leaf.finish(near,'door-saloon'+i);door.position.x=x;slides.push(m=>{door.position.z=side*doorTravel(w)*(m.saloon??1);});
 hi.box('metal',0xa9aaa4,x,.004,0,2*T+.010,.008,w);
 // Vestibule side: a rail beside the doorway that turns down before the entry door.
 if(s.doors.some(q=>Math.abs(q.x-x)<1.0)){
  const v=new Wall(ctx,x-sal*T,0,-sal,0),m0=t=>-side*t;
  for(const d of [-1,1]){const m=t=>d*t*1;v.rail([[m(w/2+.110),.930,0],[m(w/2+.125),.930,.062],[m(1.150),.930,.062],[m(1.150),.610,.062],[m(1.150),.610,0]],.0125);v.line(m(1.262),.07,m(1.262),1.80,.010,TRIM,.002,'metal');}
  if(g){v.line(m0(w/2+.045),.905,m0(1.262),.905,.009,TRIM,.003,'metal');v.line(m0(1.262),.905,m0(1.318),.905,.009,TRIM,.003,'metal');}
  if(!through)hi.plate('base',0x3b3d3c,...v.at(-side*sal*(w/2+.055),1.66,.012),.036,.120,.024,.006,v.rot,{n:2});
 }
 if(bay)bayWalls(ctx,p,sal,h);else endFace(ctx,x+sal*T,sal,w,h,front);
}
/** Everything on the passenger side of the wall at a saloon end. */
function endFace(ctx,x,sal,w,h,front){
 const {s,b,hi,mat}=ctx,W=new Wall(ctx,x,0,sal,0),through=s.no===6&&!front,X=o=>x+sal*o,g=s.green;
 // Display: a shelf-like case over the doorway, black front with rounded ends.
 infoDisplay(ctx,x,sal,endOf(s,front));baggageNote(ctx,x,sal);
 for(const d of [-1,1]){W.line(d*.395,1.998,d*.395,2.105,.010,0xefefe9,.003);W.line(d*1.306,.17,d*1.306,1.80,.012,TRIM,.003,'metal');}
 W.plate('base',0xd3d2c8,-.765,1.895,.106,.077,.030,.006);
 if(through){W.disc('base',0xe2e1d9,.80,1.895,.055,0,.010,26);W.disc('base',0x8b8d8a,.80,1.895,.041,.009,.003,26);W.disc('base',0xd4d4cd,.80,1.895,.024,.011,.003,20);}
 if(mat.sign.emergency(s.no,endOf(s,front)))W.tag('sos',w/2+.074,1.795,.132,.074);
 for(const d of [-1,1]){
  if(!through){
   W.bezel('metal',0xbfc0bb,d*.712,1.395,.478,.392,.004,[[0,0],[.001,.011],[.012,.012],[.015,.004]],{n:1});W.plate('laminate',0xe2e2dd,d*.712,1.395,.452,.366,.002,.002,.0015,{n:1});
   const one=s.no===2&&front&&d>0;W.tag('order',d*(one?.650:w/2+.084),one?.728:.748,.112,.057,.002);
   if(!one){W.tag('pillarNote',d*.905,.800,.125,.056,.002);W.tag('note',d*.770,.800,.120,.052,.002);}
   if(one){W.tag('pillarNote',.775,.780,.110,.050,.002);W.tag('note',.888,.786,.105,.048,.002);}
  }
  // One place only behind the accessible seat (383_41).
  wallTables(ctx,x,sal,d,s.no===2&&front&&d>0?{at:[1.022]}:{near:.390});
  if(s.no===2&&front&&d>0)W.tag('wheelchair',.98,1.66,.090,.090,.002);
 }
 // Floor covering turned up at the foot of the wall.
 for(const d of [-1,1]){W.face(g?'floor1':'floor0',g?0xd9d5cf:0x70746c,d*(w/2+.020+1.205)/2,.079,1.205-w/2-.020,.158,.0020,6);W.line(d*(w/2+.020),.161,d*1.30,.161,.007,TRIM,.0035,'metal');}
}
/** Baggage bay between the sliding door and a thin partition that carries the display and the wall tables. */
function bayWalls(ctx,p,sal,h){
 const {s,b,hi}=ctx,{at,in:d0,l}=s.baggage,{x,w,front}=p,X=at+d0*(l-.014),t=.0155,H=1.836,g=s.green,lining=g?PAINT.liningGreen:PAINT.lining,face=X+sal*t,door=x+sal*.0355;
 crossWall(b,'laminate',g?PAINT.warm:PAINT.wall,face,sal,w,H);crossWall(b,'laminate',lining,X-sal*t,-sal,w,H);jamb(b,X,w,H,2*t+.008);
 endFace(ctx,face,sal,w,H,front);
 const lo=Math.min(door,X-sal*t),up=Math.max(door,X-sal*t),mid=(lo+up)/2,L=up-lo;
 const V=new Wall(ctx,door,0,sal,0),K=new Wall(ctx,X-sal*t,0,-sal,0);
 for(const d of [-1,1]){
  for(const [q,o] of [[V,0],[K,0]]){q.face(g?'floor1':'floor0',g?0xd9d5cf:0x70746c,d*(w/2+.020+1.205)/2,.069,1.205-w/2-.020,.138,.0020,6);q.line(d*(w/2+.020),.141,d*1.30,.141,.006,TRIM,.0035,'metal');}
  // Hooks: a small dark plate with a bright eye.
  for(const [y,q] of [[1.440,.062],[1.120,.062],[.500,.235],[.420,.062]]){const u=d*(w/2+q);V.plate('metal',0x5e605b,u,y,.026,.050,.004,.008);V.pipe('bright',PAINT.chrome,[[u-.009,y+.006,.004],[u-.009,y-.004,.018],[u,y-.016,.020],[u+.009,y-.004,.018],[u+.009,y+.006,.004]],.0028,6,{bend:.004,steps:2});}
  // Four hooks on the bay side of the screen, each with a loop of twisted cord (383_27, 53).
  for(const [y,q,l] of [[1.420,.050,.190],[1.050,.066,.165],[.610,.110,.120],[.430,.058,.115]]){const u=d*(w/2+q);K.plate('metal',0x74776f,u,y,.024,.046,.004,.006);K.pipe('metal',0x9b9d97,[[u,y+.012,.004],[u,y+.004,.017],[u,y-.012,.016]],.0030,6,{bend:.005,steps:2});
   K.pipe('cover',0xb9b8ad,[[u-.003,y-.006,.012],[u-.011,y-.040,.015],[u-.013,y-l*.75,.014],[u-.004,y-l,.013],[u+.006,y-l*.97,.013],[u+.013,y-l*.72,.012],[u+.010,y-.040,.012],[u+.003,y-.006,.012]],.0044,6,{bend:.012,steps:2});}
  // Outer wall of the bay: a tall inspection door above the shelf and a foot lamp near the floor (383_27).
  {const O=new Wall(ctx,mid,d*1.3205,0,-d),dw=L-.110;O.bezel('metal',0x8b8d86,0,1.375,dw,.800,.006,[[0,0],[.001,.004],[.009,.005],[.012,.001]],{n:1,fill:'laminate',fillColor:lining,uv:5});O.disc('metal',0x5b5d59,-dw*.36,1.330,.009,.004,.004,14);
   const lw=Math.min(.300,dw*.72);O.bezel('base',0x7c8071,0,.182,lw,.160,.006,[[0,0],[.001,.003],[.006,.0035],[.008,.001]],{n:1,fill:'base',fillColor:0x8a8f7c});O.plate('footlamp',0xffffff,0,.186,lw*.72,.062,.004,.010,.004);O.plate('metal',0x55564f,0,.283,.050,.020,.003,.006);}
  // What the foot lamp throws on both side walls: a flat yellow green patch at knee height that dies away downwards (383_17, 27, 53).
  for(const q of [V,K]){const nx=16,ny=16,rows=[];for(let j=0;j<=ny;j++){const y=.142+.66*j/ny,row=[];for(let i=0;i<=nx;i++){const u=.45+.855*i/nx,e=((u-.82)/.150)**2+((y-.415)/(y>.415?.050:.075))**2,f=((u-.90)/.30)**2+((y-.33)/.19)**2,edge=Math.min(1,i/3,j/2,(ny-j)/3),k=edge*(.86*Math.exp(-e)+.30*Math.exp(-f));
     row.push([...q.at(d*u,y,.0009),[1+k*1.15,1+k*1.10,1-k*.18]]);}rows.push(row);}b.skin('laminate',lining,rows,{closed:false,uv:5,flip:d<0});}
  // Upright post in the outer corner and the folding shelf; one side is shown let down, the other put away.
  b.box('laminate',lining,door+sal*.052,.50,d*1.262,.100,1.00,.110);
  // Catch for the shelf, sunk into both walls: a black box with a wire lever.
  for(const q of [V,K]){q.plate('base',0x4a4c47,d*.647,.897,.082,.088,.0025,.005);q.plate('base',0x1f211f,d*.647,.897,.066,.072,.0032,.003);q.line(d*.647-.022,.880,d*.647+.022,.880,.004,0x7d7f78,.0040);q.line(d*(.647+.022),.880,d*(.647+.022),.908,.004,0x7d7f78,.0040);}
  const zi=.635,zo=1.300,xa=door+sal*.012,xe=X-sal*(t+.010),ys=.885;
  if(d>0){
   const x0=Math.min(xa,xe),x1=Math.max(xa,xe),r=.060,c=[x0+r,x1-r];
   hi.prism('laminate',g?0xd6cdb8:0xb4beb4,[[x0,d*zo],[x1,d*zo],[x1,d*(zi+r)],...Array.from({length:6},(_,i)=>{const a=i/5*Math.PI/2;return [c[1]+r*Math.cos(a),d*(zi+r-r*Math.sin(a))]}),...Array.from({length:6},(_,i)=>{const a=(1+i/5)*Math.PI/2;return [c[0]+r*Math.cos(a),d*(zi+r-r*Math.sin(a))]}),[x0,d*(zi+r)]],ys,.034,{bevel:.003,flat:true});
   hi.box('metal',0xc3c4bf,(x0+x1)/2,ys,d*(zi-.002),x1-x0-.10,.032,.006);hi.plate('metal',0x9ea09b,(x0+x1)/2,ys,d*(zi-.005),.060,.020,.004,.008,[0,Math.PI,0],{n:2});
  }else{
   hi.plate('laminate',g?0xd6cdb8:0xb4beb4,(xa+xe)/2,ys-.316,d*1.292,Math.abs(xe-xa),.592,.030,.040,[0,Math.PI*(d>0),0],{n:4,uv:5});hi.box('metal',0xc3c4bf,(xa+xe)/2,ys-.014,d*1.290,Math.abs(xe-xa),.014,.040);
  }
 }
 K.tag('notice',(sal>0?1:-1)*.88,1.52,.150,.108);
}
/** End of the car: doorway to the gangway with its own sliding leaf. */
function gangway(ctx,p,i){
 const {s,b,hi,mat,near,slides}=ctx,{x,w,side,front}=p,h=1.848,T=.0355;
 for(const f of [-1,1])crossWall(b,...skinOf(s),x+f*T,f,w,h);jamb(b,x,w,h,2*T+.010);
 const leaf=new Batch(mat),W=w+.011,k=W/2;capsuleLeaf(leaf,'laminate',0x9a998f,W,h,{pane:.323,low:.780,high:1.615});
 leaf.box('panel',RUBBER,0,h/2,-side*(k+.001),.030,h,.014);leaf.box('metal',0x8f908b,0,h/2,side*k,.031,h,.006);
 for(const f of [-1,1]){const z=-side*(k-.085);leaf.pipe('bright',PAINT.chrome,[[f*.014,1.085,z],[f*.046,1.085,z],[f*.046,.815,z],[f*.014,.815,z]],.0085,10,{bend:.024});for(const y of [1.085,.815])leaf.rod('bright',PAINT.chrome,f*.014,y,z,f*.020,y,z,.016,16);}
 const door=leaf.finish(near,'door-through'+i);door.position.x=x;slides.push(m=>{door.position.z=side*doorTravel(w)*(m.saloon??1);});
 // Sill: ribbed plate out to the end of the body.
 const e=(front?s.hi:s.lo),a=Math.min(x-.045,e),z=Math.max(x+.045,e);hi.box('metal',0xc3c4bf,(a+z)/2,.004,0,z-a,.008,w-.004);for(let q=-4;q<=4;q++)hi.rod('metal',0x8b8d88,(a+z)/2,.008,q*.09,(a+z)/2,.0088,q*.09,.0045,8);
}
/** Cupboard that fills the corner between the entry door and the gangway, its inner edge rounded. */
export function cupboard(ctx,xf,xe,dir,d,z0,kind){
 const {s,b,hi}=ctx,[skin,paint]=skinOf(s),g=s.green,slot=g&&kind==='waste',r=slot?.215:.115,ZA=z0+r+.022,ZB=ZA+.108;
 const line=[[xe,d*z0],[xf+dir*(r+.02),d*z0],...arc(xf+dir*r,d*(z0+r),r,-90*d,dir>0?-90*d-90*d:0,slot?14:9),[xf,d*(z0+r+(slot?.022:.03))]],turned=p=>d*dir>0?p:[...p].reverse(),Q=turned([...line,[xf,d*1.2],[xf,d*1.322]]);
 if(slot){
  // Green car: a dark upright slot between the rounded panel and the flat one, open above the trim, with the mouth of the bottle bin below it (383_18, 60).
  const ink=0x2b3236,deep=xf+dir*.150;
  sheet(b,skin,paint,turned(line),.072,CEIL);sheet(b,skin,paint,turned([[xf,d*ZB],[xf,d*1.2],[xf,d*1.322]]),.072,CEIL);
  sheet(b,'panel',ink,turned([[xf,d*ZA],[xf,d*ZB]]),.072,.905);
  sheet(b,'panel',0x20262a,turned([[xf,d*ZA],[deep-dir*.035,d*ZA],[deep,d*(ZA+.030)],[deep,d*(ZB-.004)],[xf,d*ZB]]),.905,CEIL);
  const f=[[xf,.905,d*ZA],[xf,.905,d*ZB],[deep,.985,d*ZB],[deep,.985,d*ZA]];if(d*dir<0)f.reverse();b.quad('panel',0x333b3f,...f);
  for(const z of [ZA,ZB])hi.pipe('metal',0x23292c,[[xf-dir*.001,.075,d*z],[xf-dir*.001,CEIL-.004,d*z]],.0035,5,{caps:false});
  for(const [c,o,q] of [[0xd9d5c8,0,.0050],[0x2a2c2e,.0056,.0018]])hi.pipe('metal',c,[[xf+dir*(r+.02+o),.074,d*(z0-.001)],[xf+dir*(r+.02+o),CEIL-.004,d*(z0-.001)]],q,6,{caps:false});
  const q=Math.PI/4,V=new Wall(ctx,xf+dir*r-dir*r*Math.cos(q),d*(z0+r)-d*r*Math.sin(q),-dir*Math.cos(q),-d*Math.sin(q));V.disc('metal',0xb4b5b0,0,.345,.026,-.003,.008,26);V.disc('base',0x6b6d69,0,.345,.0185,.005,.002,20);
 }else sheet(b,skin,paint,Q,.072,CEIL);
 sheet(b,'base',PAINT.foot,Q,0,.072);
 for(const [y,c,e] of [...(kind==='rail'?[]:slot?[[.9115,TRIM,.0042],[.8985,TRIM,.0042],[.905,0x3a3f41,.0040]]:[[.905,0x8f908a,.0028]]),[.074,TRIM,.0040]])hi.pipe('metal',c,Q.map(([x,z])=>[x,y,z]),e,5,{caps:false});
 const W=new Wall(ctx,xf,0,-dir,0),u=q=>q*d*dir;
 W.line(u(1.215),.08,u(1.215),1.98,.010,g?0xc9c5b8:TRIM,.002,'metal');
 if(kind==='waste'){
  const flap=slot?.985:.790,hole=slot?(ZA+ZB)/2:1.065,k=slot?.80:1;
  W.bezel('metal',0xb9bcba,u(flap),.755,slot?.300:.345,.215,.010,[[0,0],[.003,.012],[.016,.014],[.020,.012],[.034,.003]],{n:2,fill:'metal',fillColor:0x9fa3a3});W.tag('note',u(flap),.805,.085,.026,.0045);W.tag('waste',u(flap),.745,.128,.058,.0045);
  W.disc('metal',0xb4b7b4,u(hole),.790,.060*k,0,.007,28);W.disc('base',0x555b5d,u(hole),.790,.049*k,.006,.003,28);W.tag('bottle',u(hole),.690,.096*k,.038);
  if(slot){W.rail([[u(ZB+.020),.925,0],[u(ZB+.035),.925,.050],[u(1.175),.925,.050],[u(1.185),.925,0]],.0095,.030);W.rail([[u(1.205),.800,0],[u(1.205),.800,.056],[u(1.205),.480,.056],[u(1.205),.480,0]]);}
  else W.line(u(.590),.085,u(.590),.895,.004);W.disc('metal',0x9b9c96,u(1.150),.480,.017,0,.005,18);W.disc('base',0x4a4b46,u(1.150),.480,.010,.004,.003,14);
  W.plate('base',0x3d3f3e,u(1.262),.900,.030,.070,.006,.004);
 }else if(kind==='rail'){
  W.rail([[u(.585),.930,0],[u(.600),.930,.062],[u(1.150),.930,.062],[u(1.150),.930,0]]);W.rail([[u(1.185),.800,0],[u(1.185),.800,.056],[u(1.185),.480,.056],[u(1.185),.480,0]]);return;
 }else{
  W.bezel('metal',TRIM,u(.860),.460,.470,.750,.006,[[0,0],[.001,.004],[.010,.005],[.013,.001]],{n:1,fill:'laminate',fillColor:PAINT.wall,uv:5});
  for(const y of [.690,.520]){W.plate('base',0xf1f0ea,u(.850),y,.150,.066,.001,.004,.002,{n:1});W.tag('extinguisher',u(.850),y,.136,.038,.0038);}
  W.plate('metal',0x8b8c87,u(1.045),.330,.030,.074,.004,.006,.002);W.plate('base',0x2e302f,u(1.045),.330,.012,.036,.002,.004,.006);
  W.bezel('metal',0xb5b6b1,u(.80),1.215,.078,.150,.004,[[0,0],[.001,.004],[.008,.005],[.011,.001]],{n:1,fill:'base',fillColor:0x64686a});
 }
 W.louvre(u(slot?.985:1.115),.165,.120,.110);
}
/** Flat ceiling of a vestibule or passage: hatches, screws and round lamps. */
export function lid(ctx,x0,x1,lamps,{hatch=true}={}){
 const {hi}=ctx,y=CEIL-.0011,dark=0x77766f,q=(xa,xe,za,ze)=>hi.quad('base',dark,[xa,y,za],[xe,y,za],[xe,y,ze],[xa,y,ze]);
 for(const [x,z] of lamps){downlight(ctx,x,CEIL,z);ctx.lamps.push([x,CEIL-.01,z]);}
 if(hatch){const m=(x0+x1)/2;q(m-.0025,m+.0025,-.98,.98);for(const z of [-.36,.36])q(x0+.02,x1-.02,z-.002,z+.002);for(const x of [m-.15,m+.15])for(const z of [-.52,.52])hi.rod('base',0x33342f,x,CEIL,z,x,CEIL-.002,z,.013,12);
  for(const d of [-1,1])for(let k=0;k<7;k++)hi.box('base',0x55554f,x1-.075-k*.016,CEIL-.0006,d*.70,.007,.0012,.36);}
}
/** Slanted cover over an entry door, from the head of the door to the ceiling. */
function doorHead(ctx,d,x0,x1,xd){
 const {b,hi}=ctx,L=[[1.300,1.842],[1.250,1.842],[1.238,1.852],[1.085,CEIL]],ends=d>0?[x1,x0]:[x0,x1];
 for(let i=1;i<L.length;i++){const [p,q]=[L[i-1],L[i]],[a,e]=ends;b.quad('stone',0xa7a398,[a,p[1],d*p[0]],[e,p[1],d*p[0]],[e,q[1],d*q[0]],[a,q[1],d*q[0]],[a*5,i,e*5,i+.8]);}
 for(const [x,f] of [[x0,1],[x1,-1]]){const T=L.slice(1).map(([z,y])=>[x,y,d*z]),q=[T[0],T[1],T[2],[x,CEIL,d*1.25]];if((f>0)===(d>0))q.reverse();b.quad('base',0x8b887f,...q);}
 const z=1.1615,y=1.922,n=Math.hypot(1.238-1.085,CEIL-1.852),ny=-(1.238-1.085)/n,nz=-(CEIL-1.852)/n,h=.040,w=.185,o=.002,ey=-nz,ez=ny;
 const uv=ctx.mat.rect?.doorNote;if(uv){const P=(a,k)=>[xd+a*d*-1,y+k*ey+o*ny,d*(z+k*ez+o*nz)];hi.quad('tag',0xffffff,P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2),uv);}
}
// Car 2, Nagano end: the former sales counter on the left and the recess of the removed telephone on the right (383_55, 76; od 46; sev 08, 09).
function counterAndRecess(ctx){
 const {b,hi}=ctx,x0=8.429,x1=9.387,inner=.472,r=.255,beige=0xdfd0bb,top=0x66615b,wall=PAINT.wall;
 const turn=arc(x0+r,-inner-r,r,180,90,16),front=[[x0,-1.322],[x0,-1.2],[x0,-inner-r-.03],...turn,[x0+r+.03,-inner],[x1,-inner]];
 sheet(b,'base',PAINT.foot,front,0,.070);sheet(b,'laminate',wall,front,.070,.902);sheet(b,'laminate',wall,front,1.716,CEIL);
 const plan=(e,y,t,key,c)=>b.prism(key,c,[[x0-e,-1.300],...arc(x0+r,-inner-r,r+e,180,90,16),[x1,-inner+e],[x1,-1.300]],y,t,{flat:true,bevel:.006});
 plan(.010,.9175,.031,'gloss',top);plan(0,1.7205,.009,'laminate',0xe8ddcb);
 for(const [y,q] of [[.074,.004],[1.7195,.005]])hi.pipe('metal',TRIM,front.map(([x,z])=>[x,y,z]),q,5,{caps:false});
 // Niche: warm lit back, the folded service screen boxed into the corner.
 // The two small lamps wash the panels: bright under each lamp, dim towards the counter.
 const lamps=[x0+.185,x1-.225],glowOn=(W,c,u,w)=>{const nx=12,ny=16,rows=[];
  for(let j=0;j<=ny;j++){const y=.934+.782*j/ny,h=1.7165-y,row=[];for(let i=0;i<=nx;i++){const p=W.at(u-w/2+w*i/nx,y);let k=.70;
   for(const l of lamps){const d=Math.hypot(p[0]-l,p[2]+.790);k+=.92*Math.exp(-((d-.03-h*.22)**2)/(.010+.16*h*h+.020*h))*(1-.80*h/.782);}row.push([...p,Math.min(1.35,k)]);}rows.push(row);}
  b.skin('laminate',c,rows,{closed:false,uv:5});};
 const V=new Wall(ctx,x0,-1.298,0,1);glowOn(V,0xe6cfae,(x1-x0)/2,x1-x0);
 glowOn(new Wall(ctx,x1-.002,0,-1,0),0xe6cfae,-(1.300+inner)/2,1.300-inner);
 const bx=x0+.330,be=x1-.105,bz=-.865;
 b.box('laminate',0xe6d9c6,(bx+be)/2,1.325,(bz-1.300)/2,be-bx,.782,1.300+bz);glowOn(new Wall(ctx,bx-.0008,0,-1,0),0xead4b4,(bz-1.300)/2,1.300+bz);glowOn(new Wall(ctx,0,bz+.0008,0,1),0xf0dcbd,(bx+be)/2,be-bx);
 for(const [x,z] of [[bx,bz],[be,bz]])hi.rod('base',0xc2b299,x,.935,z,x,1.715,z,.006,8);
 const F=new Wall(ctx,0,bz,0,1);F.line(be-.150,.94,be-.150,1.71,.004,0xa99c88);F.bezel('base',0xd9cbb5,be-.235,1.385,.072,.150,.012,[[0,0],[.003,.008],[.012,.009],[.018,.002]],{n:3,fill:'metal',fillColor:0xc9cac7});F.plate('base',0x3a3b39,be-.235,1.385,.012,.095,.003,.004,.003);
 for(const [x,z] of [[bx+.02,bz-.02],[be+.02,bz-.02]])hi.plate('metal',0x6d6e69,x,.940,z,.050,.030,.012,.004,[0,0,0],{n:1});
 for(const [x,z] of [[x0,-1.302],[x1,-inner]])b.box('metal',TRIM,x+(x===x0?.004:-.010),1.325,z+(x===x0?.014:-.012),.022,.790,.026);
 for(const x of [x0+.185,x1-.225])downlight(ctx,x,1.7155,-.790,.040,'warm',0xffe2b4);
 // Rail round the edge of the counter, down beside the door.
 hi.pipe('bright',PAINT.chrome,[[x0+.004,.500,-1.262],[x0-.066,.500,-1.262],[x0-.066,.888,-1.262],...arc(x0+r,-inner-r,r+.066,180,90,14).map(([x,z])=>[x,.888,z]),[x1-.045,.888,-inner+.066],[x1-.045,.888,-inner+.004]],.0150,12,{bend:.045,steps:4});
 hi.rod('bright',PAINT.chrome,x0+.002,.500,-1.262,x0-.006,.500,-1.262,.026,18);
 const W=new Wall(ctx,x0,0,-1,0);
 W.bezel('metal',0xb4b8b8,-1.045,.735,.270,.215,.010,[[0,0],[.003,.012],[.014,.014],[.020,.012],[.034,.003]],{n:2,fill:'metal',fillColor:0x9da2a3});W.tag('waste',-1.045,.735,.120,.055,.0045);
 const on=a=>{const q=a*Math.PI/180;return new Wall(ctx,x0+r-r*Math.cos(q),-inner-r+r*Math.sin(q),-Math.cos(q),Math.sin(q));};
 {const q=on(33);q.disc('metal',0xaeb1ae,0,.735,.058,-.004,.012,30);q.disc('base',0x5b6162,0,.735,.047,.006,.004,30);on(66).tag('bottle',0,.742,.092,.036,.004);}
 const E=new Wall(ctx,0,-inner,0,1);E.line(x0+r+.075,.08,x0+r+.075,.90,.006,0x6e6f6a);E.disc('metal',0xa9aaa5,x0+r+.030,.455,.028,0,.006,24);E.disc('base',0x4c4d49,x0+r+.030,.455,.018,.005,.003,20);
 // Telephone side: tall panel with a framed recess, a rail, and cupboards below.
 const xp=x0+.008,rr=.085,zi=inner,o0=.585,o1=1.235,y0=.825,y1=1.725,dp=.215;
 const edge=[[x1,zi],[xp+rr+.02,zi],...arc(xp+rr,zi+rr,rr,-90,-180,8),[xp,zi+rr+.012],[xp,o0]];
 sheet(b,'base',PAINT.foot,[...edge,[xp,1.2],[xp,1.322]],0,.070);sheet(b,'laminate',wall,edge,.070,CEIL);
 sheet(b,'laminate',wall,[[xp,o1],[xp,1.322]],.070,CEIL);sheet(b,'laminate',wall,[[xp,o0],[xp,o1]],.070,y0);sheet(b,'laminate',wall,[[xp,o0],[xp,o1]],y1,CEIL);
 const R=new Wall(ctx,xp,0,-1,0),B=new Wall(ctx,xp+dp,0,-1,0),zc=(o0+o1)/2;
 B.face('laminate',0xd0d1cc,zc,(y0+y1)/2,o1-o0,y1-y0);
 b.quad('laminate',0xcfd0cb,[xp,y0,o0],[xp,y0,o1],[xp+dp,y0,o1],[xp+dp,y0,o0]);b.quad('laminate',0xb9bab4,[xp,y1,o1],[xp,y1,o0],[xp+dp,y1,o0],[xp+dp,y1,o1]);
 b.quad('laminate',0xc6c7c1,[xp,y0,o0],[xp+dp,y0,o0],[xp+dp,y1,o0],[xp,y1,o0]);b.quad('laminate',0xc6c7c1,[xp+dp,y0,o1],[xp,y0,o1],[xp,y1,o1],[xp+dp,y1,o1]);
 R.bezel('metal',TRIM,zc,(y0+y1)/2,o1-o0+.044,y1-y0+.044,.014,[[0,0],[.002,.009],[.020,.010],[.024,-.004]],{n:3});
 B.bezel('metal',0xb9bab5,zc+.03,1.505,.330,.235,.006,[[0,0],[.002,.030],[.016,.032],[.020,.024]],{n:1,fill:'gloss',fillColor:0xd9dcda});
 B.plate('laminate',0xc2c3be,zc+.03,1.130,.370,.330,.003,.003);for(const q of [-.165,.165])for(const y of [.985,1.275])B.disc('metal',0x84857f,zc+.03+q,y,.006,.003,.002,8);
 R.rail([[o0-.030,.800,0],[o0-.030,.800,.058],[1.262,.800,.058],[1.262,.480,.058],[1.262,.480,0]],.0150,.045);
 for(const [a,e] of [[.560,.880],[.888,1.215]])R.bezel('metal',0xaeafaa,(a+e)/2,.420,e-a,.640,.004,[[0,0],[.001,.003],[.006,.004],[.009,.001]],{n:1,fill:'laminate',fillColor:wall,uv:5});
 R.plate('base',0xf1f0ea,.700,.625,.130,.056,.001,.004,.002,{n:1});R.tag('extinguisher',.700,.625,.118,.033,.0038);R.plate('metal',0x8b8c87,.835,.400,.032,.082,.004,.006,.002);R.plate('base',0x2e302f,.835,.400,.013,.040,.002,.004,.006);
 // Passage beyond, with staff doors on either hand.
 const end=10.3095;
 for(const d of [-1,1]){const a=x1;sheet(b,'laminate',wall,d<0?[[a,d*inner],[end,d*inner]]:[[end,d*inner],[a,d*inner]],.070,CEIL);sheet(b,'base',PAINT.foot,d<0?[[a,d*inner],[end,d*inner]]:[[end,d*inner],[a,d*inner]],0,.070);
  const P=new Wall(ctx,0,d*inner,0,-d),u=x=>-d*x;P.staffDoor(u(9.735),.560,1.80,{hand:d,leaf:0x98958a});P.line(u(10.09),.08,u(10.09),1.98,.006,0x9d9e98,.0015);}
 lid(ctx,x0,end,[[8.92,0],[9.86,0]],{hatch:false});
 for(const z of [-.30,.30])hi.quad('base',0x55554f,[8.60,CEIL-.0012,z-.006],[9.05,CEIL-.0012,z-.006],[9.05,CEIL-.0012,z+.006],[8.60,CEIL-.0012,z+.006]);
}
/** Car 4, Nagoya end: a passage without an entry door. The drinks machine of 2015 (sev 10) is gone; its place is closed by a plain panel here. */
function passage4(ctx){
 const {b}=ctx,x0=-10.3095,x1=ctx.s.aft-.0355,z=.462;
 for(const d of [-1,1]){sheet(b,'laminate',PAINT.wall,d<0?[[x0,d*z],[x1,d*z]]:[[x1,d*z],[x0,d*z]],.070,CEIL);sheet(b,'base',PAINT.foot,d<0?[[x0,d*z],[x1,d*z]]:[[x1,d*z],[x0,d*z]],0,.070);
  const P=new Wall(ctx,0,d*z,0,-d),u=x=>-d*x;
  if(d<0)P.staffDoor(u(-9.560),.580,1.80,{hand:-1});
  else{
   P.line(u(-9.345),.08,u(-9.345),1.98,.010,TRIM,.002,'metal');P.line(u(x1-.005),.905,u(-9.345),.905,.005);
   P.disc('metal',0xaeb1ae,u(-9.200),.790,.055,0,.007,28);P.disc('base',0x555b5d,u(-9.200),.790,.045,.006,.003,28);P.tag('bottle',u(-9.200),.700,.090,.036);P.disc('metal',0x9b9c96,u(-9.270),.470,.016,0,.005,16);
   P.bezel('metal',TRIM,u(-9.800),.955,.800,1.760,.006,[[0,0],[.002,.008],[.020,.009],[.024,.001]],{n:1,fill:'laminate',fillColor:0xd3d4cf,uv:5});P.louvre(u(-9.800),.190,.360,.130);
  }}
 lid(ctx,x0,x1,[[-9.62,0]],{hatch:false});
}
export function deck(ctx){
 const {s,hi,b}=ctx;
 s.portals.forEach((p,i)=>p.end?gangway(ctx,p,i):saloonDoor(ctx,p,i));
 if(s.no===2)counterAndRecess(ctx);if(s.no===4)passage4(ctx);
 for(const {x,w} of s.doors){
  const fore=x>0,wall=fore?s.fore+.0355:s.aft-.0355,edge=x+(fore?1:-1)*(w/2+.042);
  // What closes the vestibule on its far side.
  const far=s.no===2&&fore?8.437:s.no===1||s.no===5&&!fore?s.wc.start:s.no===6&&!fore?s.cab.partition+.022:edge,lo=Math.min(wall,far),up=Math.max(wall,far);
  if(far===edge){const e=(fore?s.hi:s.lo)+(fore?-1:1)*.0905,end=s.portals.find(p=>p.end&&p.front===fore);for(const d of [-1,1])cupboard(ctx,edge,e,fore?1:-1,d,end.w/2+.022,d>0?'waste':'extinguisher');}
  for(const d of [-1,1]){doorHead(ctx,d,lo,up,x);
   // Worn mat in front of the door.
   hi.quad('floor1',0xfff8ee,[x-w/2-.03,.0012,d*1.185-(d>0?.36:0)],[x-w/2-.03,.0012,d*1.185+(d>0?0:.36)],[x+w/2+.03,.0012,d*1.185+(d>0?0:.36)],[x+w/2+.03,.0012,d*1.185-(d>0?.36:0)],[0,0,2,4]);}
  lid(ctx,lo,up,[[x-(fore?1:-1)*.05,-.64],[x-(fore?1:-1)*.05,.64]]);
  // Black air slot along the ceiling in front of either entry door of the Green car (383_18).
  if(s.green)for(const d of [-1,1]){const z=d*.990,a=lo+.09,e=up-.09;hi.box('panel',0x1b1d1d,(a+e)/2,CEIL-.0012,z,e-a,.0024,.074);for(const q of [-.018,0,.018])hi.box('panel',0x3a3d3c,(a+e)/2,CEIL-.0034,z+q,e-a,.003,.004);}
 }
}
