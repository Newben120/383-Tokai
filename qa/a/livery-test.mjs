/** Manually registered A4 broadside. Pixel values re-express shape information;
 * no source photograph is distributed. This is a shape-fit diagnostic, not survey. */
import {chart,L} from '../../site/a/head-loft.js';
const sample=[
[19720,312,323],[19728,312,323],[19736,312,322],[19744,313,322],[19752,313,322],[19760,314,323],[19768,315,323],[19776,317,323],[19784,319,324],[19792,321,325],[19800,323,326],[19808,325,328],[19816,328,330],[19824,330,333],[19832,332,335],[19840,335,338],[19848,337,340],[19856,340,343],[19864,342,345],[19872,344,348],[19880,346,349],[19888,348,351],[19896,349,352],[19904,351,352],[19912,349,351]];
const f=chart(1);
function proj(col,q,flatRow){
 const x=11.0575+(col-19920)/91.35;
 let a=0,b=L;if(x<=f(b,q)[0])return flatRow;if(x>f(0,q)[0])return null;
 for(let i=0;i<36;i++){const m=.5*(a+b);if(f(m,q)[0]>x)a=m;else b=m}
 return flatRow+((q-f(.5*(a+b),q)[1])*86.23);
}
const ctrl=sample.map(([x,t,b])=>({x,observedTop:t,observedBottom:b,modelTop:proj(x,1.701,312),modelBottom:proj(x,1.571,323)}));
const err=(a,b)=>ctrl.reduce((s,p)=>s+Math.abs(p[a]-p[b]),0)/ctrl.length;
const nonmonotone=[];for(const no of [1,6]){const f=chart(no);for(let i=0;i<=120;i++)for(let j=0;j<260;j++){const u=L*i/120,q=.842+(3.444-.842)*j/260;if(f(u,q+.0002)[1]+.00001<f(u,q)[1])nonmonotone.push([no,u,q]);}}
if(nonmonotone.length)throw Error('inverted skin chart sampling');
console.log(JSON.stringify({reference:'https://www.mikanmike.com/13074',date:'2025-09-13',car:'A4 KuRo383-4 east elevation',samples:ctrl,averageAbsoluteTopPx:err('modelTop','observedTop'),averageAbsoluteBottomPx:err('modelBottom','observedBottom'),nonmonotoneSampleCount:nonmonotone.length,limitations:'Broadside in-sample projection only. Flat paint rows registered as anchors. Does not validate real 3D, lens scattering or print hue.'},null,2));
