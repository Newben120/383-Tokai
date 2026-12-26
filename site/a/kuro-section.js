/** Kuro 383 (Nagano end): one family of level sections from the sole to the roof.
 *
 *   ((x-R)/(X-R))^N + (|z|/W)^M = 1      for x > R(y),     |z| = W(y) behind that
 *
 * X is the centre line of the nose, W the half width, R where the section starts to
 * turn in, all functions of height. The brow of the real car leans back over its whole
 * width and its shoulders round off well behind the windscreen; a face with a separate
 * roof dome on top could not follow that, so the side sheets, the roof and the face all
 * read this family.
 *
 * Source: seven registered photographs (A2, A5, A7 twice, A8, A9 twice) with the focal
 * lengths taken from their EXIF data. Outlines agree to 1.5-3 px (about 1-2 cm), paint
 * lines to about 1 px. The tables are then smoothed (1.1 mm rms, 6 mm at most, qa/phase21/R/smooth_sections.py)
 * so that reflections run without kinks. See docs/phase21/REFERENCES.md and qa/phase21/R/face1_fit.py. */
import {mix,clamp,smooth,spline} from './form.js';
export const ROUND=.30; // see lift()
export const EAVES=3.045,SOLE=.842,TOP=3.444,CAP0=7.30;
/** Section of the steel body, |z| against height. Read off the bright trim at the ends of the body on
 * seven registered photographs (cars 3-6 of A5 from the right, 2026-02-05; cars 1-3 of A7 from the
 * left, 2010): all agree within 3-5 mm, and with the section of the Kumoha cab fitted earlier from
 * other photographs. Below a fold 1.03 m up the side is an upright sill panel; it ends at SILL.
 * The section used up to Phase 2.1 (NOSE0) was 4.5 cm too wide on either side at floor level. */
export const SILL=.882,EDGE=1.354;
export const SHAPE=spline([[.80,1.284],[SILL,1.284],[1.024,1.284,0],[1.056,1.2895],[1.09,1.2995],[1.12,1.309],[1.2,1.334],[1.3,1.3645],[1.4,1.390],[1.5,1.4085],[1.6,1.419],[1.7,1.4238],[1.85,1.4257],[2.0,1.426],[2.2,1.4245],[2.4,1.4203],[2.6,1.4122],[2.8,1.3985],[2.92,1.385],[2.98,1.373],[EAVES,EDGE,-.31]]);
/** Paint and trim of the white cabs are laid out from SOLE, the station of their lower edge; its true height
 * falls toward the nose (broadside of A2 for the Kuro; A5 and the A6x set for the Kumoha). */
export const hull1=spline([[7.2,.880,0],[8.0,.877],[8.4,.870],[8.7,.860],[9.0,.846],[9.16,.8365],[9.32,.827],[9.5,.802],[9.7,.784],[9.95,.759],[10.2,.727],[10.42,.709],[10.62,.701],[10.8,.689],[11,.675,0]]);
export const hull6=spline([[8.43,.880,0],[8.6,.875],[8.8,.866],[9.05,.852],[9.29,.838],[9.41,.830],[9.53,.821],[9.77,.803],[9.94,.785],[10.04,.767],[10.12,.749],[10.19,.732],[10.24,.719],[10.29,.707],[10.35,.695],[10.41,.685],[10.46,.678],[10.60,.673,0]]);
/** True height of paint station q on the side sheet of a cab. */
export const footLine=(hull,q)=>q>=1.0?q:q+(hull-SOLE)*(1.0-q)/(1.0-SOLE);
/** Ordinary body roof, 3.37 m on the centre line: almost flat, with square shoulders. Read off
 * the end of the white cap on four registered photographs (A5, A7 twice, A8) and the trim at the ends of the body. */
export const lowRoof=spline([[0,3.37,0],[.51,3.367],[.85,3.361],[1.04,3.354],[1.13,3.342],[1.19,3.321],[1.235,3.290],[1.27,3.246],[1.30,3.190],[1.331,3.112],[EDGE,EAVES,-3.2]]);
/** Inverse of the shoulder: half width of the steel roof at height y above the eaves. */
export const shoulderAt=y=>{let a=1.04,b=EDGE;for(let i=0;i<24;i++){const k=(a+b)/2;if(lowRoof(k)>y)a=k;else b=k;}return (a+b)/2;};
/** The family of the nose was fitted with these half widths; its corner exponents are carried over. */
const NOSE0=spline([[SOLE,1.269,.303],[.9,1.286],[1.028,1.326],[1.12,1.355],[1.24,1.389],[1.392,1.414],[1.551,1.424],[1.73,1.426],[2.04,1.426],[2.428,1.423],[2.68,1.413],[2.941,1.392],[EAVES,1.376,-.203]]);
export const highRoof=spline([[0,TOP,0],[.52,3.434],[.92,3.409],[1.073,3.385],[1.17,3.355],[1.232,3.32],[1.288,3.25],[1.323,3.157],[EDGE,EAVES,-4.2]]);
const RISE=TOP-EAVES;
/** Height made regular at the crown, where every section shrinks like a square root. */
export const eta=y=>y<=EAVES?y:EAVES+(1-Math.sqrt(clamp((TOP-y)/RISE)))*2*RISE;
const Xs=spline([[0.6,10.527],[0.7,10.637],[0.82,10.774],[0.96,10.886],[1,10.9083],[1.08,10.9377],[1.16,10.9409],[1.24,10.9237],[1.32,10.8924],[1.4,10.855],[1.48,10.811],[1.56,10.7592],[1.64,10.7004],[1.72,10.6355],[1.8,10.5648],[1.88,10.4888],[1.96,10.4083],[2.04,10.3248],[2.12,10.2402],[2.2,10.1569],[2.28,10.0769],[2.36,10.0016],[2.44,9.9316],[2.52,9.8665],[2.6,9.805],[2.64,9.7746],[2.68,9.7438],[2.72,9.712],[2.76,9.6786],[2.8,9.6429],[2.84,9.6047],[2.88,9.564],[2.92,9.5209],[2.96,9.4757],[3.0,9.4287],[3.04,9.3799],[3.08,9.3296],[3.12,9.2785],[3.16,9.2262],[3.2,9.1732],[3.24,9.1196],[3.32,9.0124],[3.55,8.695],[3.7,8.447],[3.843,8.198]]);
const Ms=spline([[0.7,4.621],[1,4.973],[1.08,4.626],[1.16,4.466],[1.24,4.494],[1.32,4.674],[1.4,4.951],[1.48,5.268],[1.56,5.604],[1.64,5.942],[1.72,6.256],[1.8,6.524],[1.88,6.731],[1.96,6.864],[2.04,6.915],[2.12,6.881],[2.2,6.762],[2.28,6.558],[2.36,6.277],[2.44,5.928],[2.52,5.541],[2.6,5.089],[2.64,4.844],[2.68,4.603],[2.72,4.324],[2.76,4.022],[2.8,3.711],[2.84,3.42],[2.88,3.155],[2.92,2.917],[2.96,2.718],[3.0,2.553],[3.04,2.428],[3.08,2.314],[3.12,2.199],[3.16,2.114],[3.2,2.043],[3.24,1.98],[3.32,1.853],[3.5,1.39],[3.843,1.032]]);
const Ns=spline([[0.7,1.919],[1,2.417],[1.08,2.74],[1.16,2.92],[1.24,2.948],[1.32,2.821],[1.4,2.584],[1.48,2.332],[1.56,2.148],[1.64,2.03],[1.72,1.966],[1.8,1.942],[1.88,1.947],[1.96,1.972],[2.04,2.008],[2.12,2.048],[2.2,2.086],[2.28,2.117],[2.36,2.138],[2.44,2.147],[2.52,2.145],[2.6,2.167],[2.64,2.183],[2.68,2.171],[2.72,2.196],[2.76,2.251],[2.8,2.332],[2.84,2.391],[2.88,2.426],[2.92,2.442],[2.96,2.425],[3.0,2.379],[3.04,2.277],[3.08,2.189],[3.12,2.186],[3.16,2.164],[3.2,2.129],[3.24,2.071],[3.32,1.987],[3.5,1.985],[3.843,2.007]]);
const Rs=spline([[2.0,9.16,0],[2.12,9.1548],[2.2,9.1435],[2.28,9.1229],[2.36,9.0914],[2.44,9.0482],[2.52,8.9926],[2.6,8.9236],[2.64,8.8889],[2.68,8.8612],[2.72,8.8266],[2.76,8.7857],[2.8,8.7354],[2.84,8.6816],[2.88,8.6234],[2.92,8.5588],[2.96,8.4925],[3.0,8.428],[3.04,8.3713],[3.08,8.317],[3.12,8.243],[3.16,8.163],[3.2,8.0845],[3.24,8.0118],[3.32,7.8511],[3.5,7.618],[3.843,7.432]]);
const Ws0=spline([[EAVES,1.376,-.203],[3.12,1.348],[3.22,1.3],[3.36,1.217],[3.55,0.901],[3.7,0.517],[3.843,0]]);
const Ws=spline([[EAVES,EDGE,-.31],[3.12,1.328],[3.22,1.286],[3.36,1.213],[3.55,0.901],[3.7,0.517],[3.843,0]]);
// Half width of the steel-body roof section at the same heights, for the join at CAP0.
const Hs=(()=>{const rows=[];for(let i=0;i<=160;i++){const s=EDGE*Math.sin(i/160*Math.PI/2);rows.push([eta(highRoof(s)),s]);}rows.reverse();return spline(rows.filter((r,i)=>!i||r[0]>rows[i-1][0]+1e-7));})();
export const centreX=y=>Xs(eta(y));
const wall0=y=>y>=SOLE?NOSE0(y):NOSE0(SOLE)+(y-SOLE)*.303;
/** The cab is drawn in below the waist, as on the gangway end: far-side outlines of A9 head-on and
 * A7, and the foot of the crew door on the same two photographs (within 1 cm of each other). With the
 * section of the body put right this is simply the lean of the side carried on down without the upright sill panel. */
const drawn=spline([[.60,.018],[.70,.018],[.79,.020],[.90,.026],[1.05,.030],[1.17,.033],[1.28,.030],[1.43,.017],[1.56,.003],[1.64,0,0]]);
const foot=spline([[.60,1.178],[.70,1.208],[.79,1.233],[SOLE,1.2465],[.90,1.2605],[.97,1.2745],[1.06,1.2907,.28]]);
/** half width and corner exponent of the nose; the exponent keeps the section where |z| = 1 m */
const noseW=y=>y>=1.06?SHAPE(y):Math.min(SHAPE(y),foot(y)),noseM=(e,y)=>y>EAVES?(e>=3.36?Ms(e):Ms(e)*Math.log(Ws0(e))/Math.log(Ws(e))):Ms(e)*Math.log(wall0(y))/Math.log(noseW(y));
export const tuck1=(x,y)=>y>=1.06?0:(SHAPE(y)-noseW(y))*smooth(CAP0,8.5,x);
/** The exponent falls to about 1 at the top of the dome, which taken literally is a crease along the
 * centre line; the real roof is a rounded hump there. (|z|/W)^M is therefore rounded over the middle
 * A of the half width above the brow. Both ends keep their place and M = 2 is not changed at all. */
const roundA=e=>ROUND*smooth(3.10,3.30,e);
const lift=(t,m,a)=>{if(a<=0)return Math.pow(t,m);const o=Math.pow(a,m);return (Math.pow(t*t+a*a,m/2)-o)/(Math.pow(1+a*a,m/2)-o);};
const drop=(g,m,a)=>{if(a<=0)return Math.pow(g,1/m);const o=Math.pow(a,m);return Math.sqrt(Math.max(0,Math.pow(g*(Math.pow(1+a*a,m/2)-o)+o,2/m)-a*a));};
/** plan section at height y: distance off the centre line -> x */
export function planX(s,y){
 const e=eta(y),W=y>EAVES?Ws(e):noseW(y),R=Rs(e);
 return R+(Xs(e)-R)*Math.pow(clamp(1-lift(clamp(s/W),noseM(e,y),roundA(e))),1/Ns(e));
}
// Tables against w = sqrt((TOP-y)/RISE), so that the roof height can be solved quickly.
const K=1024,T=(()=>{const f=[Xs,Rs,Ns,Ms,Ws,Hs,roundA].map(()=>new Float64Array(K+1));for(let i=0;i<=K;i++){const e=EAVES+(1-i/K)*2*RISE;[Xs,Rs,Ns,e=>noseM(e,9),Ws,Hs,roundA].forEach((g,j)=>f[j][i]=g(e));}return f;})();
const FULL=8.55;
function widthW(x,w,k){
 const u=clamp(w)*K,i=Math.min(K-1,u|0),t=u-i,g=j=>T[j][i]+(T[j][i+1]-T[j][i])*t,W=mix(g(5),g(4),k),R=g(1);
 if(x<=R)return W;
 const X=g(0);return x>=X?0:W*drop(1-Math.pow((x-R)/(X-R),g(2)),g(3),g(6));
}
/** half width of the car at station x and height y */
export function sideAt(x,y){
 if(y>EAVES)return widthW(x,Math.sqrt(clamp((TOP-y)/RISE)),smooth(CAP0,FULL,x));
 const R=Rs(y);if(x<=R)return SHAPE(y)-tuck1(x,y);const W=noseW(y);
 const X=Xs(y);return x>=X?0:W*Math.pow(1-Math.pow((x-R)/(X-R),Ns(y)),1/noseM(y,y));
}
/** Edge between the side sheets and the face. Above the panes it follows the brow back,
 * since the level sections there are already turning in ahead of the crew door. */
export const JOIN=9.16,WARP=8.70,JOIN_RIGHT=8.690; // z>0: straight, just ahead of the crew door
export const joinX=spline([[2.72,JOIN,0],[2.845,9.145],[2.90,9.115],[2.96,9.030],[EAVES,8.78]]);
export const sheetX=(x,y)=>x<=WARP||y<=2.72?x:WARP+(x-WARP)*(joinX(y)-WARP)/(JOIN-WARP);
export const capInset=(x,y)=>x<=CAP0||y<=2.001?0:SHAPE(Math.min(y,EAVES))-sideAt(x,Math.min(y,EAVES));
export const edgeAt=x=>sideAt(x,EAVES);
/** Clearance between the cab lining and the skin, and the half width of that lining. */
export const liningGap=x=>.050+.040*smooth(8.7,9.1,x);
export const liningAt=(x,y)=>sideAt(x,Math.min(y,3.40))-liningGap(x);
/** The dome is a local swelling above the cab: from about x = 8.5 back it sinks, shoulders
 * first, into the ordinary body roof and meets it without a step (outlines of A2, A7 twice,
 * A8 and A9; 1.3 cm rms). The level sections alone would carry it level to the joint. */
const sink=(x,s)=>{const t=s*s;return 1-smooth(CAP0,8.494-.037*t-.185*t*t,x);};
/** roof height at x ahead of CAP0, |z|=s; EAVES outside the edge of the roof */
export function roofAt(x,s){const k=sink(x,s),y=domeAt(x,s);return k<=0||y<=EAVES?y:mix(y,lowRoof(Math.min(EDGE,s*EDGE/edgeAt(x))),k);}
function domeAt(x,s){
 const k=smooth(CAP0,FULL,x);s=Math.max(s,1e-4); // on the axis itself the sections have no width to solve for
 if(s>=widthW(x,1,k))return EAVES;
 let lo=0,hi=1,a=widthW(x,0,k)-s,b=widthW(x,1,k)-s;
 if(a>=0)return TOP;
 for(let i=0,side=0;i<40&&hi-lo>1e-7;i++){
  const w=i%3===2?(lo+hi)/2:lo+(hi-lo)*clamp(a/(a-b),.02,.98),f=widthW(x,w,k)-s;
  if(f<0){lo=w;a=f;if(side<0)b*=.5;side=-1;}else{hi=w;b=f;if(side>0)a*=.5;side=1;}
 }
 const w=(lo+hi)/2;return TOP-RISE*w*w;
}
/** outward normal of the white roof, from the level sections either side of the point */
export function roofNormalAt(x,y,z){
 const e=edgeAt(x)-.004,s=Math.min(Math.abs(z),e),h=.0015,H=(x,s)=>roofAt(x,Math.abs(s));
 const gx=(H(x+h,s)-H(x-h,s))/(2*h),gs=(H(x,s+h)-H(x,s-h))/(2*h),k=1/Math.hypot(gx,1,gs);
 return [-gx*k,k,-gs*k*Math.sign(z||1)];
}
