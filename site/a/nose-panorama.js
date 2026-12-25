/** Kuro 383 (Nagano end) front envelope, Phase 2.1.
 * The skin is ONE smooth family of level sections (kuro-section.js). Paint lines, panes
 * and joints are only curves drawn on it, so a falling stripe cannot bend the metal.
 * Lines, panes and fittings were read as rays through seven registered photographs and
 * intersected with that skin; the same corner seen from five directions agrees to 1-2 cm.
 * This is photogrammetry, not a maker's drawing.
 */
import {mix,clamp,smooth,spline} from './form.js';
import {HEAD_JOIN} from './profile.js';
import {SOLE,EAVES,TOP,centreX,planX,sideAt,edgeAt,roofAt,roofNormalAt,joinX,JOIN_RIGHT} from './kuro-section.js';
export {TOP,planX};
export const L=1.68,J=HEAD_JOIN[1];
/** plan: x -> camera-right |s| */
export const planS=sideAt;
// Rows of the roof: q is the height on the centre line; the outer columns start further
// back, on the join, and are shortened so that all of them end near x = 8.
const X1=centreX(EAVES),X2=centreX(TOP);
const roofX=(x0,q,JT)=>{const end=7.98+(X2-7.98)*(x0-JT)/(X1-JT);return x0-(X1-centreX(Math.min(TOP,q)))*(x0-end)/(X1-X2);};
const spread=(x,JT)=>x>=JT?1:edgeAt(x)/edgeAt(JT);
// Pillar: inboard edge (windscreen) and outboard edge (side pane).
const pillarIn=spline([[.60,1.02],[1.0,1.035],[1.36,1.026],[1.74,1.064],[2.14,1.062],[2.37,1.054],[2.59,1.043],[2.78,1.024],[2.84,1.013],[2.90,.992],[2.96,.980],[EAVES,.940]]);
const pillarOut=spline([[.60,1.065],[1.0,1.080],[1.36,1.085],[1.74,1.124],[2.14,1.130],[2.50,1.115],[2.78,1.086],[2.84,1.070],[2.90,1.041],[2.96,1.037],[EAVES,1.000]]);
export const U_IN=1.005,U_OUT=1.057,U_REAR=1.633,U_POST=1.656;
/** The two sides differ (A2, A5, A7, A8, A9 agree). Driver's side, u > 0: a triangular pane
 * that ends well ahead of the crew door, with a small separate light behind it. Other
 * side, u < 0: one long pane that runs back to the crew door, and no separate light. */
const flat=x=>()=>x;
const LEFT={rear:spline([[2.30,9.341,0],[2.55,9.331],[2.70,9.318],[2.845,9.296],[2.90,9.283],[2.96,9.225],[EAVES,9.00]]),post:spline([[2.30,9.275,0],[2.55,9.266],[2.70,9.253],[2.845,9.230],[2.90,9.217],[2.96,9.150],[EAVES,8.92]]),join:joinX},
 RIGHT={rear:flat(8.757),post:flat(8.714),join:flat(JOIN_RIGHT)};
const part=u=>u<0?RIGHT:LEFT;
/** signed face coordinate u -> [|s|, x] at height y */
export function station(u,y){
 const a=Math.abs(u),e=part(u);
 if(a<=U_IN){const s=a/U_IN*pillarIn(y);return [s,planX(s,y)];}
 const out=pillarOut(y);
 if(a<=U_OUT){const s=mix(pillarIn(y),out,(a-U_IN)/(U_OUT-U_IN));return [s,planX(s,y)];}
 const rear=e.rear(y),post=e.post(y),x=a<=U_REAR?mix(planX(out,y),rear,(a-U_OUT)/(U_REAR-U_OUT)):a<=U_POST?mix(rear,post,(a-U_REAR)/(U_POST-U_REAR)):mix(post,e.join(y),(a-U_POST)/(L-U_POST));
 return [planS(x,y),x];
}
/** signed distance off the centre line, camera-right -> signed u */
export function faceU(s,y){
 const w=Math.sign(s)||1,a=pillarIn(y);s=Math.abs(s);
 if(s<=a)return w*U_IN*s/a;
 const b=pillarOut(y);
 if(s<=b)return w*mix(U_IN,U_OUT,(s-a)/(b-a));
 return w*sideU(planX(s,y),y,w);
}
export function sideU(x,y,w=1){
 const e=part(w),front=planX(pillarOut(y),y),rear=e.rear(y),post=e.post(y);
 return x>=rear?U_OUT+(U_REAR-U_OUT)*(front-x)/(front-rear):x>=post?U_REAR+(U_POST-U_REAR)*(rear-x)/(rear-post):U_POST+(L-U_POST)*(post-x)/(post-e.join(y));
}
// Paint and joint lines, height as a function of station along the body. The band leaves the
// level about 0.2 m before the join; read every 5 cm off three rectified broadsides (A2, A5, A8).
const hull=spline([[9.10,SOLE],[J,SOLE],[9.32,0.827],[9.5,0.802],[9.7,0.784],[9.95,0.759],[10.2,0.727],[10.42,0.709],[10.62,0.701],[10.8,0.689],[11,0.675,0]]);
const bandLow=spline([[J,1.571,0],[9.32,1.571],[9.5,1.565],[9.7,1.533],[9.95,1.468],[10.2,1.394],[10.42,1.325],[10.62,1.265],[10.8,1.226],[11,1.188,0]]);
const bandTop=spline([[8.95,1.701,0],[9.07,1.6975],[J,1.690],[9.24,1.6805],[9.32,1.667],[9.40,1.6485],[9.5,1.624],[9.7,1.573],[9.95,1.507],[10.2,1.432],[10.42,1.365],[10.62,1.303],[10.8,1.264],[11,1.228,0]]);
const blackFoot=spline([[8.95,1.724,0],[9.07,1.7208],[J,1.7145],[9.24,1.7065],[9.32,1.6945],[9.40,1.6770],[9.5,1.6525],[9.7,1.603],[9.95,1.537],[10.2,1.463],[10.42,1.392],[10.62,1.33],[10.8,1.29],[11,1.254,0]]);
// Lower edge of both side panes: a black strip of constant depth above the stripes on either side.
const paneFoot=x=>blackFoot(x)+.0695;
const N_TABLE=150;
/** Height of each line against u: solved once, since x itself depends on y. */
function table(line,y0,w=1){
 const rows=[],stops=[];
 for(let i=0;i<=N_TABLE;i++)stops.push(L*i/N_TABLE);
 for(const a of [...new Set([...stops,U_IN,U_OUT,U_REAR,U_POST])].sort((a,b)=>a-b)){
  let y=y0;for(let k=0;k<12;k++)y=line(station(w*a,y)[1]);
  rows.push([a,y]);
 }
 return spline(rows);
}
const lines=(w,pane)=>({hull:table(hull,.75,w),low:table(bandLow,1.35,w),top:table(bandTop,1.4,w),black:table(blackFoot,1.4,w),pane:table(pane,1.5,w)});
const LINE_L=lines(1,paneFoot),LINE_R=lines(-1,paneFoot);
/** How far the band has dropped on the side sheet behind the join, for a paint row at height y. */
export function bandDrop(x,y){
 if(x<=8.95||y<=1.571||y>=1.85)return 0;
 const t=bandTop(x)-1.701,b=blackFoot(x)-1.724;
 return y<1.701?t*(y-1.571)/.13:y<1.724?mix(t,b,(y-1.701)/.023):b*(1.85-y)/.126;
}
/** The narrow stripe stays level, thins out over the last 0.2 m and ends in a small round tip. */
export const THIN_END=9.587,THIN_TIP=[9.52,9.55,9.577,9.5795,9.582,9.584,9.5855,9.5865];
const thinRow=spline([[9.28,.028,0],[9.40,.0250],[9.45,.0226],[9.51,.0180],[9.56,.0122],[9.577,.0098]]);
const tip=x=>{const h=thinRow(clamp(x,9.28,9.577));return x<=9.577?[1.522,1.522+h]:[-1,1].map(s=>1.522+.0049+s*.0049*Math.sqrt(clamp(1-((x-9.577)/.010)**2)));};
export const U_THIN=w=>sideU(THIN_END,1.535,w);
export const PANE={foot:1.850,top:2.850,cap:2.898};
const Q={sole:SOLE,low:1.571,top:1.701,black:1.724,side:1.763,foot:1.997,head:2.91,cap:2.974};
function ladder(u){
 const a=Math.abs(u),T=u<0?LINE_R:LINE_L,x=station(u,1.535)[1],w=smooth(U_IN,U_OUT,a),k=1-smooth(THIN_END-.02,THIN_END+.13,x);
 const h=T.hull(a),l=T.low(a),t=T.top(a),b=T.black(a),p=T.pane(a);
 const base=q=>mix(h,l,(q-Q.sole)/(Q.low-Q.sole)),[thinLow,thinHigh]=tip(Math.max(9.28,x));
 const inner=q=>mix(b,PANE.foot,(q-Q.black)/(Q.foot-Q.black)),outer=q=>mix(p,PANE.top,(q-Q.side)/(Q.head-Q.side));
 return [[Q.sole,h],[1.505,mix(base(1.505),1.505,k)],[1.522,mix(base(1.522),thinLow,k)],[1.55,mix(base(1.55),thinHigh,k)],[Q.low,l],[Q.top,t],[Q.black,b],
  [Q.side,mix(inner(Q.side),p,w)],[Q.foot,mix(PANE.foot,outer(Q.foot),w)],[Q.head,PANE.top],[Q.cap,PANE.cap],[EAVES,EAVES]];
}
const memo=new Map();
function rungs(a){
 let r=memo.get(a);
 if(!r){if(memo.size>4000)memo.clear();r=ladder(a);memo.set(a,r);}
 return r;
}
export function height(u,q){
 if(q>=EAVES)return EAVES;
 const r=rungs(u);let i=0;while(i<r.length-2&&q>r[i+1][0])i++;
 return mix(r[i][1],r[i+1][1],(q-r[i][0])/(r[i+1][0]-r[i][0]));
}
/** Point of the skin: u = camera-right coordinate, q = paint station. Above the eaves
 * q is the height on the centre line and the columns run straight back over the roof. */
export function point(u,q){
 u=clamp(u,-L,L);const sign=Math.sign(u);
 if(q<=EAVES){const y=height(u,q),[s,x]=station(u,y);return [x,y,-sign*s];}
 const JT=part(u).join(EAVES),[s0,x0]=station(u,EAVES),x=roofX(x0,q,JT),s=s0*spread(x,JT);
 return [x,roofAt(x,s),-sign*s];
}
/** Roof normal from the family itself. The mesh rows collapse onto the eaves at the
 * outer edge, where a difference of neighbouring points has no direction. */
export function roofNormal(u,q){const [x,y,z]=point(u,q);return roofNormalAt(x,y,z);}
/** Metric placement: s metres to the camera's right, y metres above rail. */
export function place(s,y){
 if(y<=EAVES){
  const u=faceU(s,y),r=rungs(u);let i=0;while(i<r.length-2&&y>r[i+1][1])i++;
  return [u,mix(r[i][0],r[i+1][0],(y-r[i][1])/(r[i+1][1]-r[i][1]))];
 }
 const JT=part(s).join(EAVES);let u=0,q=EAVES,s0=s;
 for(let k=0;k<6;k++){
  u=faceU(s0,EAVES);let lo=EAVES,hi=TOP;
  for(let i=0;i<30;i++){q=(lo+hi)/2;if(point(u,q)[1]<y)lo=q;else hi=q;}
  s0=s/spread(point(u,q)[0],JT);
 }
 return [u,q];
}
