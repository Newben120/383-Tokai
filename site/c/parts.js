// Fittings shared by the saloon ends, the vestibules and the lavatories.
import {HEM} from './mesh.js';
import {STRIP} from './signs.js';
export const PAINT={wall:0xdadbd7,warm:0xdad9cf,trim:0xb7b8b3,foot:0x5f5c54,chrome:0xb4b6b3,grey:0x8b887f,lining:0x969d94,liningGreen:0x9b9d94};
/** Walls of the vestibules and passages: satin blue-grey metal sheet in the Green car (383_18, 27, 60, 83), pale laminate in the others (383_74-76). */
export const SATIN=0x6b6f7a,skinOf=s=>s.green?['satin',SATIN]:['passage',0xcfcfc9];
/** Drawing board on an upright wall: u to the right as seen by somebody facing it, y from the floor, o out of the wall. */
export class Wall{
 constructor({b,hi},x,z,nx,nz){Object.assign(this,{b,hi,x,z,nx,nz,rot:[0,Math.atan2(nx,nz),0]});}
 at(u,y,o=0){return [this.x+u*this.nz+o*this.nx,y,this.z-u*this.nx+o*this.nz];}
 plate(key,c,u,y,w,h,t,r=.01,o=0,opt={}){this.hi.plate(key,c,...this.at(u,y,o+t/2),w,h,t,r,this.rot,{n:3,back:false,...opt});}
 bezel(key,c,u,y,w,h,r,rows,opt={},o=0){this.hi.bezel(key,c,...this.at(u,y,o),w,h,r,rows,this.rot,opt);}
 face(key,c,u,y,w,h,o=0,scale=5,to=this.b){const p=this.at(u,y,o);to.face(key,c,...p,w,h,this.nx,this.nz,scale?[(u-w/2)*scale,(y-h/2)*scale,(u+w/2)*scale,(y+h/2)*scale]:undefined);}
 tag(id,u,y,w,h,o=.002){this.hi.tag(id,...this.at(u,y,o),w,h,this.nx,this.nz);}
 pipe(key,c,pts,r,n=8,opt={}){this.hi.pipe(key,c,pts.map(p=>this.at(...p)),r,n,opt);}
 disc(key,c,u,y,r,o,t,n=20){this.hi.rod(key,c,...this.at(u,y,o),...this.at(u,y,o+t),r,n);}
 /** Fine joint between panels, or any thin strip. */
 line(u0,y0,u1,y1,w=.004,c=0x8d8e89,o=.0012,key='base'){const L=Math.hypot(u1-u0,y1-y0),a=(u1-u0)/L*w/2,q=(y1-y0)/L*w/2;let P=[[u0+q,y0-a],[u1+q,y1-a],[u1-q,y1+a],[u0-q,y0+a]];const area=P.reduce((s,p,i)=>{const n=P[(i+1)%4];return s+p[0]*n[1]-n[0]*p[1]},0);if(area<0)P.reverse();this.hi.quad(key,c,...P.map(([u,y])=>this.at(u,y,o)));}
 /** Polished rail standing off the wall on round flanges at both ends; the points in between carry their own distance. */
 rail(pts,r=.0125,bend=.040){const f=pts[0],l=pts.at(-1);this.pipe('bright',PAINT.chrome,pts,r,12,{bend,steps:5});for(const p of [f,l])this.disc('bright',PAINT.chrome,p[0],p[1],r*1.75,p[2],.006,18);}
 louvre(u,y,w,h,c=0xb9b8b0,n=Math.round(h/.022)){this.bezel('metal',c,u,y,w,h,.004,[[0,0],[.001,.004],[.010,.005],[.013,.001]],{n:1,fill:'base',fillColor:0x4c4b46});for(let i=0;i<n;i++){const q=y-h/2+.016+(h-.032)*(i+.5)/n;this.hi.box('base',c,...this.at(u,q,.003),this.nz?w-.030:.006,(h-.032)/n*.55,this.nz?.006:w-.030);}}
 /** Doors to staff rooms: satin frame, plain leaf set back a little, rounded pull and lock, air grille in the foot. */
 staffDoor(u,w,h=1.80,{leaf=0xb3b1a6,hand=1,louvre=true,tag='crewOnly'}={}){
  this.bezel('metal',PAINT.trim,u,h/2+.004,w+.058,h+.034,.004,[[0,0],[.002,.009],[.022,.010],[.026,.001]],{n:1,fill:'laminate',fillColor:leaf,uv:5});
  const e=u+hand*(w/2-.055);this.plate('metal',0xb9bab5,e,.985,.046,.150,.004,.012,.001);
  this.rail([[e,1.045,.004],[e,1.045,.040],[e,.925,.040],[e,.925,.004]],.0085,.020);this.disc('metal',0x9a9b96,e,.845,.012,.001,.004,14);this.plate('base',0x3a3c3b,e,.845,.0035,.011,.002,.001,.005,{n:1});
  if(louvre)this.louvre(u,.225,w*.50,.200);if(tag)this.tag(tag,u,1.545,.105,.076,.003);}
}
/** Upright sheet along a plan line [x,z]…; the visible side is on the right hand of somebody walking along it. */
export function sheet(o,key,c,path,y0,y1,uv=5){const ys=[y0,...(path.some(p=>Math.abs(p[1])>1.25)?HEM.filter(v=>v>y0+.005&&v<y1-.005):[]),y1];o.skin(key,c,ys.map(y=>path.map(([x,z])=>[x,y,z])),{closed:false,uv});}
/** Arc from angle a to e (degrees) about [x,z]. */
export const arc=(x,z,r,a,e,n=9)=>Array.from({length:n+1},(_,i)=>{const q=(a+(e-a)*i/n)*Math.PI/180;return [x+r*Math.cos(q),z+r*Math.sin(q)];});
/** Highest point of the lining over each distance from the centre line; end walls reach a few millimetres above the saloon ceiling. */
const CROWN=[[0,2.118],[.60,2.118],[.66,2.060],[.917,2.037],[1.042,2.006],[1.133,1.980],[1.238,1.918],[1.288,1.875],[1.322,1.829]];
const crown=z=>{for(let i=1;i<CROWN.length;i++)if(z<=CROWN[i][0]){const [a,p]=CROWN[i-1],[e,q]=CROWN[i];return p+(q-p)*(z-a)/(e-a);}return CROWN.at(-1)[1];};
/** One face of a cross wall with a doorway w × h; `cut` gives rectangular openings [z0,z1,y0,y1] on both sides. */
export function crossWall(o,key,c,x,nx,w,h,cut=[]){
 for(const d of [-1,1]){
  const put=(a,e,y0,ya,ye)=>{const P=[[x,y0,d*a],[x,y0,d*e],[x,ye,d*e],[x,ya,d*a]];if(d*nx>0)P.reverse();const Q=d*nx>0?[P[1],P[0],P[3],P[2]]:P;o.quad(key,c,...(d*nx>0?[[x,y0,d*e],[x,y0,d*a],[x,ya,d*a],[x,ye,d*e]]:Q),[a*5,y0*5,e*5,ya*5]);};
  const Z=[...new Set([0,w/2,...CROWN.map(q=>q[0]),...cut.flatMap(q=>[q[0],q[1]]),1.2])].filter(z=>z<=1.322).sort((a,b)=>a-b);
  for(let i=1;i<Z.length;i++){const a=Z[i-1],e=Z[i],m=(a+e)/2;let lo=m<w/2?h:0;
   for(const [z0,z1,y0,y1] of cut)if(m>z0&&m<z1){put(a,e,lo,y0,y0);lo=y1;}
   if(m>1.2)for(const y of HEM.slice(1)){put(a,e,lo,y,y);lo=y;}
   put(a,e,lo,crown(a),crown(e));}
 }
}
export {crown};
/** Round lamp set in a flat ceiling. */
export function downlight({hi},x,y,z,r=.062,key='tube',c=0xfff7e6){hi.rod('base',0xecebe5,x,y,z,x,y-.005,z,r+.014,28);hi.rod(key,c,x,y-.004,z,x,y-.007,z,r,28);}
/** Information display over a doorway: a shelf-like case, black front with rounded ends; `up` lifts it above the usual height. */
export function infoDisplay(ctx,x,nx,end,up=0){
 const {s,b,hi,mat}=ctx,W=new Wall(ctx,x,0,nx,0),X=o=>x+nx*o;
 b.prism('base',0xdcddd9,[[X(0),1.838],[X(.080),1.838],[X(.100),1.850],[X(.106),1.984],[X(.098),1.994],[X(0),1.998]].map(([a,y])=>[a,y+up]),0,1.206,{bevel:.005});
 W.plate('gloss',0x15191d,0,1.917+up,1.158,.112,.003,.018,.1045);
 hi.face('led',0xffffff,X(.1085),1.917+up,0,STRIP.w,STRIP.h,nx,0,mat.sign.rect(s.no,end));
}
/** Request to passengers who leave baggage, on the side wall beside either end of a saloon, .10 m clear of the corner where there is room (383_7, 17, 41, 52, 53). */
export const baggageNote=({hi,s},x,nx)=>{const end=nx>0?Math.min(...s.windows.filter(w=>w.kind==='saloon').map(w=>w.x-w.w/2)):Math.max(...s.windows.filter(w=>w.kind==='saloon').map(w=>w.x+w.w/2)),o=Math.min(.170,Math.abs(x-end)-.135);for(const d of [-1,1])hi.tag('baggage',x+nx*o,1.310,d*1.3222,.190,.155,0,-d);};
/** Folding table under a shelf and a foot bar on a box for the row that faces a wall. The moving halves are instanced by seats.js. */
// Ordinary cars, solved from 383_53 and 41: two separate shelves, a hand's breadth apart, each with a board hanging from its edge.
export const FIT={u:[.632,1.085],w:.355,h:.152,hinge:[.036,.650],pivot:[.030,.292]};
/** Green car: a deep pale shelf on a strut, its front board hanging from two hinges, and under it a cream box from which a pair of reversible foot rests swing out (383_7, 11, 17). */
export const DEEP={w:.430,d:.200,y:.700,h:.172,hinge:[.207,.690],foot:[.022,.263]};
function greenTables(ctx,x,nx,d,near){
 const {hi}=ctx,X=o=>x+nx*o,{w,d:D,y}=DEEP,far=near+2*w,cz=(near+far)/2,pale=0xd4d9cd,alu=0xc9cac5;
 for(const k of [0,1]){const z=d*(near+w*(k+.5)),a=Math.min(X(.001),X(D-.004)),e=Math.max(X(.001),X(D-.004));
  hi.box('laminate',pale,(a+e)/2,y-.0095,z,e-a,.019,w-.006,0,0,0);hi.box('metal',alu,X(D-.001),y-.0095,z,.007,.021,w-.004);
  for(const q of [-.150,.150])hi.rod('metal',0x4b4e50,X(DEEP.hinge[0]-.004),DEEP.hinge[1]-.002,z+q-.024,X(DEEP.hinge[0]-.004),DEEP.hinge[1]-.002,z+q+.024,.0065,8);
  ctx.wallFits.push({x,z,d:nx});}
 for(const e of [near+.002,far-.002])hi.box('metal',alu,X(D/2),y-.0095,d*e,D,.021,.005);
 hi.box('metal',0xaeb0ab,X(D/2),y-.022,d*(near+.030),D-.02,.006,.024);hi.pipe('metal',0x34373a,[[X(.115),y-.017,d*(near+.115)],[X(.096),y-.105,d*(near+.115)],[X(.012),y-.170,d*(near+.115)]],.0055,8,{bend:.03});hi.box('metal',0x5a5d5e,X(.006),y-.170,d*(near+.115),.012,.052,.018);
 // Box of the foot rests: flat sloping top, upright front with four slots, the underside drawn in to the wall.
 const c=cz-.035,B=[[0,.345],[.082,.327],[.098,.316],[.104,.300],[.104,.222],[.098,.208],[0,.180]];hi.prism('base',0xd3cec0,B.map(([o,v])=>[X(o),v]),d*c,.840,{bevel:.006});
 for(const f of [-1,1])for(const q of [-.147,.147])hi.box('panel',0x1c1e20,X(.1042),.268,d*c+f*.240+q,.0016,.078,.011);
 ctx.wallFeet.push({x,z:d*c,d:nx});
}
export function wallTables(ctx,x,nx,d,{box=true,at=FIT.u,near=.345}={}){
 if(ctx.s.green)return greenTables(ctx,x,nx,d,near);
 const {hi}=ctx,cx=(at[0]+at.at(-1))/2,L=at.at(-1)-at[0]+FIT.w,X=o=>x+nx*o;
 for(const z of at){
  hi.prism('base',0xc9ccc1,[[X(0),.703],[X(.046),.693],[X(.056),.687],[X(.056),.664],[X(.049),.664],[X(.047),.678],[X(0),.682]],d*z,FIT.w+.010,{bevel:.003});
  hi.box('base',0x3a3c3b,X(.012),.669,d*z,.020,.020,FIT.w-.02);
  for(const q of [-.115,.115])hi.rod('metal',0xc4c5c1,X(FIT.hinge[0]),FIT.hinge[1],d*z+q-.028,X(FIT.hinge[0]),FIT.hinge[1],d*z+q+.028,.007,8);
  ctx.wallFits.push({x,z:d*z,d:nx});
 }
 if(box)hi.prism('base',0xd8d9d5,[[X(0),.392],[X(.034),.390],[X(.052),.378],[X(.058),.244],[X(.050),.234],[X(0),.232]],d*cx,L+.050,{bevel:.004});
}
