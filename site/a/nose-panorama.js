/** Kuro 383 (Nagano end) front envelope, Phase 2.1.
 * The skin is ONE smooth function of (y, plan position). Paint lines, panes and
 * joints are only curves drawn on it, so a falling stripe can no longer bend the
 * metal underneath (the fault of the previous chart).
 *
 * Every number was read from two licensed photographs whose cameras were solved
 * together (qa/phase21/R): Kuro383-2 broadside and A2 head-on. Residuals of the
 * curves are 1-3 cm in space; this is photogrammetry, not a maker's drawing.
 *   plan section  x = x0 + (X(y)-x0)*(1-(z/b)^m)^(1/n)
 */
import {mix,clamp,smooth,spline} from './form.js';
import {SHAPE,SOLE,EAVES,HEAD_JOIN,crown,capInset,capEdge} from './profile.js';
export const L=1.68,J=HEAD_JOIN[1];
// Centre line, from the silhouette of the broadside photograph.
const X=spline([[.60,10.41],[.66,10.548],[.75,10.755],[.85,10.930],[.96,11.022],[1.09,11.076],[1.20,11.090],[1.32,11.044],[1.48,10.962],[1.70,10.812],[1.95,10.594],[2.25,10.357],[2.52,10.106],[2.70,9.928],[2.82,9.812],[2.905,9.711],[2.97,9.622],[EAVES,9.505,-1.45]]);
const M=spline([[.60,5.3],[.70,5.2],[1.0,4.4],[1.3,3.85],[1.6,4.05],[2.0,3.9],[2.4,3.0],[2.7,2.20],[2.9,1.92],[EAVES,1.88]]);
const N=spline([[.60,2.3],[.70,2.28],[1.0,2.1],[1.3,2.08],[1.6,2.06],[2.0,2.0],[2.4,2.0],[2.7,2.0],[2.9,2.0],[EAVES,2.0]]);
const X0=y=>J+.14*smooth(2.35,2.80,y);
const B=y=>y>=SOLE?SHAPE(y)-capInset(J,y):SHAPE(SOLE)+(y-SOLE)*.303;
// Roof dome: how far the face has moved back at each station above the eaves.
const back=spline([[EAVES,0,1.45],[3.11,.105],[3.19,.236],[3.26,.386],[3.34,.578],[3.401,.80],[3.434,.997],[3.444,1.19,30]]);
export const TOP=3.444;
// Dome above the eaves: a height field. The windscreen slope runs on upwards and
// is blended into the roof crown by a p-norm minimum, so the shoulder keeps the
// slope of the face instead of flattening into a shelf.
const RISE=TOP-EAVES,lift=(()=>{const rows=[];for(let i=0;i<=80;i++){const q=EAVES+RISE*(1-(1-i/80)**2.2);rows.push([back(q),q-EAVES]);}return spline(rows);})();
function domeHeight(x,s,t){
 const a=Math.max(0,crown(x,s,1)-EAVES),h=lift(t);
 if(a<1e-6||h<1e-7)return EAVES;
 if(h>RISE-1e-5)return EAVES+a;
 return EAVES+(a**-3+h**-3-RISE**-3)**(-1/3);
}
/** plan: camera-right |s| -> x, and back */
export function planX(s,y){
 const b=B(y),x0=X0(y),k=clamp(1-Math.pow(clamp(s/b),M(y)));
 return x0+(X(y)-x0)*Math.pow(k,1/N(y));
}
export function planS(x,y){
 const x0=X0(y),c=clamp((x-x0)/(X(y)-x0));
 return B(y)*Math.pow(clamp(1-Math.pow(c,N(y))),1/M(y));
}
// Pillar: inboard edge (windscreen) and outboard edge (side pane).
const pillarIn=spline([[.60,1.02],[1.0,1.045],[1.41,1.058],[1.74,1.070],[2.14,1.079],[2.37,1.073],[2.59,1.051],[2.84,1.012],[EAVES,.965]]);
const pillarOut=spline([[.60,1.08],[1.0,1.103],[1.41,1.113],[1.74,1.128],[2.14,1.139],[2.37,1.135],[2.59,1.120],[2.84,1.095],[EAVES,1.06]]);
export const U_IN=1.005,U_OUT=1.057,U_REAR=1.633,U_POST=1.656;
const REAR=9.355,POST=9.285;
/** face coordinate a=|u| -> [s, x] at height y */
export function station(a,y){
 if(a<=U_IN){const s=a/U_IN*pillarIn(y);return [s,planX(s,y)];}
 const out=pillarOut(y);
 if(a<=U_OUT){const s=mix(pillarIn(y),out,(a-U_IN)/(U_OUT-U_IN));return [s,planX(s,y)];}
 const x=a<=U_REAR?mix(planX(out,y),REAR,(a-U_OUT)/(U_REAR-U_OUT)):a<=U_POST?mix(REAR,POST,(a-U_REAR)/(U_POST-U_REAR)):mix(POST,J,(a-U_POST)/(L-U_POST));
 return [planS(x,y),x];
}
export function faceU(s,y){
 s=Math.abs(s);const a=pillarIn(y);
 if(s<=a)return U_IN*s/a;
 const b=pillarOut(y);
 if(s<=b)return mix(U_IN,U_OUT,(s-a)/(b-a));
 return sideU(planX(s,y),y);
}
export function sideU(x,y){
 const front=planX(pillarOut(y),y);
 return x>=REAR?U_OUT+(U_REAR-U_OUT)*(front-x)/(front-REAR):x>=POST?U_REAR+(U_POST-U_REAR)*(REAR-x)/(REAR-POST):U_POST+(L-U_POST)*(POST-x)/(POST-J);
}
// Paint and joint lines, height as a function of station along the body.
const hull=spline([[9.10,SOLE],[J,SOLE],[9.35,.828],[9.60,.806],[10.07,.759],[10.32,.731],[10.49,.709],[10.59,.695],[10.65,.686],[11.0,.683,0]]);
const bandLow=spline([[J,1.571,0],[9.45,1.570],[9.55,1.563],[9.65,1.543],[9.84,1.484],[10.13,1.394],[10.34,1.332],[10.485,1.293],[10.62,1.260],[10.75,1.236],[10.92,1.221],[11.10,1.215,0]]);
const bandTop=spline([[J,1.701,0],[9.30,1.691],[9.49,1.636],[9.89,1.509],[10.15,1.428],[10.345,1.371],[10.49,1.334],[10.64,1.300],[10.79,1.273],[10.95,1.261],[11.10,1.258,0]]);
const blackFoot=spline([[J,1.724,0],[9.30,1.713],[9.53,1.651],[9.91,1.533],[10.17,1.450],[10.37,1.394],[10.49,1.361],[10.65,1.325],[10.80,1.298],[10.95,1.283],[11.10,1.279,0]]);
const sideFoot=spline([[J,1.783],[9.30,1.772],[9.355,1.756],[9.546,1.703],[9.904,1.597],[10.194,1.516],[10.40,1.459],[10.55,1.424],[10.66,1.402],[10.80,1.38],[11.10,1.36,0]]);
const N_TABLE=150;
/** Height of each line against u: solved once, since x itself depends on y. */
function table(line,y0){
 const rows=[],stops=[];
 for(let i=0;i<=N_TABLE;i++)stops.push(L*i/N_TABLE);
 for(const a of [...new Set([...stops,U_IN,U_OUT,U_REAR,U_POST])].sort((a,b)=>a-b)){
  let y=y0;for(let k=0;k<12;k++)y=line(station(a,y)[1]);
  rows.push([a,y]);
 }
 return spline(rows);
}
const yHull=table(hull,.75),yLow=table(bandLow,1.35),yTop=table(bandTop,1.4),yBlack=table(blackFoot,1.4),yPane=table(sideFoot,1.5);
export const LINES={hull:yHull,low:yLow,top:yTop,black:yBlack,pane:yPane};
/** The narrow stripe stays level and runs out in a point. */
export const THIN_END=9.60;
export const U_THIN=sideU(THIN_END,1.535);
export const PANE={foot:1.845,top:2.845,cap:2.905};
const Q={sole:SOLE,low:1.571,top:1.701,black:1.724,side:1.763,foot:1.997,head:2.91,cap:2.974};
function ladder(a){
 const w=smooth(U_IN,U_OUT,a),k=1-smooth(THIN_END-.02,THIN_END+.13,station(a,1.535)[1]);
 const h=yHull(a),l=yLow(a),t=yTop(a),b=yBlack(a),p=yPane(a);
 const base=q=>mix(h,l,(q-Q.sole)/(Q.low-Q.sole)),taper=1.55-.026*smooth(9.30,THIN_END,station(a,1.535)[1]);
 const inner=q=>mix(b,PANE.foot,(q-Q.black)/(Q.foot-Q.black)),outer=q=>mix(p,PANE.top,(q-Q.side)/(Q.head-Q.side));
 return [[Q.sole,h],[1.505,mix(base(1.505),1.505,k)],[1.522,mix(base(1.522),1.522,k)],[1.55,mix(base(1.55),taper,k)],[Q.low,l],[Q.top,t],[Q.black,b],
  [Q.side,mix(inner(Q.side),p,w)],[Q.foot,mix(PANE.foot,outer(Q.foot),w)],[Q.head,PANE.top],[Q.cap,PANE.cap],[EAVES,EAVES]];
}
const memo=new Map();
function rungs(a){
 let r=memo.get(a);
 if(!r){if(memo.size>4000)memo.clear();r=ladder(a);memo.set(a,r);}
 return r;
}
export function height(a,q){
 if(q>=EAVES)return EAVES;
 const r=rungs(a);let i=0;while(i<r.length-2&&q>r[i+1][0])i++;
 return mix(r[i][1],r[i+1][1],(q-r[i][0])/(r[i+1][0]-r[i][0]));
}
/** Point of the skin: u = camera-right coordinate, q = paint station. */
export function point(u,q){
 const a=Math.min(L,Math.abs(u)),sign=Math.sign(u);
 if(q<=EAVES){const y=height(a,q),[s,x]=station(a,y);return [x,y,-sign*s];}
 const [s0,x0]=station(a,EAVES),t=back(Math.min(TOP,q)),x=x0-t,s=s0*capEdge(x)/capEdge(J);
 return [x,domeHeight(x,s,t),-sign*s];
}
/** Roof normal from the height field. The mesh rows collapse onto the eaves at the
 * outer edge, where a difference of neighbouring points has no direction. */
export function roofNormal(u,q){
 const [x,,z]=point(u,q),e=capEdge(x)-.006,s=Math.min(Math.abs(z),e),h=.0008;
 const H=(x,s)=>{const s0=s*capEdge(J)/capEdge(x);return domeHeight(x,s,Math.max(0,planX(Math.min(s0,B(EAVES)-.002),EAVES)-x));};
 const gx=(H(x+h,s)-H(x-h,s))/(2*h),gs=(H(x,s+h)-H(x,Math.abs(s-h)))/(2*h),k=1/Math.hypot(gx,1,gs);
 return [-gx*k,k,-gs*k*Math.sign(z||1)];
}
/** Metric placement: s metres to the camera's right, y metres above rail. */
export function place(s,y){
 const sign=s<0?-1:1;
 if(y<=EAVES){
  const a=faceU(s,y),r=rungs(a);let i=0;while(i<r.length-2&&y>r[i+1][1])i++;
  return [sign*a,mix(r[i][0],r[i+1][0],(y-r[i][1])/(r[i+1][1]-r[i][1]))];
 }
 const a=faceU(s,EAVES);let lo=EAVES,hi=TOP;
 for(let i=0;i<40;i++){const q=(lo+hi)/2;if(point(a,q)[1]<y)lo=q;else hi=q;}
 return [sign*a,(lo+hi)/2];
}
