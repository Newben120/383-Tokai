// Analytic stainless body and enamel loft. Measurements / uncertainty: docs/A.
import {DEST_X,RULE_X,RULE,PORT_SIDE,LAMP_X,LAMP_GAP,CORNER} from './register.js';
import {mix,clamp,spline,smooth,lin} from './form.js';
import {EAVES,SOLE,SILL,EDGE,SHAPE,lowRoof,shoulderAt,CAP0,capInset,edgeAt,roofAt} from './kuro-section.js';
export {EAVES,SOLE,SILL,EDGE,SHAPE,CAP0,capInset};
/** End of the painted cab. On the Kuro it lies about 7 cm further back on the side of the long pane
 * (A5, A8 and a panorama against A2 broadside; windows and crew door agree on both sides). */
export const CAB_SKEW=.075,CAB_START={1:7.274,6:8.43},HEAD_JOIN={1:9.16,6:9.60},ROOF_TRIM={1:7.73,6:8.75};
// Kumoha: the cab section draws in below the waist and a little at the cap
// (pairs of points on A205 and A6; half widths of the finished front section).
export const CAB_HALF=spline([[.60,1.200],[.673,1.222],[.75,1.238],[SOLE,1.250],[.9,1.262],[1.0,1.281],[1.12,1.310],[1.24,1.345],[1.34,1.377],[1.45,1.403],[1.551,1.418],[1.73,1.425],[2.04,1.426],[2.428,1.423],[2.68,1.412],[2.92,1.389],[EAVES,1.355,-.30]]);
export const CAB6_TAPER=[8.0,9.30];
export const cabNarrow=(x,y)=>(SHAPE(y)-CAB_HALF(y))*smooth(...CAB6_TAPER,Math.abs(x));
// Kumoha: chamfer along the lower edge of the white shell. Its fold is .12 m up at the front, climbs
// and narrows along the side and runs out at the rear end of the skirt (broadside of the A6x set, A205).
export const fold6=spline([[9.20,.846,0],[9.30,.854],[9.444,.866],[9.65,.868],[9.914,.860],[10.094,.840],[10.25,.816],[10.40,.799],[10.60,.795,0]]);
/** How far the shell lies inside its upper surface at |x| and height y, along the plan normal. */
export const tuck6=(x,y)=>{
 if(x<=9.20)return 0;const t=fold6(x)-y,w=.006,s=t<=-w?0:t>=w?t:(t+w)*(t+w)/(4*w);
 return s&&s*mix(.30,.44,smooth(9.7,10.35,x));
};
export const capEdge=(x,no=1)=>no===6?EDGE-cabNarrow(x,EAVES):no===1&&x>CAP0?edgeAt(x):EDGE;
// White dome of the Kumoha: least-squares fit to 140 outline points of the four registered
// photographs (A6, A101, A7, A205), about 1 cm rms (qa/phase21/R/photogrammetry/dome6.py).
const gateRoof=spline([[0,3.4285,0],[.36,3.4190],[.72,3.4055],[1.0,3.3885],[1.11,3.376],[1.194,3.348],[1.260,3.294],[1.3014,3.198],[1.3314,3.112],[1.355,EAVES,-3.2]]);
export function crown(x,z,no){
 const a=Math.abs(z);
 if(no===1&&x>CAP0)return roofAt(x,a); // one family with the face: kuro-section.js
 if(no===6&&x<-4.2){const e=capEdge(x,6);return mix(lowRoof(a*EDGE/e),gateRoof(a*1.355/e),smooth(4.2,8.9,Math.abs(x)));}
 return lowRoof(a);
}
export const roofHalf=[0,.24,.5,.71,.85,.955,1.04,1.085,1.12,1.15,1.18,1.205,1.23,1.25,1.267,1.283,1.298,1.311,1.322,1.332,1.341,1.348,EDGE];
export const roofZ=[...roofHalf.slice(1).reverse().map(q=>-q),...roofHalf];
export const S=side=>(x,y,w=0)=>[x,y,(SHAPE(y)+w)*side];
export const headEnd=(no,ends)=>no===1?[ends[0],HEAD_JOIN[1]]:no===6?[-HEAD_JOIN[6],ends[1]]:ends.slice();
// The film of the window band ends 2 cm below the white line; bare steel shows between them (A5, cars 2 and 3).
export const BANDS={lowerWhite:1.505,thinLow:1.522,thinHigh:1.55,wideLow:1.571,wideHigh:1.701,brown:1.724,film:2.716,pinTop:2.740,pinTop2:2.762,steelBand:2.915,cabWhite:2.974};
// Height at which the white cab roof starts (car 1: level all round the face).
export const CAB_WHITE={1:2.898,6:2.90};
// Pressing lines (A2 broadside, A5 cars 2-6 and A7 cars 1-4 through solved cameras): three fine steps in the
// bare steel below the stripes, each a bright upper edge over a dark line, which stop short of doors, body ends
// and cab; below them the joint of the sill, a thin dark line along the whole steel body. Five bare-steel
// ribs 2 cm wide run across the brown band, the doors included.
export const STEPS=[1.1175,1.300,1.487],SEAM=.947,RIBS=[1.884,2.052,2.223,2.397,2.567],RIB=.0100;
// One black glazing strip runs from the first saloon window to the last.
export const STRIP={low:1.727,high:2.713,beyond:.036};
export const SECTION=[SOLE,.869,.899,.976,1.010,1.022,1.032,1.044,1.060,1.09,1.12,1.16,1.2,1.25,1.3,1.35,1.4,1.447,1.48,...Object.values(BANDS),1.85,2.04,2.22,2.42,2.59,2.68,2.877,2.943,EAVES].sort((a,b)=>a-b);
export function partition(lo,hi,values){
 const splits=[lo,...values.filter(v=>v>lo+1e-6&&v<hi-1e-6),hi].sort((a,b)=>a-b);
 return splits.filter((v,i)=>i===0||v-splits[i-1]>.000001);
}
export function bandAt(y,m,cab=false){
 const b=BANDS;
 return y<b.lowerWhite?(cab?m.white:m.steel):y<b.thinLow?m.white:y<b.thinHigh?m.orange:y<b.wideLow?m.white:y<b.wideHigh?m.orange:y<b.brown?m.white:y<b.film||cab&&y<b.pinTop?(cab?m.cabPaint:m.warm):!cab&&y<b.pinTop?m.steel:!cab&&y<b.pinTop2?m.white:y<(cab?(cab===true?b.cabWhite:cab):b.steelBand)?(cab?m.cabPaint:m.warm):cab?m.white:m.steel;
}
export function sheet(form,m,lo,hi,bottom,top,holes,face,side,{cab=false,flat=null,inside=false,fine=null,fineFrom=2.76,rows=[],strip=null,pressed=true,steps=[],sill=false}={}){
 const plain=cab||flat,within=y=>y>bottom+.02&&y<top-.02,seams=plain||!steps.length?[]:STEPS.filter(within),groove=sill?[SEAM]:[],ribs=plain?[]:RIBS.filter(within);
 const CUTS=holes.flatMap(h=>[h.y-h.h*.5,h.y+h.h*.5]);
 const ys=partition(bottom,top,flat?[...rows,...CUTS]:[...SECTION,...rows,...(typeof cab==='number'?[cab]:[]),...CUTS,...seams.flatMap(y=>[y-.0042,y,y+.0088]),...groove.flatMap(y=>[y-.0034,y-.0016,y+.0016,y+.0034]),...ribs.flatMap(y=>[y-RIB-.002,y-RIB,y+RIB,y+RIB+.002]),...(strip?[STRIP.low,STRIP.high]:[])]);
 const raised=y=>ribs.some(v=>Math.abs(y-v)<RIB+1e-6)?.0022:groove.some(v=>Math.abs(y-v)<.0017)?-.0032:0,bump=y=>seams.some(v=>Math.abs(v-y)<1e-6)?.0026:0;
 const onRib=y=>ribs.some(v=>Math.abs(y-v)<RIB+.0021),onStep=y=>seams.find(v=>y>v-.0043&&y<v+.0089),onSeam=y=>groove.some(v=>Math.abs(y-v)<.0035);
 // A step rises over 12 mm at either end.
 const EASE=.012,run=x=>steps.reduce((k,[a,b])=>Math.max(k,clamp(Math.min(x-a,b-x)/EASE)),0),STOPS=seams.length?steps.flatMap(([a,b])=>[a,a+EASE,b-EASE,b]):[];
 const sign=inside?-side:side;
 // Every row breaks at the edges of every opening: rows that meet share all their corners, no pinholes.
 const edges=[...holes.flatMap(h=>[h.x-h.w*.5,h.x+h.w*.5]),...STOPS];
 for(let j=1;j<ys.length;j++){
  const y0=ys[j-1],y1=ys[j],y=(y0+y1)*.5;
  const step=onStep(y),plate=flat||(onRib(y)?m.rib:onSeam(y)?m.stepShade:bandAt(y,m,cab)),glazed=strip&&y>STRIP.low&&y<STRIP.high;
  const row=holes.filter(h=>Math.abs(h.y-y)<h.h/2).sort((a,b)=>a.x-b.x);
  let x=lo;
  function span(x0,x1){
   if(x1-x0<.000005)return;
   const xs=partition(x0,x1,fine&&y>fineFrom?[...edges,...fine]:edges);
   for(let i=1;i<xs.length;i++)cell(xs[i-1],xs[i]);
  }
  function cell(x0,x1){
   if(glazed){const [a,b]=strip;for(const c of [a,b])if(x0<c-1e-6&&x1>c+1e-6){cell(x0,c);cell(c,x1);return;}}
   const black=glazed&&x0>strip[0]-1e-6&&x1<strip[1]+1e-6,press=step&&run((x0+x1)/2)>0,bead=black?()=>0:raised,mat=press?(y>step?m.stepEdge:m.stepShade):plate,lift=press?(x,y)=>bump(y)*run(x):()=>0;
   const curvature=(u,v)=>{
    let dy=(bead(y1)-bead(y0)+lift((x0+x1)/2,y1)-lift((x0+x1)/2,y0))/(y1-y0);
    // One-sided at the foot and the eaves: the section is not defined beyond them.
    const va=Math.max(bottom,v-.0002),vb=Math.min(top,v+.0002),dv=vb-va,p=face(u,va),q=face(u,vb);
    const dz=(q[2]-p[2])/dv+dy*side;
    if(!fine){const ks=1/Math.hypot(1,dz);return [0,-dz*ks,ks];}
    // Drawn-in cab sheets: their columns may lean, so take both directions.
    const a=face(u-.002,v),b=face(u+.002,v),ux=(b[0]-a[0])/.004,uz=(b[2]-a[2])/.004,dx=uz/(ux||1),vx=(q[0]-p[0])/dv,gy=dz-dx*vx,ks=1/Math.hypot(1,gy,dx);
    return [-dx*ks,-gy*ks,ks];
   };
   form.grid(black?m.bandBlack:mat,[x0,x1],[y0,y1],(x,y)=>face(x,y,bead(y)+lift(x,y)),sign,null,curvature);
  }
  for(const h of row){span(x,Math.min(hi,h.x-h.w*.5));x=Math.max(x,h.x+h.w*.5)}
  span(x,hi);
 }
}
// Corrugated roof sheet: 17 grooves counted across the gangway end from above (A-set leaving a curve,
// photo 05), 122 mm apart by the cab aerials (z 0 and .48) and the edge of the cooler (z .91). Depth and
// width of a groove are estimates. The sheet stops short of the shoulders, which are plain steel.
export const GROOVE={n:17,pitch:.122,floor:.019,mid:.026,top:.033,depth:.013,edge:1.04};
const grooveAt=z=>{const k=Math.round(z/GROOVE.pitch);return Math.abs(k)<=(GROOVE.n-1)/2?GROOVE.depth*(1-smooth(GROOVE.floor,GROOVE.top,Math.abs(z-k*GROOVE.pitch))):0;};
const roofStrips=(()=>{
 const G=GROOVE,out=[],flat=(a,b)=>partition(a,b,roofZ);let from=-G.edge;
 for(let i=0;i<G.n;i++){const c=(i-(G.n-1)/2)*G.pitch;
  out.push([0,partition(from,c-G.mid,[...roofZ.filter(z=>Math.abs(z)>.95||z===0),i?c-G.pitch+G.top:-9,c-G.top])]);
  out.push([1,[c-G.mid,c-G.floor,c+G.floor,c+G.mid]]);from=c+G.mid;}
 out.push([0,partition(from,G.edge,[(G.n-1)/2*G.pitch+G.top,...roofZ])]);
 return {ribbed:out,left:flat(-EDGE,-G.edge),right:flat(G.edge,EDGE),plain:flat(-G.edge,G.edge)};
})();
export function roof(form,m,x0,x1,no,entries=()=>[]){
 if(no===1)x1=ROOF_TRIM[1];if(no===6)x0=-ROOF_TRIM[6];
 const edge=no===1?7.274:no===6?-CAB_START[6]:null;
 // Kumoha: the end of the white cap stands almost upright and rounds over with the shoulder (A205, A6).
 const lean=(x,z)=>no===1?-CAB_SKEW*(.5+z/(2*EDGE))*Math.max(0,1-Math.abs(x-edge)/.32):no===6?-.030*smooth(EAVES,3.36,crown(x,z,6))*Math.max(0,1-Math.abs(x-edge)/.32):0;
 const ends=[no===6?edge:x0,no===1?edge:x1],run=x=>smooth(0,.045,Math.min(x-ends[0],ends[1]-x));
 const U=partition(x0,x1,[ends[0]+.022,ends[0]+.045,ends[1]-.045,ends[1]-.022,...(edge!==null?[edge,...lin(edge-.34,edge+.84,20),...(no===6?lin(-8.9,-4.2,32):[])]:[])]);
 for(let i=1;i<U.length;i++){
   let x=U[i],prev=U[i-1],isCab=edge!==null&&(no===1?prev>=edge:x<=edge);
   for(const [k,zs] of [[2,roofStrips.left],...(isCab?[[0,roofStrips.plain]]:roofStrips.ribbed),[2,roofStrips.right]]){
    // The same narrowing of the section as the surface below; one-sided at the eaves.
    const across=(x,t)=>no===1&&x>CAP0||no===6&&x<-7.9?t*capEdge(x,no)/EDGE:t;
    const norm=(x,t)=>{
      const e=capEdge(x,no)-.004,w=clamp(across(x,t),-e,e),u=(crown(x+.001,w,no)-crown(x-.001,w,no))*500,v=(crown(x,w+.001,no)-crown(x,w-.001,no))*500;
      let d=1/Math.hypot(u,1,v);return [u*d,-d,v*d];
    };
    const cut=isCab||k===2?null:(x,t)=>{const [nx,ny,nz]=norm(x,t),q=run(x),v=(grooveAt(t+.0005)-grooveAt(t-.0005))*1000*q,w=nz/-ny-v,d=1/Math.hypot(1,nx,w);return [nx*d,-d,w*d];};
    form.grid(isCab?m.white:k===2?m.steel:k?m.roofGroove:m.roof,[prev,x],zs,(x,t)=>{const z=across(x,t),d=cut?grooveAt(t)*run(x):0;x+=lean(x,z);return [x,crown(x,z,no)-d,z]},-1,null,cut||norm);
   }
 }
 const steelX=no===6?edge:x0;
 for(let side of [-1,1]){
   const end=no===1?edge-(side>0?CAB_SKEW:0):x1;
   const s=S(side);
   // The longitudinal press line terminates before every display, visible
   // from both sides of A4. A continuous pipe occludes the printed legend.
   const gaps=[[DEST_X[no],PORT_SIDE.open[0]*.5+.062],...RULE_X[no].map(x=>[x,RULE.open[0]*.5+.062]),[LAMP_X[no],LAMP_GAP],...entries(side)].sort((a,b)=>a[0]-b[0]);
   for(const [y,r,metal] of [[2.938,.0095,m.brushed]]){
     let left=steelX+.01;
     for(const [cx,half] of [...gaps,[end,0]]){
        if(cx-half>left+.003)form.pipe(metal,[s(left,y,-.007),s(left+.006,y,-.006),s(left+.016,y,-.0053),s(cx-half-.016,y,-.0053),s(cx-half-.006,y,-.006),s(cx-half,y,-.007)],[r*.45,r*.8,r,r,r*.8,r*.45],8);
        left=Math.max(left,cx+half);
     }
   }
   // Both elementary upper roll-formed edges run continuously ABOVE the
   // display. The lower longitudinal pressing alone is interrupted at a bezel.
   // Heights 3.08 (three sign close-ups, 2023 and 2025) and 3.17 m (A2 broadside, Kuro383-7 from both sides).
   // The lower of the two stops on either side of the lamps.
   const k=LAMP_X[no];
   for(const [z,d,r,runs] of [[shoulderAt(3.08),-.0010,.0082,[[steelX,k-LAMP_GAP],[k+LAMP_GAP,end]]],[shoulderAt(3.17),-.0006,.0080,[[steelX,end]]]])for(const [a,b] of runs)
    form.pipe(m.brushed,partition(a,b,U).map(x=>[x,crown(x,z,no),side*(z+d)]),r,7);
 }
}
/** Lower edge of a side sheet, folded in under the body: X stations, y(x) its height, z(x) the half width there. */
export function foot(form,mat,X,y,z,side){
 const Q=[[.012,.027],[-.0012,.027],[-.0012,.0025],[0,0]];
 form.grid(mat,X,lin(0,3,3),(x,k)=>{const [a,b]=Q[Math.round(k)];return [x,y(x)+a,side*(z(x)-b)];},side);
}
/** Underframe behind the sill panels, seen from below. */
export function bottom(form,m,x0,x1){
 const l=SHAPE(SILL);
 form.box(m.iron,(x0+x1)*.5,.985,0,x1-x0,.18,2*l-.05);
 for(const side of [-1,1]){
  foot(form,m.steel,[x0,x1],()=>SILL,()=>l,side);
  form.patch(m.iron,S(side),x0,x1,SILL+.012,1.12,-.027,-side,1,6);
  form.grid(m.iron,[x0,x1],[1.22,1.29],(x,z)=>[x,1.095,side*z],-side);
 }
}
export function endwall(form,m,x,dir,width){
 const half=width/2,lintel=3.095;
 const shape=(z,y,w=0)=>[x+w*dir,y,z];
 const ys=partition(SILL,EAVES,[...SECTION,1.12]);
 for(const sign of [-1,1])form.grid(m.endcoat,[0,1],ys,(t,y)=>shape(sign*mix(half,SHAPE(y)-CORNER.r,t),y),-dir*sign);
 form.patch(m.iron,shape,-half,half,SILL,1.12,0,-dir);
 const zs=partition(-EDGE,EDGE,[...roofZ,-half,half]);
 for(let i=1;i<zs.length;i++){
   let z0=zs[i-1],z1=zs[i],y0=Math.abs((z1+z0)/2)<half?lintel:EAVES;
   form.grid(m.endcoat,[z0,z1],[0,1],(z,q)=>shape(z,mix(y0,crown(x,z,0),q)),-dir);
 }
 for(const z of [-half,half])form.grid(m.gasket,[-.098,.005],[1.12,lintel],(w,y)=>shape(z,y,w),-Math.sign(z)*dir);
 form.grid(m.gasket,[-half,half],[-.098,.005],(z,w)=>shape(z,lintel,w),-dir);
}
