import {SATIN} from './parts.js';
import {layout} from '../a/layout.js';
import {roomFace} from '../a/entry-door.js';
import {crewRoom} from '../a/crew-door.js';
import {lin,smooth} from '../a/form.js';
import {HEM} from './mesh.js';
import {CARPET,LINO} from './finish.js';
import {SHAPE,CAB6_TAPER,cabNarrow,partition} from '../a/profile.js';
import {CAP0,JOIN_RIGHT,sideAt,roofAt,liningGap as gap,liningAt} from '../a/kuro-section.js';
/* Cross-section of the saloon, half of it, [y,z] from the floor and the centre line. Read from the end walls in Commons 73
 * and photo 383_52, which agree at 1.2 m of display width: lamps z .25-.585, rack edge z .84, cove down to the rack at 1.20. */
export const LAMP=[.250,.585],RACK={edge:.840,y:1.662,wall:1.205};
const PANEL=[[2.070,0],[2.070,.196],[2.0725,.214],[2.082,.228],[2.110,.234]],
 GLOW=[[2.112,.250],[2.086,.259],[2.068,.292],[2.052,.35],[2.041,.42],[2.034,.49],[2.034,.545],[2.042,.572],[2.058,.585]],
 COVE=[[2.034,.654],[2.016,.80],[1.997,.93],[1.982,1.02],[1.966,1.085],[1.939,1.137],[1.897,1.172],[1.840,1.191],[1.735,1.202],[1.650,1.206]];
/** Slate of the crew cabs, walls and ceiling alike (Commons 67; hobidas 2). */
const CAB=0x5a5f64;
const MINT=0xb6c7ba,CREAM=0xecebdf;
function floor(ctx) {
 const {s,b,hi}=ctx;
 function paving(x0,x1,g,e0=1.327,e1=e0){
  if(x1<=x0)return;const cab=s.cab&&(s.no===1?(x0+x1)/2>s.cab.partition:(x0+x1)/2<s.cab.partition),deck=!g&&!cab;
  const edge=Math.min(e0,e1);
  const L=x1-x0,mid=(x0+x1)*.5;
  b.box('base',0x554f46,mid,-.011,0,L,.019,2*edge-.014);
  // Ordinary cars: glossy terracotta path between dark, speckled sheet that also runs up the foot of the wall.
  // The Green car is laid with carpet tiles from wall to wall.
  const green=s.green&&g,z=green?.25:.265,fm=green?'floor1':deck?'deckFloor':'floor0',scale=green?CARPET:deck?6:LINO,tone=g?(s.green?0xffffff:0x565850):cab?0x8b918d:s.green?0xb5a47c:0x8b7d64;
  const rug=(z0,z1,key,tint)=>b.quad(key,tint,[x0,0,z0],[x0,0,z1],[x1,0,z1],[x1,0,z0],[z0*scale,x0*scale,z1*scale,x1*scale]);
  rug(-z,z,g&&!s.green?'aisle':fm,g&&!s.green?0xa57665:tone);
  for(const d of [-1,1]){
   const i=d*z,o=d*(edge-(e0===e1?0:.004));
   rug(Math.min(i,o),Math.max(i,o),fm,tone);
   // Tapered strip along a wall that draws in.
   if(e0!==e1){const q=[[x0,0,o],[x0,0,d*e0],[x1,0,d*e1],[x1,0,o]],w=[o*scale,d*edge*scale];
    if(d>0)b.quad(fm,tone,...q,[w[0],x0*scale,w[1],x1*scale]);else b.quad(fm,tone,q[1],q[0],q[3],q[2],[w[1],x0*scale,w[0],x1*scale]);}
  }
 }
 // The Nagoya cab narrows toward the nose: its floor runs 4 mm in under the lining all the way.
 if(s.no===6){const turn=-CAB6_TAPER[0],end=s.cab.partition,X=turn>s.left&&turn<end?[...lin(s.left,turn,8),...lin(turn,end,3).slice(1)]:lin(s.left,end,11),edge=x=>lining6(s.car.floor,x,0)+.004;for(let i=1;i<X.length;i++)paving(X[i-1],X[i],false,edge(X[i-1]),edge(X[i]));paving(X.at(-1),s.aft,false);}else paving(s.left,s.aft,false);paving(s.aft,s.fore,true);
 // So does the panorama cab, below the waist: the slab stops 8 mm short of the skin.
 if(s.no===1&&s.right>CAP0){const edge=x=>Math.min(1.327,sideAt(x,s.car.floor-.02)-.008),X=[Math.max(s.fore,CAP0),...lin(Math.max(s.fore,CAP0),s.right,6).slice(1)];if(s.fore<CAP0)paving(s.fore,CAP0,false);for(let i=1;i<X.length;i++)paving(X[i-1],X[i],false,edge(X[i-1]),edge(X[i]));}else paving(s.fore,s.right,false);
 for(const {x,w} of s.doors)for(const d of [-1,1]){
  // Threshold plate: it stops behind the sliding leaf, whose step outside is part of the body.
  b.box('metal',0xaaa7a0,x,.009,d*1.234,w,.018,.076);
  for(let k=0;k<3;k++)hi.box('base',0x5b5c5e,x,.0188,d*(1.222+.018*k),w,.002,.006);
 }
}
/** Cab lining of the panoramic car: the saloon section carried forward, held clear of
 * the skin where the roof drops and the shoulders turn in. */
const shoulder=(fl,x,y)=>liningAt(x,y+fl);
/** Stations shared by the curved ceiling and wall of the panoramic cab: no T joints, no pinholes. */
const LONG=JOIN_RIGHT+.025,inCab=o=>o.kind==='cab'||o.kind==='crew';
const browX=s=>partition(s.fore,9.44,[...lin(s.fore,8.2,4),...lin(8.2,9.44,18),8.957,8.963,LONG,...[-1,1].flatMap(d=>layout(s.no,d).windows.filter(inCab).map(w=>w.kind==='crew'?crewRoom(w):w).flatMap(o=>[o.x-o.w*.5,o.x+o.w*.5]))]);
const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const under=(fl,x,y,z)=>{const top=w=>x>CAP0?roofAt(x,w)-fl-gap(x)*1.15:9,h=Math.min(y,top(0)),w=Math.max(0,Math.min(z,shoulder(fl,x,h)));return [Math.min(h,top(w)),w];};
/** Half width of the lining of the gangway car, which is drawn in toward the nose. */
const lining6=(fl,x,y)=>{const h=Math.min(y+fl,3.045);return Math.min(1.325,SHAPE(h)-(x<-CAB6_TAPER[0]?cabNarrow(x,h):0)-.047);};
function brow(ctx,d,profile){
 // Stations on both sides of the edges of the lamp housing keep it a crisp box.
 const section=profile.flatMap((p,i)=>i?[...[.600,.604,1.001,1.005].filter(z=>z>profile[i-1][1]&&z<p[1]).map(z=>[profile[i-1][0]+(p[0]-profile[i-1][0])*(z-profile[i-1][1])/(p[1]-profile[i-1][1]),z]),p]:[p]);
 const {s,b}=ctx,fl=s.car.floor,xs=browX(s);
 // Ahead of the seats the ceiling comes down to a level panel at the height of the panes, below the housings of the roof lamps (hobidas 3, Commons 67).
 const at=(x,i)=>{const [y,z]=under(fl,x,...section[i]),t=ease(8.50,8.955,x);return [x,Math.min(y,t>0?2.13+(2.915-fl-2.13)*t:9),z*d];};
 for(let j=1;j<xs.length;j++)for(let i=1;i<section.length;i++){
  const q=[at(xs[j-1],i-1),at(xs[j-1],i),at(xs[j],i),at(xs[j],i-1)];if(d>0)q.reverse();
  // Clipped points may coincide: start the quad at its widest corner, so that it has a normal.
  const size=k=>{const [a,b,c]=[q[(k+3)%4],q[k],q[(k+1)%4]],u=a.map((v,i)=>v-b[i]),w=c.map((v,i)=>v-b[i]);return Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]);};
  let k=0;for(let n=1;n<4;n++)if(size(n)>size(k)*1.05)k=n;
  if(size(k)>1e-6)b.quad('base',CAB,...q.slice(k),...q.slice(0,k));
 }
}
function ceiling(ctx) {
 const {s,b,hi}=ctx,[aft,fore]=s.seating,L=fore-aft;
 // The panoramic brow falls away here; a full-length lining pierced the roof.
 const tip=s.green?s.right-.17:s.right;
 const section=[[2.086,0],[2.084,.316],[2.074,.394],[2.057,.449],[2.055,.72],[2.035,.917],[2.004,1.042],[1.978,1.133],[1.916,1.238],[1.873,1.288],[1.825,1.325]];
 const run=(key,c,a,e,line,d,shade=()=>1)=>{const A=line.map(([y,z],i)=>[a,y,d*z,shade(i)]),E=line.map(([y,z],i)=>[e,y,d*z,shade(i)]);b.skin(key,c,[A,E],{closed:false,flip:d>0});};
 const shell=s.green?0xe3e1d7:0xe3e5df,middle=s.green?0xe9e8df:0xeef0ea;
 for(const d of [-1,1]) {
  if(s.green)brow(ctx,d,section);
  // Over both vestibules and the cab the lining is a plain vault.
  for(let i=1;i<section.length;i++){
   const [p,q]=section[i-1],[r,t]=section[i];
   for(const [a,e,cab] of [...(s.no===6?[[s.left,s.cab.partition,1],[s.cab.partition,aft,0]]:[[s.left,aft,0]]),...(s.green?[]:[[fore,s.right,0]])])b.rail('base',cab?CAB:0xe3e2db,a,e,[p,q*d],[r,t*d],d<0);
  }
  run('base',middle,aft,fore,PANEL,d,i=>i>3?.6:1);
  run('base',shell,aft,fore,COVE,d,i=>1-.10*Math.max(0,i-4)/5);
  // Lamp trough: moulded lens between a dark reveal and a pair of bright rails with the air slot between them.
  run('tube',0xfffdf6,aft,fore,GLOW,d);
  b.rail('base',0x5b5d58,aft,fore,[2.110,.234*d],[2.112,.252*d],d<0);
  b.rail('base',0x43463f,aft,fore,[2.060,.583*d],[2.060,.600*d],d<0);
  run('metal',0xb9bab2,aft,fore,[[2.060,.599],[2.034,.600],[2.031,.622],[2.052,.624]],d);
  b.rail('base',0x2e312d,aft,fore,[2.052,.623*d],[2.052,.643*d],d<0);
  run('metal',0xc6c7bf,aft,fore,[[2.052,.642],[2.033,.643],[2.033,.655]],d);
  const n=Math.max(1,Math.round(L/1.2)),l=L/n,offset=n%2;
  for(let k=1;k<n;k++){
   const x=aft+l*k,band=(half,paint,lift)=>{for(let i=1;i<GLOW.length;i++)hi.rail('laminate',paint,x-half,x+half,[GLOW[i-1][0]-lift,GLOW[i-1][1]*d],[GLOW[i][0]-lift,GLOW[i][1]*d],d<0);};
   if(s.green&&(k+offset)%2){
    // Every 2.4 m the line of lenses is broken by a cream panel half a metre long with a square amber lamp in it (Commons 72, 383_16).
    band(.245,0xe6dfca,.003);for(const e of [-1,1])for(let i=1;i<GLOW.length;i++)hi.rail('laminate',0xa8a18d,x+e*.245-.003,x+e*.245+.003,[GLOW[i-1][0]-.0036,GLOW[i-1][1]*d],[GLOW[i][0]-.0036,GLOW[i][1]*d],d<0);
    hi.bezel('base',0xd8d0b8,x,2.0365,d*.425,.330,.322,.034,[[0,0],[.002,.004],[.009,.0045],[.013,.001]],[Math.PI/2+d*.09,0,0],{n:4,fill:'amber',fillColor:0x4c3c1c});
   }else band(.0026,0xd3d2c8,.001);
   if(k%2===0){
    // Panel joints: straight across the soffit, round the cove and down behind the rack.
    for(let i=1;i<COVE.length;i++)hi.rail('base',0xb7b8b0,x-.0040,x+.0040,[COVE[i-1][0]-.0012,(COVE[i-1][1]-.0008)*d],[COVE[i][0]-.0012,(COVE[i][1]-.0012)*d],d<0);
    hi.rail('base',0xc4c5bd,x-.0036,x+.0036,[2.0692,0],[2.0692,.196*d],d<0);
   }
  }
  // Access covers at either end of the cove, with their two quarter turns; a loudspeaker beside one of them.
  const at=q=>{let r=0;for(let i=1;i<COVE.length;i++){const [y0,z0]=COVE[i-1],[y1,z1]=COVE[i],g=Math.hypot(y1-y0,z1-z0);if(q<=r+g||i===COVE.length-1){const t=(q-r)/g,ny=-(z1-z0)/g,nz=(y1-y0)/g;return [y0+(y1-y0)*t+ny*.0012,z0+(z1-z0)*t+nz*.0012];}r+=g;}};
  const trace=(pts,w,paint)=>{for(let i=1;i<pts.length;i++){const [x0,q0]=pts[i-1],[x1,q1]=pts[i],g=Math.hypot(x1-x0,q1-q0),px=-(q1-q0)/g*w/2,pq=(x1-x0)/g*w/2,P=(x,q)=>{const [y,z]=at(q);return [x,y,z*d]},Q=[P(x0+px,q0+pq),P(x0-px,q0-pq),P(x1-px,q1-pq),P(x1+px,q1+pq)];
   const u=Q[1].map((v,j)=>v-Q[0][j]),w2=Q[3].map((v,j)=>v-Q[0][j]),cy=u[2]*w2[0]-u[0]*w2[2];if(cy>0)Q.reverse();hi.quad('base',paint,...Q);}};
  for(const [x,t] of [[aft+.10,1],[fore-.10,-1]]){
   const arc=[];for(let k=0;k<=5;k++){const a=k*Math.PI/10;arc.push([x+t*(.62+.10*Math.sin(a)),.455+.10*(1-Math.cos(a))]);}
   trace([[x,.455],[x+t*.3,.455],...arc,[x+t*.72,.66]],.006,0xb2b3ab);
   for(const [u,q] of [[.40,.54],[.47,.52]]){const [y,z]=at(q);hi.rod('metal',0x6d706a,x+t*u,y,z*d,x+t*u,y-.002,(z-.004)*d,.007,8);}
  }
  {const x=fore-2.05,[y,z]=at(.575);hi.plate('base',0xd3d4cb,x,y,(z-.004)*d,.105,.125,.008,.006,[d>0?Math.PI-.30:.30,0,0],{n:1});hi.plate('base',0xa9aaa1,x,y-.001,(z-.009)*d,.078,.094,.002,.003,[d>0?Math.PI-.30:.30,0,0],{n:1});}
 }
 for(let [u,v] of [[s.left,aft],[fore,tip]]){
  if(s.green&&u===s.fore)v=8.45; // the flat panel stops where the brow begins
  const x=.5*(u+v),l=v-u;
  if(l<.14)continue;
  b.box('base',s.green&&u===s.fore||s.no===6&&u===s.left?CAB:0xe4e4df,x,2.01,0,l,.037,2.233);
 }
}
/** Luggage rack: a solid shelf whose underside carries framed smoked panes, and the air duct that closes it to the wall. */
function railings(ctx,d) {
 const {s,b,hi}=ctx,lo=s.seating[0]+(s.baggage.in>0?.018:.038),up=s.seating[1]-(s.baggage.in>0?.038:.018),L=up-lo,x=(lo+up)*.5,g=s.green;
 const ivory=g?0xcfc7b3:0xc6c7be,F=RACK.edge,y=RACK.y,low=[1.6405,F+.022],back=[1.626,1.092];
 const run=(key,c,line)=>b.skin(key,c,[lo,up].map(q=>line.map(([yy,z,k=1])=>[q,yy,d*z,k])),{closed:false,flip:d>0});
 b.box('base',0x2d2e2e,x,y+.001,d*(F+.008),L,.034,.016);
 run('metal',0xd3d4ce,[[1.6800,F],[1.6835,F-.0006],[1.6905,F+.002],[1.6925,F+.012],[1.690,F+.030]]);
 run('metal',0xaeb0aa,[[1.6345,F+.024],[1.6345,F+.004],[1.6400,F-.0006],[1.6460,F]]);
 b.quad('base',0xb9b8ae,...(d>0?[[lo,1.688,F+.02],[lo,1.676,1.21],[up,1.676,1.21],[up,1.688,F+.02]]:[[up,1.688,-F-.02],[up,1.676,-1.21],[lo,1.676,-1.21],[lo,1.688,-F-.02]]));
 run('base',ivory,[[...low],[...back]]);
 run('base',0x3c3e3a,[[1.626,1.092],[1.640,1.096],[1.640,1.106],[1.622,1.108]]);
 run('base',g?0xd9d1bb:0xd6d8cf,[[1.622,1.107],[1.602,1.110],[1.580,1.121],[1.563,1.142],[1.553,1.175],[1.549,1.215],[1.548,1.327]]);
 for(const e of [lo,up])b.box('base',ivory,e+(e===lo?.004:-.004),1.664,d*(F+.17),.008,.05,.34);
 const slope=Math.atan2(back[0]-low[0],back[1]-low[1]),pane=(X,w)=>{
  const z=(F+1.105)*.5+.012,yy=low[0]+(z-low[1])*Math.tan(slope);
  hi.bezel('base',g?0xd2cab6:0xc9cac0,X,yy,d*z,w,.176,.034,[[0,-.002,.7],[0,.0075,.95],[.007,.0095,1],[.020,.0095,1],[.031,-.0005,.62]],[Math.PI/2-d*slope,0,0],{n:3,fill:'shelfpane',fillColor:g?0x858a86:0x74777a});
 };
 for(let i=0;i<s.rows;i++){
  const p=s.row1-i*s.pitch,put=(X,w)=>{if(X-w/2>lo+.02&&X+w/2<up-.02)pane(X,w)};
  if(g){
   // Per row two panes and a reading-lamp unit with slotted ends (383_14).
   for(const q of [.12,-.28])put(p+q,.285);
   const c=Math.min(up-.17,p+.50),zz=d*((F+1.105)*.5+.012),yy=1.6305;
   hi.plate('base',0xd9d3c3,c,yy,zz,.330,.090,.012,.012,[Math.PI/2-d*slope,0,0],{n:2});
   for(const e of [-1,1]){
    hi.plate('base',0x3a3b38,c+e*.098,yy-.006,zz,.088,.050,.003,.006,[Math.PI/2-d*slope,0,0],{n:1});
    for(let k=-1;k<=1;k++)hi.box('panel',k?0x5b5c58:0x34373a,c+e*.098+k*.024,yy-.0078,zz,.010,.003,.038);
   }
   hi.rod('metal',0x9d9d94,c,yy-.005,zz,c,yy-.010,zz,.013,14);
  }else for(const q of [.22,-.28])put(p+q,.300);
  if(s.no===2&&i===0&&d>0)hi.tag('wheelchair',p-.216,1.6625,d*(F-.0008),.031,.031,0,-d);
  hi.tag('row'+(i+1)+(d===1?1:0),p,1.6625,d*(F-.0008),.231,.036,0,-d);
 }
}
function windows(ctx,d) {
 const {s,b,hi}=ctx,{left,right}=s;
 const openings=[...layout(s.no,d).windows.map(w=>w.kind==='crew'?crewRoom(w):w),...s.doors.map(o=>({...o,y:o.y+o.h*.5,kind:'door'}))].sort((a,b)=>a.x-b.x);
 const wcolor=0xdfe0da,panes=openings.filter(o=>o.kind==='saloon'),EDGE=s.green?.200:.225,edge0=Math.min(...panes.map(o=>o.x-o.w*.5))-EDGE,edge1=Math.max(...panes.map(o=>o.x+o.w*.5))+EDGE,ledge=panes[0].y-panes[0].h*.5-s.car.floor-(s.green?.052:.092);
 // Saloon panels: pale green laminate below the panes and at both ends, cream round the windows; all cream in the Green car.
 const cells=(x0,x1,y0,y1,put)=>{for(const [a,e,q] of [[-99,s.aft,0],[s.aft,edge0,1],[edge0,edge1,2],[edge1,s.fore,1],[s.fore,99,0]]){const A=Math.max(a,x0),E=Math.min(e,x1);if(E-A<1e-4)continue;
  if(q===0)put(A,E,y0,y1,s.green?a<0?SATIN:CREAM:wcolor);else if(q===1)put(A,E,y0,y1,s.green?CREAM:MINT);else {put(A,E,y0,Math.min(y1,ledge),s.green?0xdedbd0:MINT);put(A,E,Math.max(y0,ledge),y1,CREAM);}}};
 // Panoramic cab: the lining follows the skin inwards, and beside the long pane of the
 // left-hand seat (d>0) it is only a low board.
 const long=LONG,sill=1.765-s.car.floor;
 const near=openings.filter(inCab),gridX=browX(s),gridY=[...lin(0,1.8,15),sill,...near.flatMap(o=>[o.y-o.h*.5-s.car.floor,o.y+o.h*.5-s.car.floor])];
 function skirt(x0,x1,y0,y1){
  if(x1<=x0)return;
  if(d>0&&x1>long&&y1>sill){if(x0<long)skirt(x0,long,y0,y1);skirt(Math.max(x0,long),x1,y0,Math.min(y1,sill));return;}
  if(y1<=y0)return;
  // One set of stations for every piece, so that neighbours share all their corners.
  const xs=partition(x0,x1,gridX),ys=partition(y0,y1,gridY),at=(x,y)=>[x,y,d*Math.min(1.325,shoulder(s.car.floor,x,y))];
  for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){const q=[at(xs[i-1],ys[j-1]),at(xs[i-1],ys[j]),at(xs[i],ys[j]),at(xs[i],ys[j-1])];if(d<0)q.reverse();b.quad('base',CAB,...q);}
 }
 // The gangway cab is drawn in toward the nose; its lining stays inside that skin.
 function drawn(x0,x1,y0,y1){
  if(x1<=x0)return;const turn=-CAB6_TAPER[0],Y=lin(y0,y1,Math.max(1,Math.ceil((y1-y0)/.12))),X=x1>turn&&x0<turn?[...lin(x0,turn,4),x1]:lin(x0,x1,4),at=(x,y)=>[x,y,d*lining6(s.car.floor,x,y)];
  for(let i=1;i<X.length;i++)for(let j=1;j<Y.length;j++){const q=[at(X[i-1],Y[j-1]),at(X[i-1],Y[j]),at(X[i],Y[j]),at(X[i],Y[j-1])];if(d<0)q.reverse();b.quad('base',CAB,...q);}
 }
 function line(x0,x1,y0,y1){
  if(x1-x0<=.0001||y1-y0<=.0001)return;
  const cut=s.cab?s.cab.partition:100,Y=[y0,...HEM.filter(v=>v>y0+.001&&v<y1-.001),y1],panel=(a,e,u,v,paint)=>{if(v-u>1e-4)b.face(paint===SATIN?'satin':'laminate',paint,(a+e)*.5,(v+u)*.5,d*1.325,e-a,v-u,0,-d,[a*5,u*5,e*5,v*5])},f=(a,e)=>{if(e>a)for(let i=1;i<Y.length;i++)cells(a,e,Y[i-1],Y[i],panel)};
  if(s.green){f(x0,Math.min(x1,cut));skirt(Math.max(cut,x0),x1,y0,y1);}
  else if(s.no===6){drawn(x0,Math.min(x1,cut),y0,y1);f(Math.max(cut,x0),x1)}
  else f(x0,x1);
 }
 // The leaf leans in with the body at its foot: door posts and the lining over the pocket draw in before it.
 const lean=(v,z)=>Math.min(z,roomFace(v+s.car.floor)-.009),FOOT=[0,.05,.10,.15,.20,.24,.30],HEAD=[1.26,1.40,1.52,1.60,1.68,1.76,1.825,1.876];
 function post(o,mat,paint,x,w,out,into,least){
  const ys=[...FOOT,...HEAD],a=x-w*.5,e=x+w*.5,zo=v=>lean(v,out),zi=v=>Math.min(into,zo(v)-least),Q=(...q)=>{if(d<0)q.reverse();o.quad(mat,paint,...q);};
  for(let i=1;i<ys.length;i++){const u=ys[i-1],v=ys[i];
   Q([a,u,d*zi(u)],[a,v,d*zi(v)],[e,v,d*zi(v)],[e,u,d*zi(u)]);
   Q([a,u,d*zo(u)],[a,v,d*zo(v)],[a,v,d*zi(v)],[a,u,d*zi(u)]);
   Q([e,u,d*zi(u)],[e,v,d*zi(v)],[e,v,d*zo(v)],[e,u,d*zo(u)]);
  }
 }
 function pocket({x,w,slide}){
  const t=slide,a=x+t*w*.5,far=a+t*(w+.030);
  for(const [x0,x1] of [[Math.max(left,s.no===6?s.cab.partition+.020:-1e3,Math.min(a,far)),Math.min(Math.max(a,far),s.aft)],[Math.max(Math.min(a,far),s.fore),Math.min(right,Math.max(a,far))]]){
   if(x1-x0<.02)continue;
   for(const [ys,paint] of s.green?[[FOOT,SATIN],[[.30,...HEAD],SATIN]]:[[FOOT,0xb9b6ad],[HEAD,wcolor]])for(let i=1;i<ys.length;i++){const u=ys[i-1],v=ys[i],z=q=>d*Math.min(1.3245,lean(q,1.325)-.003);if(Math.max(d*z(u),d*z(v))>1.3240)continue;
    const q=[[x0,u,z(u)],[x0,v,z(v)],[x1,v,z(v)],[x1,u,z(u)]];if(d<0)q.reverse();b.quad(s.green?'satin':'base',paint,...q);
    for(const e of [x0,x1]){const c=[[e,u,d*1.325],[e,v,d*1.325],[e,v,z(v)],[e,u,z(u)]];if((e===x1)===(d>0))c.reverse();b.quad(s.green?'satin':'base',paint,...c);}
   }
  }
 }
 for(const o of s.doors)pocket(o);
 let cursor=left;
 for(const {x,w,y,h,kind,row=0} of openings){
  const lo=Math.max(left,x-w*.5),up=Math.min(right,x+w*.5),y0=y-h*.5-s.car.floor,y1=y+h*.5-s.car.floor;
  if(lo>=up)continue;
  line(cursor,lo,0,1.825);
  line(lo,up,0,Math.min(1.825,y0));
  if(kind!=='door')line(lo,up,y1,1.825);
  if(kind==='door'){
   // The lining below the curved header is not carried across the doorway.
   b.box('base',0xd9d3ca,x,1.87,d*1.283,w,.086,.038);
  }
  cursor=up;
  if(kind==='door'){
   for(const p of [lo,up]){
    post(b,'base',0x84868a,p,.066,1.3255,1.2785,.010);
    post(hi,'metal',0xc1beb5,p,.029,1.283,1.251,.012);
   }
  }
  if(kind!=='saloon')continue;
  // Moulded surround of the pane, a thin bright bead under it and the plain ledge of the wall panel.
  const X=x,cy=(y0+y1)*.5;
  // Own material: the slope offset of `base` let the black rubber behind flicker through along far windows.
  hi.bezel('frame',CREAM,X,cy,d*1.3255,w+.058,h+.050,.085,[[0,-.002],[0,.007],[.010,.0105],[.038,.0085],[.0505,.0045],[.054,-.012,.95],[.057,-.050,.88],[.059,-.066,.82]],[0,d>0?Math.PI:0,0],{n:4,smooth:true});
  // Black glazing rubber round the pane, which stands a little further in on the panoramic car.
  hi.bezel('panel',0x1b1c1d,X,cy,d*1.3255,w+.058,h+.050,.085,[[.0585,-.062],[.063,-.0665],[.072,-.0695],[.0745,-.0715]].map(([q,o])=>[q,s.green?Math.max(o,-.0605-(q-.0585)*.1):o]),[0,d>0?Math.PI:0,0],{n:4,smooth:true});
  hi.box('metal',0xb7b8b0,X,ledge,d*1.3225,Math.min(w+.33,edge1-edge0),.008,.008);
 }
 dress(ctx,d,panes);
 line(cursor,right,0,1.825);
 // Floor covering turned up at the foot of the wall under a bead.
 const L=s.fore-s.aft-.072,xc=(s.fore+s.aft)*.5,top=s.green?.205:.168,fm=s.green?'floor1':'floor0',sc=s.green?CARPET:LINO;
 for(const [u,v] of [[.004,.05],[.05,.10],[.10,.16],...(top>.17?[[.16,top]]:[[.16,top]])])b.face(fm,s.green?0xd9d5cf:0x70746c,xc,(u+v)*.5,d*1.3215,L,v-u,0,-d,[lo0(xc,L)*sc,u*sc,(xc+L*.5)*sc,v*sc]);
 b.box('base',s.green?0xb7b19f:0xd5dad1,xc,top+.003,d*1.3215,L,.008,.008);
}
const lo0=(c,L)=>c-L*.5;
/** Pillars and curtains. Every pane has a curtain at either end, drawn back to the pillar and held by a clip a quarter of the way
 * up: the edge towards the pane runs slantwise into the clip, the other hangs straight (Commons 11 and 72, 383_41, 43, 8). */
function dress(ctx,d,panes){
 const {s,b,hi}=ctx,g=s.green,cloth=g?'curtain1':'curtain',uv=g?9:11,tint=g?0xd9d9d6:0xd8cbc7,z0=1.262,top=1.553,flat=d>0?Math.PI:0;
 // p: edge at the pillar, t: direction towards the pane, wide: width at the rail.
 function sheet(p,t,wide,bottom,{folds,amp,tie,seed=0,step=6}){
  const N=Math.round(folds*step),rows=tie?[0,.08,.16,.215,.25,.285,.36,.52,.75,1]:[0,.35,1];
  const R=rows.map(q=>{const y=bottom+(top-bottom)*q,near=Math.exp(-(((q-.25)/.07)**2)),W=tie?q<.25?.108+.034*((.25-q)/.25)**.7:.108+(wide-.108)*((q-.25)/.75)**.86:wide,ap=amp*(tie?1-.35*near:1);
   return Array.from({length:N+1},(_,j)=>{const u=j/N,f=u*folds*Math.PI*2+Math.sin(u*9+seed)*.5+(1-q)*.5*Math.sin(u*5+seed*2),w=Math.cos(f);
    return [p+t*(W*u+.006*Math.sin(f*.5+seed)*(tie?1:0)),y,d*(z0+ap*w+.006*near),.66+.34*(1-(w+1)/2)-.10*near];});});
  hi.skin(cloth,tint,R,{closed:false,uv,flip:(d>0)===(t>0)});
 }
 // J-shaped coat hook bent from a broad strip.
 const hook=X=>{const c=g?0xb9bbb8:0xdcdcd5;hi.pipe('metal',c,[[X,1.552,d*1.226],[X,1.512,d*1.224],[X,1.490,d*1.210],[X,1.488,d*1.192],[X,1.503,d*1.181],[X,1.518,d*1.180]],[.0022,.0100],6,{bend:.010,steps:2,up:[1,0,0]});hi.box('metal',0xc9cac5,X,1.549,d*1.235,.022,.005,.026);};
 const P=panes.map(o=>[o.x-o.w*.5,o.x+o.w*.5]),cover=g?.030:.065;
 for(let i=0;i<panes.length;i++){
  const o=panes[i],[a,e]=P[i],bottom=o.y-o.h*.5-s.car.floor-.030,seed=i*1.7+(d>0?.8:0)+s.no;
  // Middle of the pillar at either end; the last panes have the end wall there.
  const next=P.map(q=>q[0]).filter(v=>v>e+.01).sort((x,y)=>x-y)[0],prev=P.map(q=>q[1]).filter(v=>v<a-.01).sort((x,y)=>y-x)[0],mid=[prev!==undefined?(a+prev)/2:a-.165,next!==undefined?(e+next)/2:e+.165];
  // A display arrangement, not a record of one day: most stand open, a few half or fully drawn.
  const key=(s.no*11+i*5+(d>0?3:0))%13,mode=o.w<1.2?0:key===4?1:key===9?2:0;
  for(const t of [1,-1]){
   // No curtain on the wall side here: car 1 beside the baggage bay, car 4 at its Nagano end (383_16, 17, 52).
   if(s.no===1&&i===0&&t>0||s.no===4&&i===panes.length-1&&t<0)continue;
   const post=mid[t>0?0:1],free=Math.abs((t>0?a:e)-post),p=post+t*(free>.13?cover+.010:.012),drawn=mode===2?(t>0?.5:.5):mode===1&&t>0?.52:0;
   if(drawn){const W=(o.w+2*Math.max(0,free-cover-.01))*drawn;sheet(p,t,W,bottom,{folds:Math.round(W/.040),amp:.0095,seed,step:4});continue;}
   if(o.w<.9&&free<.13)continue;
   const wide=Math.min(g?.285:.300,free-cover+.150);sheet(p,t,wide,bottom,{folds:g?8:9,amp:.0115,tie:true,seed:seed+t});
   const y=bottom+(top-bottom)*.25,c=p+t*.056;
   hi.bezel('metal',0xa9aaa6,c,y,d*1.246,.112,.026,.012,[[0,-.014],[0,.004],[.003,.0065],[.009,.0080]],[0,flat,0],{n:2,fill:'metal',fillColor:0xb7b8b3});
   if(!g&&t>0)hi.plate('base',0xc89a98,p+t*.050,bottom+.56,d*1.246,.026,.054,.002,.004,[0,flat,0],{n:1,back:false});
  }
  if(next!==undefined){
   const X=mid[1],H=g?1.548:1.548,foot=g?.205:.170;
   if(g){hi.plate('base',0xcfc9b5,X,(foot+H)/2,d*1.3215,.046,H-foot,.007,.004,[0,flat,0],{n:1,back:false});}
   else{
    // Rounded cover from the rack to the floor, a joint down its middle, dark at the foot like the wall.
    const prof=[[-1,.000,.80],[-1,.010,.90],[-.93,.019,1],[-.72,.0235,1],[-.03,.0245,1],[0,.0215,.6],[.03,.0245,1],[.72,.0235,1],[.93,.019,1],[1,.010,.90],[1,.000,.80]];
    for(const [y0,y1,paint] of [[.004,foot,0x4b4f49],[foot,H,0xe4e1d2]])b.skin('base',paint,[y0,y1].map(y=>prof.map(([u,q,k])=>[X+u*cover,y,d*(1.3255-q),k])),{closed:false,flip:d<0});
    hi.tag('pillarNote',X+.004,ledge(o)+.052,d*1.2998,.088,.038,0,-d);
   }
   for(const q of g?[-.075,.075]:[-.10,.10])hook(X+q);
  }
 }
 function ledge(o){return o.y-o.h*.5-s.car.floor-.092;}
}
export function salon(ctx) {
 floor(ctx);ceiling(ctx);
 for(const d of [-1,1]){windows(ctx,d);railings(ctx,d)}
}

