// Real A4 broadside at Akashina, 2025-09-13 (mikanmike.com/13074).
// Manual image-coordinate controls, not a distributed image or manufacturer's drawing.
// Anchors: published width/shell dimensions, apparent rail line and roof height,
// central-car coupling pitch, nose extent. Aspect and stitch errors remain.
// We evaluate only the *full exterior envelope projected on the side* (which
// need not coincide with the central section). No grades from a single outline.
import {chart} from '../../site/a/head-loft.js';
const cols=[[152,19687],[158,19721],[170,19751],[180,19768],[198,19795],[210,19809],[220,19820],[235,19836],[245,19850],[260,19866],[275,19874],[290,19894],[300,19891],[310,19890],[322,19908],[335,19916],[344,19919],[352,19923],[360,19915],[368,19914],[380,19903],[386,19896],[391,19888],[395,19882]];
const include=new Set([170,180,198,210,220,235,322,335,344,360,368,380,386,391,395]),f=chart(1);
function atY(u,y){
 let a=.842,b=3.444;
 if(y<f(u,a)[1]-1e-7||y>f(u,b)[1]+1e-7)return null;
 for(let n=0;n<32;n++){const c=(a+b)/2;if(f(u,c)[1]>y)b=c;else a=c}return f(u,(a+b)/2)[0];
}
const out=cols.map(([row,col])=>{const y=(449-row)*3.444/(449-152),measured=11.0575+(col-19920)/91.35;
 const sweep=Array.from({length:81},(_,i)=>atY(1.68*i/80,y)).filter(n=>n!==null);
 const modeled=sweep.length?Math.max(...sweep):null,err=modeled===null?null:modeled-measured;
 return {row,col,y,xPhoto:measured,xModel:modeled,errMm:err===null?null:Math.round(err*1000),use:include.has(row)};});
const keep=out.filter(v=>v.use&&v.errMm!==null);
console.log(JSON.stringify({source:'https://www.mikanmike.com/13074',anchor:{eastNosePx:19920,railRowPx:449,crownRowPx:152,xScalePxPerM:91.35},bodyOnly:true,points:out,coverage:keep.length+'/'+include.size,meanAbsoluteVisibleMm:Math.round(keep.reduce((t,v)=>t+Math.abs(v.errMm),0)/keep.length),limits:'Approximate cited side photo projection only. Excludes glass edge wiper/crowns, apron, lamps and cannot establish real full three-dimensional accuracy. Do not treat sample residual as measurement tolerance.'},null,2));
