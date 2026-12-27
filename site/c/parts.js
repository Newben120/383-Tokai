// Fittings shared by the saloon ends, the vestibules and the lavatories.
import {HEM} from './mesh.js';
import {STRIP} from './signs.js';
export const PAINT={wall:0xdadbd7,warm:0xdcd5c4,trim:0xb7b8b3,foot:0x5f5c54,chrome:0xb4b6b3,grey:0x8b887f,lining:0xb4bbb2,liningGreen:0xcfc6b2};
/** Walls of the vestibules and passages: satin blue-grey metal sheet in the Green car (383_18, 27, 60, 83), pale laminate in the others (383_74-76). */
export const SATIN=0xa6a7ac,skinOf=s=>s.green?['satin',SATIN]:['laminate',PAINT.wall];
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
/** Request to passengers who leave baggage, on the side wall beside either end of a saloon (おでかけライフ 12, 383_17, 6). */
export const baggageNote=({hi},x,nx)=>{for(const d of [-1,1])hi.tag('baggage',x+nx*.108,1.365,d*1.3232,.138,.082,0,-d);};
/** Folding table under a shelf and a foot bar on a box for the row that faces a wall. The moving halves are instanced by seats.js. */
export const FIT={u:[.5975,.9985],w:.385,hinge:[.036,.622],pivot:[.030,.300]};
export function wallTables(ctx,x,nx,d,{box=true,at=FIT.u}={}){
 const {hi,b}=ctx,g=ctx.s.green,cx=(at[0]+at.at(-1))/2,L=at.at(-1)-at[0]+FIT.w,X=o=>x+nx*o;
 for(const z of at){
  hi.prism('base',0xd5d6d2,[[X(0),.672],[X(.046),.662],[X(.052),.656],[X(.052),.632],[X(.045),.632],[X(.043),.648],[X(0),.652]],d*z,FIT.w+.010,{bevel:.003});
  hi.box('base',0x3a3c3b,X(.012),.640,d*z,.020,.020,FIT.w-.02);
  for(const q of [-.115,.115])hi.rod('metal',0xc4c5c1,X(FIT.hinge[0]),FIT.hinge[1],d*z+q-.028,X(FIT.hinge[0]),FIT.hinge[1],d*z+q+.028,.007,8);
  ctx.wallFits.push({x,z:d*z,d:nx});
 }
 if(box)hi.prism('base',g?0xcbc6b8:0xd8d9d5,[[X(0),.352],[X(.034),.350],[X(.052),.338],[X(.058),.244],[X(.050),.234],[X(0),.232]],d*cx,L+.050,{bevel:.004});
}
