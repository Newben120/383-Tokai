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
 * lines to about 1 px. See docs/phase21/REFERENCES.md and qa/phase21/R/face1_fit.py. */
import {mix,clamp,smooth,spline} from './form.js';
export const EAVES=3.045,SOLE=.842,TOP=3.444,CAP0=7.30;
export const SHAPE=spline([[SOLE,1.269,.303],[.9,1.286],[1.028,1.326],[1.12,1.355],[1.24,1.389],[1.392,1.414],[1.551,1.424],[1.73,1.426],[2.04,1.426],[2.428,1.423],[2.68,1.413],[2.941,1.392],[EAVES,1.376,-.203]]);
export const highRoof=spline([[0,TOP,0],[.52,3.434],[.92,3.409],[1.073,3.385],[1.18,3.355],[1.246,3.32],[1.305,3.25],[1.343,3.157],[1.376,EAVES,-4.926]]);
const RISE=TOP-EAVES;
/** Height made regular at the crown, where every section shrinks like a square root. */
export const eta=y=>y<=EAVES?y:EAVES+(1-Math.sqrt(clamp((TOP-y)/RISE)))*2*RISE;
const Xs=spline([[0.6,10.527],[0.7,10.637],[0.82,10.774],[0.96,10.886],[1.09,10.939],[1.2,10.937],[1.32,10.892],[1.48,10.812],[1.7,10.65],[1.95,10.423],[2.25,10.103],[2.52,9.861],[2.7,9.732],[2.82,9.637],[2.92,9.551],[EAVES,9.382],[3.12,9.278],[3.22,9.145],[3.36,8.964],[3.55,8.698],[3.7,8.447],[3.843,8.198]]);
const Ms=spline([[0.7,4.621],[1,4.973],[1.3,4.221],[1.6,6.153],[2,6.815],[2.4,6.234],[2.7,4.605],[2.88,3.359],[EAVES,2.802],[3.22,2.164],[3.5,1.302],[3.843,1.032]]);
const Ns=spline([[0.7,1.919],[1,2.417],[1.3,3.104],[1.6,1.881],[2,2.007],[2.4,2.087],[2.7,2.007],[2.88,1.931],[EAVES,1.987],[3.22,1.984],[3.5,2.005],[3.843,2.007]]);
const Rs=spline([[2.35,9.16,0],[2.6,8.891],[2.75,8.829],[2.9,8.671],[EAVES,8.348],[3.22,7.971],[3.5,7.618],[3.843,7.432]]);
const Ws=spline([[EAVES,1.376,-.203],[3.12,1.348],[3.22,1.3],[3.36,1.217],[3.55,0.901],[3.7,0.517],[3.843,0]]);
// Half width of the steel-body roof section at the same heights, for the join at CAP0.
const Hs=(()=>{const rows=[];for(let i=0;i<=160;i++){const s=1.376*Math.sin(i/160*Math.PI/2);rows.push([eta(highRoof(s)),s]);}rows.reverse();return spline(rows.filter((r,i)=>!i||r[0]>rows[i-1][0]+1e-7));})();
export const centreX=y=>Xs(eta(y));
const wall=y=>y>=SOLE?SHAPE(y):SHAPE(SOLE)+(y-SOLE)*.303;
/** plan section at height y: distance off the centre line -> x */
export function planX(s,y){
 const e=eta(y),W=y>EAVES?Ws(e):wall(y),R=Rs(e);
 return R+(Xs(e)-R)*Math.pow(clamp(1-Math.pow(clamp(s/W),Ms(e))),1/Ns(e));
}
// Tables against w = sqrt((TOP-y)/RISE), so that the roof height can be solved quickly.
const K=1024,T=(()=>{const f=[Xs,Rs,Ns,Ms,Ws,Hs].map(()=>new Float64Array(K+1));for(let i=0;i<=K;i++){const e=EAVES+(1-i/K)*2*RISE;[Xs,Rs,Ns,Ms,Ws,Hs].forEach((g,j)=>f[j][i]=g(e));}return f;})();
const FULL=8.55;
function widthW(x,w,k){
 const u=clamp(w)*K,i=Math.min(K-1,u|0),t=u-i,g=j=>T[j][i]+(T[j][i+1]-T[j][i])*t,W=mix(g(5),g(4),k),R=g(1);
 if(x<=R)return W;
 const X=g(0);return x>=X?0:W*Math.pow(1-Math.pow((x-R)/(X-R),g(2)),1/g(3));
}
/** half width of the car at station x and height y */
export function sideAt(x,y){
 if(y>EAVES)return widthW(x,Math.sqrt(clamp((TOP-y)/RISE)),smooth(CAP0,FULL,x));
 const W=wall(y),R=Rs(y);if(x<=R)return W;
 const X=Xs(y);return x>=X?0:W*Math.pow(1-Math.pow((x-R)/(X-R),Ns(y)),1/Ms(y));
}
/** Edge between the side sheets and the face. Above the panes it follows the brow back,
 * since the level sections there are already turning in ahead of the crew door. */
export const JOIN=9.16,WARP=8.70,JOIN_RIGHT=8.690; // z>0: straight, just ahead of the crew door
export const joinX=spline([[2.72,JOIN,0],[2.845,9.145],[2.90,9.115],[2.96,9.030],[EAVES,8.78]]);
export const sheetX=(x,y)=>x<=WARP||y<=2.72?x:WARP+(x-WARP)*(joinX(y)-WARP)/(JOIN-WARP);
export const capInset=(x,y)=>x<=CAP0||y<=2.351?0:SHAPE(Math.min(y,EAVES))-sideAt(x,Math.min(y,EAVES));
export const edgeAt=x=>sideAt(x,EAVES);
/** roof height at x ahead of CAP0, |z|=s; EAVES outside the edge of the roof */
export function roofAt(x,s){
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
