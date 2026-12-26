/** Camera-independent printed letters. Noto outlines with custom non-uniform
 * advance, stroke expansion and transforms based on the photographed legends.
 * The authentic JR matrix, brush originals and tooling are not redistributed. */
import {OUTLINES} from './glyphs.js';
import * as T from 'three';
const glyphs=new Map();
function path(s){
 if(!glyphs.has(s))glyphs.set(s,new Path2D(s));
 return glyphs.get(s);
}
export function canvas(w,h) {
 const a=document.createElement('canvas');a.width=w;a.height=h;return a;
}
export function texture(im,name){
 const t=new T.CanvasTexture(im);
 t.name='A/'+name;t.colorSpace=T.SRGBColorSpace;
 t.anisotropy=4;
 return t;
}
/** Natural width of a line of latin letters, font units. */
export const advance=s=>[...s].reduce((t,ch)=>t+(OUTLINES[ch]?.[4]??315),0);
/** `thin`: weight taken off every stroke, font units, by a line in the colour of the plain ground `ground`. */
export function text(c,s,x,y,w,h,ink='#211f22',opt={}){
 const chars=[...s];
 if(chars.length===0)return;
 const {slant=0,tracking=0,outline=0,stroke=0,edge='#f6fff3',latin=false,thin=0,ground}=opt;
 const em=latin?737:944;
 let cells=chars.map(ch=>ch===' '?null:OUTLINES[ch]);
 const metric=(_,i)=>latin?cells[i]?.[4]??315:1000;
 let width=cells.reduce((t,p,i)=>t+metric(p,i),0)+(chars.length-1)*tracking;
 const sy=h/em,sx=w/width;
 c.save();c.translate(x,y);c.transform(1,0,-slant,1,0,0);
 c.scale(sx,-sy);
 c.lineJoin='round';c.lineCap='round';
 const print=extrude=>{
  let start=-width/2;
  for(const [i,cell] of cells.entries()){
   if(cell){
    const [x0,y0,x1,y1,,d]=cell;
    c.save(); c.translate(start+metric(cell,i)*.5-(x0+x1)*.5,latin?-365:-373);
    const p=path(d);
    if(extrude||stroke>0){
     c.lineWidth=extrude?2*outline/sy+stroke:stroke;
     c.strokeStyle=extrude?edge:ink;c.stroke(p)
    }
    if(!extrude){c.fillStyle=ink;c.fill(p);if(thin){c.lineWidth=thin;c.strokeStyle=ground;c.stroke(p)}}
    c.restore()
   }
   start+=metric(cell,i)+tracking;
  }
 };
 if(outline)print(true);print(false);c.restore()
}
/** One letter fitted to a box of w x h about (x,y); stroke is its extra weight in font units. */
export function glyph(c,ch,x,y,w,h,ink,stroke=0){
 const [x0,y0,x1,y1,,d]=OUTLINES[ch],e=stroke/2,kx=w/(x1-x0+stroke),ky=h/(y1-y0+stroke);
 c.save();c.translate(x,y);c.scale(kx,-ky);c.translate(-(x0+x1)/2,-(y0+y1)/2);c.lineJoin='round';const p=path(d);
 if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.stroke(p);}c.fillStyle=ink;c.fill(p);c.restore();
}
export function rounded(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
export function shape(c,d,color,stroke=0,edge=color){
 const p=path(d);
 if(stroke){c.lineWidth=stroke;c.lineJoin='round';c.strokeStyle=edge;c.stroke(p)}
 c.fillStyle=color;c.fill(p);
}
export function line(c,x,y,x2,y2,w,col){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
}

