/** Kumoha 383 (Nagoya end) gangway front envelope, Phase 2.1.
 * One smooth skin, exactly as on the Kuro: livery, panes and joints are curves
 * drawn on it and never bend it.
 *
 * Four licensed photographs were registered together (qa/phase21/R/face6_*):
 * A101 head-on, A6 and A7 three-quarter, A205 at a platform. The curves below
 * follow their outlines and paint edges within 1-2 cm; this is photogrammetry,
 * not a maker's drawing.
 *   plan section  x = W(y) + (X(y)-W)*(1-(z/b)^m)^(1/n), n > 2 so that the corner runs
 *   into the straight side with its curvature dying to nothing (no ridge in reflections)
 */
import {mix,clamp,smooth,spline} from './form.js';
import {SOLE,EAVES,HEAD_JOIN,CAB_HALF,crown,capEdge,fold6,tuck6} from './profile.js';
export const L=1.68,J=HEAD_JOIN[6],TOP=3.44;
// Centre line, nearly upright from the lamps to the chin. The fold above the lower edge is
// taken off along the plan normal in point(), all the way round (profile.js, tuck6).
const X=spline([[.60,10.521],[.673,10.5345],[.735,10.5437],[.802,10.5506],[.86,10.5548],[.93,10.560],[1.05,10.565],[1.2,10.560],[1.55,10.545],[1.9,10.529],[2.4,10.487],[2.7,10.452],[2.88,10.427],[EAVES,10.401,-.165]]);
const M=spline([[.60,3.096],[.93,3.285],[1.2,3.348],[1.7,3.046],[2.4,2.732],[2.7,2.576],[EAVES,2.378]]);
const W=spline([[.60,9.657],[.93,9.706],[1.2,9.745],[1.7,9.745],[2.4,9.716],[2.7,9.700],[EAVES,9.681]]),N=2.35;
const B=CAB_HALF;
// The door joint stays straight right up to its head (z = 0 ray plane, A6 and A7
// agree within 1 cm); the roof only turns over above it.
// Brow: distance back from the eaves line against height, on the centre line.
const back=spline([[EAVES,0,.17],[3.125,.0159],[3.188,.0325],[3.216,.0445],[3.250,.066],[3.297,.1153],[3.345,.187],[3.385,.291],[3.412,.425],[3.428,.68],[3.4365,1.04],[TOP,1.42,60]]);
// White dome. Every level is the eaves outline, narrowed to the width of the roof
// crown at that height and moved back by the brow. (A blend of two height fields,
// tried first, left a mitre at the front corners that no photograph shows.)
const half=(()=>{const rows=[];for(let i=0;i<=120;i++){const s=B(EAVES)*Math.sin(i/120*Math.PI/2);rows.push([crown(-9.5,s,6),s]);}return spline(rows.reverse());})();
// Towards the corners the outline squares up and falls back less than on the centre line.
function rim(t,y){
 const k=smooth(EAVES,3.30,y),r=clamp(t/B(EAVES)),w=W(EAVES);
 return w+(X(EAVES)-w)*Math.pow(clamp(1-Math.pow(r,M(EAVES)+.62*k)),1/N)-back(y)*(1-.47*k*r*r*r*r);
}
function domeHeight(x,s){
 const top=crown(-x,s,6),e=B(EAVES),gap=y=>rim(Math.min(e,s*e/half(y)),y)-x;
 if(top<=EAVES+1e-6||gap(EAVES)<=0)return EAVES;
 if(s>1e-6?gap(top)>=0:x<=X(EAVES)-1.45)return top;
 let lo=EAVES,hi=top;for(let i=0;i<30;i++){const y=(lo+hi)/2;if(gap(y)>0)lo=y;else hi=y;}
 return (lo+hi)/2;
}
/** plan: camera-right |s| -> |x|, and back */
export function planX(s,y){
 const k=clamp(1-Math.pow(clamp(s/B(y)),M(y)));
 const w=W(y);return w+(X(y)-w)*Math.pow(k,1/N);
}
export function planS(x,y){
 const w=W(y),c=clamp((x-w)/(X(y)-w));
 return B(y)*Math.pow(clamp(1-Math.pow(c,N)),1/M(y));
}
// Face coordinate: metres out to FLAT, then stations along the body.
export const FLAT=1.10,U_REAR=1.505,U_POST=1.575,REAR=9.805,POST=9.713;
export function station(a,y){
 if(a<=FLAT)return [a,planX(a,y)];
 const x=a<=U_REAR?mix(planX(FLAT,y),REAR,(a-FLAT)/(U_REAR-FLAT)):a<=U_POST?mix(REAR,POST,(a-U_REAR)/(U_POST-U_REAR)):mix(POST,J,(a-U_POST)/(L-U_POST));
 return [planS(x,y),x];
}
export function sideU(x,y){
 const front=planX(FLAT,y);
 return x>=REAR?FLAT+(U_REAR-FLAT)*(front-x)/(front-REAR):x>=POST?U_REAR+(U_POST-U_REAR)*(REAR-x)/(REAR-POST):U_POST+(L-U_POST)*(POST-x)/(POST-J);
}
export const faceU=(s,y)=>{s=Math.abs(s);return s<=FLAT?s:sideU(planX(s,y),y);};
// Paint and joint lines, height as a function of station along the body.
export const hull=spline([[9.10,SOLE,0],[9.29,.840],[9.41,.832],[9.53,.822],[9.77,.803],[9.94,.785],[10.04,.767],[10.12,.749],[10.19,.732],[10.24,.719],[10.29,.707],[10.35,.695],[10.41,.685],[10.46,.678],[10.60,.673,0]]);
const bandLow=spline([[J,1.571,0],[9.80,1.571],[9.90,1.564],[9.99,1.549],[10.07,1.531],[10.152,1.513],[10.22,1.501],[10.284,1.492],[10.36,1.486],[10.437,1.483],[10.60,1.481,0]]);
const bandTop=spline([[J,1.701,0],[9.70,1.690],[9.79,1.671],[9.90,1.648],[9.993,1.622],[10.08,1.596],[10.154,1.574],[10.22,1.556],[10.284,1.541],[10.36,1.528],[10.435,1.520],[10.60,1.515,0]]);
const bandFoot=spline([[J,1.724,0],[9.70,1.719],[9.79,1.708],[9.90,1.689],[10.02,1.655],[10.10,1.626],[10.15,1.606],[10.20,1.587],[10.24,1.575],[10.29,1.564],[10.34,1.557],[10.40,1.553],[10.48,1.549],[10.60,1.547,0]]);
const N_TABLE=150;
/** Height of each line against u: solved once, since x itself depends on y. */
function table(line,y0){
 const rows=[],stops=[];
 for(let i=0;i<=N_TABLE;i++)stops.push(L*i/N_TABLE);
 for(const a of [...new Set([...stops,FLAT,U_REAR,U_POST])].sort((a,b)=>a-b)){
  let y=y0;for(let k=0;k<12;k++)y=line(station(a,y)[1]);
  rows.push([a,y]);
 }
 return spline(rows);
}
const yHull=table(hull,.75),yLow=table(bandLow,1.5),yTop=table(bandTop,1.56),yFoot=table(bandFoot,1.6);
export const LINES={hull:yHull,low:yLow,top:yTop,foot:yFoot};
/** The narrow stripe stays level and runs out in a point. */
export const THIN_END=10.02,U_THIN=sideU(THIN_END,1.527);
export const PANE={frame:1.773,top:2.845,cap:2.90};
const Q={sole:SOLE,fold:.90,low:1.571,top:1.701,foot:1.724};
function ladder(a){
 const x=station(a,1.53)[1],k=1-smooth(THIN_END-.02,THIN_END+.10,x),run=smooth(9.72,THIN_END,x);
 const h=yHull(a),l=yLow(a),t=yTop(a),b=yFoot(a),y0=Math.max(h+.010,fold6(station(a,.80)[1])),base=q=>mix(y0,l,(q-Q.fold)/(Q.low-Q.fold));
 return [[Q.sole,h],[Q.fold,y0],[1.505,mix(base(1.505),1.505,k)],[1.522,mix(base(1.522),1.522,k)],[1.55,mix(base(1.55),1.55-.026*run,k)],[Q.low,l],[Q.top,t],[Q.foot,b],
  [PANE.frame,PANE.frame],[PANE.top,PANE.top],[PANE.cap,mix(2.886,PANE.cap,smooth(.95,1.6,a))],[EAVES,EAVES]];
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
// The gangway doors are a pair of flush leaves that stand a few mm proud.
export const PORTAL={w:.4465,top:3.216,r:.045,bottom:1.044};
export function gateDistance(s,y){
 const {w,top,r,bottom}=PORTAL,a=Math.abs(s)-w+r,b=y-top+r;
 return Math.max(bottom-y,Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0))-r);
}
const flush=(s,y)=>.0038*(1-smooth(-.008,.002,gateDistance(s,y)));
const RIM=8.967; // the dome rows all finish on one frame of the body
/** Point of the skin: u = camera-right coordinate, q = paint station. */
export function point(u,q){
 const a=Math.min(L,Math.abs(u)),sign=Math.sign(u);
 if(q<=EAVES){
  const y=height(a,q);let [s,x]=station(a,y);const d=tuck6(x,y);
  if(d){const h=1e-3,p=station(Math.max(0,a-h),y),r=station(Math.min(L,a+h),y),ds=r[0]-p[0],dx=p[1]-r[1],k=d/Math.hypot(ds,dx);s=Math.max(0,s-dx*k);x-=ds*k;}
  return [-(x+flush(s,y)),y,sign*s];
 }
 const [s0,x0]=station(a,EAVES),t=back(Math.min(TOP,q)),x=x0-t*(x0-RIM)/1.45*(1.45/(X(EAVES)-RIM)),s=s0*capEdge(x,6)/capEdge(J,6),y=domeHeight(x,s);
 return [-(x+flush(s,y)),y,sign*s];
}
/** Roof normal from the height field; see nose-panorama.js. */
export function roofNormal(u,q){
 const [px,py,z]=point(u,q),x=-px-flush(Math.abs(z),py),e=capEdge(x,6)-.006,s=Math.min(Math.abs(z),e),h=.0008;
 const H=domeHeight;
 const gx=(H(x+h,s)-H(x-h,s))/(2*h),gs=(H(x,s+h)-H(x,Math.abs(s-h)))/(2*h),k=1/Math.hypot(gx,1,gs);
 return [gx*k,k,-gs*k*Math.sign(z||1)];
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
