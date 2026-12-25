/** Passenger entry leaf: warm-grey marbled sheet seen from the real vestibule.
 * One original, deterministic, periodic colour field. No part of the photo is copied.
 * Do not put fibre-scale normals on smooth printed/laminated cladding.
 */
import * as T from 'three';
import {mk} from './form.js';
const s=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
const hash=(x,y)=>{let i=Math.imul(x+17,0x85ebca6b)^Math.imul(y+31,0xc2b2ae35);i=Math.imul(i^(i>>>16),0x27d4eb2d);return ((i^(i>>>15))>>>0)/4294967296;};
function field(x,y,n){
 const u=x*n,v=y*n,i=Math.floor(u),j=Math.floor(v);
 return mix(mix(hash(i%n,j%n),hash((i+1)%n,j%n),s(u-i)),mix(hash(i%n,(j+1)%n),hash((i+1)%n,(j+1)%n),s(u-i)),s(v-j));
}
export function doorLaminate(){
 const canvas=document.createElement('canvas'),n=256;canvas.width=canvas.height=n;
 const c=canvas.getContext('2d'),im=c.createImageData(n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/n,p=(y*n+x)*4;
   const a=field(u,v,4),b=field(u,v,18),g=field(u,v,34),h=field(u,v,73),t=hash(x,y);
   const mineral=10.5*(a-.5)+13*(b-.5)+11.5*(g-.5)+9*(h-.5)+7*(t-.5);
   const chip=h<.19&&t<.43?-15:g>.72&&h>.50&&t>.31?10:0;
   im.data[p]=161+mineral+chip;im.data[p+1]=158+mineral+chip;im.data[p+2]=148+mineral+chip;im.data[p+3]=255;
 }
 c.putImageData(im,0,0);const tx=new T.CanvasTexture(canvas);
 tx.name='A/ivory-grey-fleck-laminate';tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;
 tx.repeat.set(2.84,2.84);tx.anisotropy=4;
 return mk('entry-interior-laminate',0xffffff,.54,.045,{map:tx});
}
