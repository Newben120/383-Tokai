// Analytic stainless body and enamel loft. Measurements / uncertainty: docs/A.
import {DEST_X,RULE_X,RULE,PORT_SIDE} from './register.js';
import {mix,clamp,spline,smooth,lin} from './form.js';
import {EAVES,SOLE,SHAPE,lowRoof,CAP0,capInset,edgeAt,roofAt} from './kuro-section.js';
export {EAVES,SOLE,SHAPE,CAP0,capInset};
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
export const capEdge=(x,no=1)=>no===6?1.376-cabNarrow(x,EAVES):x<=CAP0?1.376:edgeAt(x);
// White dome of the Kumoha: least-squares fit to 140 outline points of the four registered
// photographs (A6, A101, A7, A205), about 1 cm rms (qa/phase21/R/photogrammetry/dome6.py).
const gateRoof=spline([[0,3.4285,0],[.36,3.4190],[.72,3.4055],[1.0,3.3885],[1.11,3.376],[1.194,3.348],[1.260,3.294],[1.3014,3.198],[1.3314,3.112],[1.355,EAVES,-3.2]]);
export function crown(x,z,no){
 const a=Math.abs(z);
 if(no===1&&x>CAP0)return roofAt(x,a); // one family with the face: kuro-section.js
 if(no===6&&x<-4.2){const e=capEdge(x,6);return mix(lowRoof(a*1.376/e),gateRoof(a*1.355/e),smooth(4.2,8.9,Math.abs(x)));}
 return lowRoof(a);
}
export const roofHalf=[0,.24,.5,.71,.85,.955,1.04,1.08,1.12,1.175,1.22,1.247,1.27,1.29,1.305,1.316,1.328,1.342,1.351,1.358,1.366,1.371,1.376];
export const roofZ=[...roofHalf.slice(1).reverse().map(q=>-q),...roofHalf];
export const S=side=>(x,y,w=0)=>[x,y,(SHAPE(y)+w)*side];
export const headEnd=(no,ends)=>no===1?[ends[0],HEAD_JOIN[1]]:no===6?[-HEAD_JOIN[6],ends[1]]:ends.slice();
export const BANDS={lowerWhite:1.505,thinLow:1.522,thinHigh:1.55,wideLow:1.571,wideHigh:1.701,brown:1.724,pinTop:2.740,pinTop2:2.762,steelBand:2.915,cabWhite:2.974};
// Height at which the white cab roof starts (car 1: level all round the face).
export const CAB_WHITE={1:2.898,6:2.90};
// Pressing lines, measured on Kuro383-2 (telephoto broadside) and Kuro383-7: three
// fine steps below the stripes, five bare-steel ribs 2 cm wide across the brown band.
export const SEAMS=[.955,1.131,1.304],RIBS=[1.884,2.052,2.223,2.397,2.567],RIB=.0100;
// One black glazing strip runs from the first saloon window to the last.
export const STRIP={low:1.727,high:2.713,beyond:.036};
export const SECTION=[SOLE,.869,.899,.976,1.031,1.09,1.12,1.178,1.213,1.265,1.32,1.38,1.447,1.48,...Object.values(BANDS),1.85,2.04,2.22,2.42,2.59,2.68,2.877,2.943,EAVES].sort((a,b)=>a-b);
export function partition(lo,hi,values){
 const splits=[lo,...values.filter(v=>v>lo+1e-6&&v<hi-1e-6),hi].sort((a,b)=>a-b);
 return splits.filter((v,i)=>i===0||v-splits[i-1]>.000001);
}
export function bandAt(y,m,cab=false){
 const b=BANDS;
 return y<b.lowerWhite?(cab?m.white:m.steel):y<b.thinLow?m.white:y<b.thinHigh?m.orange:y<b.wideLow?m.white:y<b.wideHigh?m.orange:y<b.brown?m.white:y<b.pinTop?m.warm:!cab&&y<b.pinTop2?m.white:y<(cab?(cab===true?b.cabWhite:cab):b.steelBand)?m.warm:cab?m.white:m.steel;
}
export function sheet(form,m,lo,hi,bottom,top,holes,face,side,{cab=false,flat=null,inside=false,fine=null,fineFrom=2.76,rows=[],strip=null,pressed=true}={}){
 const plain=cab||flat,within=y=>y>bottom+.02&&y<top-.02,seams=plain||!pressed?[]:(pressed==='foot'?SEAMS.slice(0,1):SEAMS).filter(within),ribs=plain?[]:RIBS.filter(within);
 const CUTS=holes.flatMap(h=>[h.y-h.h*.5,h.y+h.h*.5]);
 const ys=partition(bottom,top,flat?[...rows,...CUTS]:[...SECTION,...rows,...(typeof cab==='number'?[cab]:[]),...CUTS,...seams.flatMap(y=>[y-.0048,y,y+.0070]),...ribs.flatMap(y=>[y-RIB-.002,y-RIB,y+RIB,y+RIB+.002]),...(strip?[STRIP.low,STRIP.high]:[])]);
 const raised=y=>seams.some(v=>Math.abs(v-y)<1e-6)||ribs.some(v=>Math.abs(y-v)<RIB+1e-6)?.0022:0;
 const onRib=y=>ribs.some(v=>Math.abs(y-v)<RIB+.0021),onStep=y=>seams.find(v=>y>v-.0049&&y<v+.0071);
 const sign=inside?-side:side;
 // Every row breaks at the edges of every opening: rows that meet share all their corners, no pinholes.
 const edges=holes.flatMap(h=>[h.x-h.w*.5,h.x+h.w*.5]);
 for(let j=1;j<ys.length;j++){
  const y0=ys[j-1],y1=ys[j],y=(y0+y1)*.5;
  const step=onStep(y),mat=flat||(onRib(y)?m.rib:step?(y>step?m.brushed:m.gasket):bandAt(y,m,cab)),glazed=strip&&y>STRIP.low&&y<STRIP.high;
  const row=holes.filter(h=>Math.abs(h.y-y)<h.h/2).sort((a,b)=>a.x-b.x);
  let x=lo;
  function span(x0,x1){
   if(x1-x0<.000005)return;
   const xs=partition(x0,x1,fine&&y>fineFrom?[...edges,...fine]:edges);
   for(let i=1;i<xs.length;i++)cell(xs[i-1],xs[i]);
  }
  function cell(x0,x1){
   if(glazed){const [a,b]=strip;for(const c of [a,b])if(x0<c-1e-6&&x1>c+1e-6){cell(x0,c);cell(c,x1);return;}}
   const black=glazed&&x0>strip[0]-1e-6&&x1<strip[1]+1e-6,bead=black?()=>0:raised;
   const curvature=(u,v)=>{
    let dy=(bead(y1)-bead(y0))/(y1-y0);
    // One-sided at the foot and the eaves: the section is not defined beyond them.
    const va=Math.max(bottom,v-.0002),vb=Math.min(top,v+.0002),dv=vb-va,p=face(u,va),q=face(u,vb);
    const dz=(q[2]-p[2])/dv+dy*side;
    if(!fine){const ks=1/Math.hypot(1,dz);return [0,-dz*ks,ks];}
    // Drawn-in cab sheets: their columns may lean, so take both directions.
    const a=face(u-.002,v),b=face(u+.002,v),ux=(b[0]-a[0])/.004,uz=(b[2]-a[2])/.004,dx=uz/(ux||1),vx=(q[0]-p[0])/dv,gy=dz-dx*vx,ks=1/Math.hypot(1,gy,dx);
    return [-dx*ks,-gy*ks,ks];
   };
   form.grid(black?m.black:mat,[x0,x1],[y0,y1],(x,y)=>face(x,y,bead(y)),sign,null,curvature);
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
 return {ribbed:out,left:flat(-1.376,-G.edge),right:flat(G.edge,1.376),plain:flat(-G.edge,G.edge)};
})();
export function roof(form,m,x0,x1,no,entries=()=>[]){
 if(no===1)x1=ROOF_TRIM[1];if(no===6)x0=-ROOF_TRIM[6];
 const edge=no===1?7.274:no===6?-CAB_START[6]:null;
 // Kumoha: the end of the white cap stands almost upright and rounds over with the shoulder (A205, A6).
 const lean=(x,z)=>no===1?-CAB_SKEW*(.5+z/2.752)*Math.max(0,1-Math.abs(x-edge)/.32):no===6?-.030*smooth(EAVES,3.36,crown(x,z,6))*Math.max(0,1-Math.abs(x-edge)/.32):0;
 const ends=[no===6?edge:x0,no===1?edge:x1],run=x=>smooth(0,.045,Math.min(x-ends[0],ends[1]-x));
 const U=partition(x0,x1,[ends[0]+.022,ends[0]+.045,ends[1]-.045,ends[1]-.022,...(edge!==null?[edge,...lin(edge-.34,edge+.84,20),...(no===6?lin(-8.9,-4.2,32):[])]:[])]);
 for(let i=1;i<U.length;i++){
   let x=U[i],prev=U[i-1],isCab=edge!==null&&(no===1?prev>=edge:x<=edge);
   for(const [k,zs] of [[2,roofStrips.left],...(isCab?[[0,roofStrips.plain]]:roofStrips.ribbed),[2,roofStrips.right]]){
    // The same narrowing of the section as the surface below; one-sided at the eaves.
    const across=(x,t)=>no===1&&x>CAP0||no===6&&x<-7.9?t*capEdge(x,no)/1.376:t;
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
   const gaps=[[DEST_X[no],PORT_SIDE.open[0]*.5+.062],...RULE_X[no].map(x=>[x,RULE.open[0]*.5+.062]),...entries(side)].sort((a,b)=>a[0]-b[0]);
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
   for(const [z,d,r] of [[1.368,-.0010,.0082],[1.335,-.0006,.0080]]){
    form.pipe(m.brushed,partition(steelX,end,U).map(x=>[x,crown(x,z,no),side*(z+d)]),r,7);
   }
 }
}
export function bottom(form,m,x0,x1,lead=false){
 const l=SHAPE(SOLE);
 form.box(m.iron,(x0+x1)*.5,.964,0,x1-x0,.24,2*l-.0004);
 for(let side of [-1,1]){
   const chart=S(side);
   // The leading cars show no bead along the foot, only a shadow line (A2, A7 broadside).
   if(lead)form.pipe(m.dark,[chart(x0+.004,SOLE,-.007),chart(x1-.004,SOLE,-.007)],.005,6);
   else form.pipe(m.dark,[chart(x0+.004,SOLE,.001),chart(x1-.004,SOLE,.001)],.014,6);
   form.patch(m.iron,chart,x0,x1,SOLE,1.12,-.027,-side,1,6);
   form.grid(m.iron,[x0,x1],[1.266,1.326],(x,z)=>[x,1.095,side*z],-side);
 }
}
export function endwall(form,m,x,dir,width){
 const half=width/2,lintel=3.095;
 const shape=(z,y,w=0)=>[x+w*dir,y,z];
 const ys=partition(SOLE,EAVES,[...SECTION,1.12]);
 for(const sign of [-1,1])form.grid(m.steel,[0,1],ys,(t,y)=>shape(sign*mix(half,SHAPE(y),t),y),-dir*sign);
 form.patch(m.iron,shape,-half,half,SOLE,1.12,0,-dir);
 const zs=partition(-1.376,1.376,[...roofZ,-half,half]);
 for(let i=1;i<zs.length;i++){
   let z0=zs[i-1],z1=zs[i],y0=Math.abs((z1+z0)/2)<half?lintel:EAVES;
   form.grid(m.roof,[z0,z1],[0,1],(z,q)=>shape(z,mix(y0,crown(x,z,0),q)),-dir);
 }
 for(const z of [-half,half])form.grid(m.gasket,[-.098,.005],[1.12,lintel],(w,y)=>shape(z,y,w),-Math.sign(z)*dir);
 form.grid(m.gasket,[-half,half],[-.098,.005],(z,w)=>shape(z,lintel,w),-dir);
 for(const s of [-1,1]){
  for(const y of [1.17,1.53,1.79,2.18,2.62,2.95])form.pipe(m.brushed,[shape(s*(half+.14),y),shape(s*(SHAPE(y)-.063),y)],.008,4);
  const z=s*.89;
  form.pipe(m.gasket,[shape(z,1.085,.025),shape(z,3.117,.025)],.015,6);
  form.pipe(m.brushed,[shape(z+.055*s,1.04,.028),shape(z+.055*s,2.91,.028)],.021,6);
 }
}
