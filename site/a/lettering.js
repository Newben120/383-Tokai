/** Hand indexed physical paint and recessed reservation legends. */
import {canvas,text,glyph,advance,line,rounded} from './print.js';
import {FORMATION} from '../spec.js';
import {mk,lin,clamp,frame,unit,sub} from './form.js';
import {DataTexture,RGBAFormat,SRGBColorSpace,LinearFilter,LinearMipmapLinearFilter} from 'three';
import {RULE_X as res,RULE} from './register.js';
import {recess} from './receiver.js';
import {FACE,JR,setNumber} from './number-face.js';
const ink='#252525',milk='#f7f5de';
/** Car number: field in the atlas (775 px to the metre), height of its middle and, per car, the middle of the whole line. The
 * same place on both sides, from twelve registered pictures (window pillars as the scale); within 3 cm along the car. */
const NUMBER={px:775,at:[0,0,748,122],y:1.209,x:[0,-.14,-.165,.17,.255,.265,.27]};
/** Company mark: 184 x 100 mm, middle x of car 1 (right) and car 6 (left), and height. */
const MARK={w:.1844,h:.1000,y:1.204,x:{1:-10.310,6:8.607},px:1909};
/** The atlas as a texture whose empty parts carry the colour of the print beside them, so that the small levels of the
 * texture fade out in that colour and not toward black. */
function printed(c,parts){
 const W=c.canvas.width,H=c.canvas.height,s=c.getImageData(0,0,W,H).data,d=new Uint8Array(W*H*4);
 for(const [u,v,w,h] of Object.values(parts)){
  const x0=Math.max(0,Math.floor(u)-1),x1=Math.min(W,Math.ceil(u+w)+1),y0=Math.max(0,Math.floor(v)-1),y1=Math.min(H,Math.ceil(v+h)+1),sum=[0,0,0];let n=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*W+x)*4,a=s[i+3];if(a>200){for(let k=0;k<3;k++)sum[k]+=s[i+k];n++;}}
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*W+x)*4,o=((H-1-y)*W+x)*4,a=s[i+3];for(let k=0;k<3;k++)d[o+k]=a>60?s[i+k]:n?sum[k]/n:0;d[o+3]=a;}
 }
 const t=new DataTexture(d,W,H,RGBAFormat);t.colorSpace=SRGBColorSpace;t.magFilter=LinearFilter;t.minFilter=LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.name='A/exterior-print-atlas';t.needsUpdate=true;return t;
}
function create(){
 const board=canvas(2048,1024),c=board.getContext('2d',{willReadFrequently:true});
 const parts={};
 function part(name,u,v,w,h,paint){
   parts[name]=[u,v,w,h];c.save();c.translate(u,v);c.beginPath();c.rect(0,0,w,h);c.clip();paint();c.restore()
 }
 for(let i=0;i<6;i++){
  let n=i+1;
  part('number'+n,NUMBER.at[0],i*133,NUMBER.at[2],NUMBER.at[3],()=>{
    // The face and the place of every letter are in number-face.js.
    const K=NUMBER.px/1000;
    c.fillStyle=ink;for(const [ch,x] of setNumber(FORMATION[i].name,n%2===0)){c.save();c.translate(NUMBER.at[2]/2+x*K,61);c.scale(K,K);c.fill(new Path2D(FACE[ch]),'evenodd');c.restore();}
  });
  part('rule'+n,750,i*167,496,155,()=>{
   // Layout measured on the car 1 film (Commons, 2023-06-27): thin outlined box with the number,
   // class in heavy gothic, English flush with its left edge; the film sits low in the window, as on car 2 (2022-04-07).
   // Yellow-green number in the reserved cars 1-4, slate in 5 and 6 (cars 1, 2 close up; all of A5 on 2026-02-05).
   const tone=n<5?'#74b52a':'#414a4c',ink='#38413b';
   c.fillStyle='#e6e6cd';c.fillRect(0,0,496,155);
   c.strokeStyle=tone;c.lineWidth=1.7;c.beginPath();c.roundRect(31,43,117,101,15);c.stroke();
   // The "1" of that film is a plain stem with a curved flag and no foot; the other figures were never seen close up.
   if(n===1){c.save();c.translate(95.5,61.6);c.fillStyle=tone;c.fill(new Path2D('M-.8 0H-10.4C-13.4 6.2-18.6 10.2-25.9 11.7Q-26.8 11.9-26.8 12.8V19.5Q-26.8 20.3-26 20.3H-12.7V63.2Q-12.7 64-11.9 64H-.8Q0 64 0 63.2V.8Q0 0-.8 0Z'));c.restore();}
   else text(c,String(n),88,94,50,66,tone,{latin:true,stroke:7});
   text(c,n>=5?'自由席':'指定席',328,75,272,63,ink,{tracking:44,stroke:15});
   const en=n>=5?'Non-Reserved':'Reserved',w=advance(en)*.0331;
   text(c,en,187+w/2,135.3,w,21.9,ink,{latin:true,thin:14,ground:'#e6e6cd'});
  });
 }
 part('clover',1280,8,400,448,()=>{
   // Four independent rounded triangular leaves, with a white X, not a
   // white diamond on a square. Shape checked at the 2026/04 Green entrance.
   c.save();c.translate(200,193);c.lineWidth=10;c.lineJoin='round';
   for(let i=0;i<4;i++){
      c.save();c.rotate(i*Math.PI/2);c.beginPath();
      c.moveTo(-86,-175);c.lineTo(86,-175);c.bezierCurveTo(124,-175,132,-151,112,-126);
      c.lineTo(0,-6);c.lineTo(-112,-126);c.bezierCurveTo(-132,-151,-124,-175,-86,-175);
      c.closePath();c.fillStyle='#69bf38';c.strokeStyle='#f1f3df';c.stroke();c.fill();c.restore();
   }
   c.restore();
   text(c,'GREEN CAR',200,418,379,42,'#91de54',{latin:true,tracking:98});
 });
 part('jr',0,821,360,199,()=>{c.translate((360-JR.w*.09167)/2,(199-JR.h*.09167)/2);c.scale(.09167,.09167);c.fillStyle=JR.ink;c.fill(new Path2D(JR.d));});
 part('foot1',1590,884,60,60,()=>corner1(c,'1'));part('foot2',1660,884,60,60,()=>corner1(c,'2'));
 part('arrow',1730,884,60,60,()=>{c.fillStyle='#1d1d1c';c.beginPath();c.moveTo(3,5);c.lineTo(57,5);c.lineTo(30,56);c.fill();});
 part('nosmoke',1703,14,178,178,()=>{
   rounded(c,1,1,175,175,17,'#f5f2e6');
   c.strokeStyle='#c9564c';c.lineWidth=10;c.beginPath();c.ellipse(89,89,58,62,0,0,Math.PI*2);c.stroke();
   line(c,50,101,108,101,11,'#77736e');line(c,113,101,124,101,11,'#77736e');
   c.strokeStyle='#8a857f';c.lineWidth=4;c.beginPath();c.moveTo(120,90);c.bezierCurveTo(126,79,104,73,112,56);c.stroke();
   line(c,49,44,129,134,10,'#c9564c');
 });
 part('wheelchair',1701,212,185,190,()=>{
   // White pictogram and outline printed straight on the band (car 2, 2026-02-05).
   c.strokeStyle='#eceae2';c.lineWidth=6;c.beginPath();c.roundRect(5,5,175,180,14);c.stroke();
   c.lineWidth=11;c.beginPath();c.arc(84,122,36,-.10,4.45);c.stroke();
   c.beginPath();c.arc(78,35,12,0,Math.PI*2);c.fillStyle='#eceae2';c.fill();
   for(const v of [[79,50,83,97],[82,72,115,72],[83,97,120,97],[120,97,136,138],[136,138,152,130]])line(c,...v,12,'#eceae2');
 });
 part('fcode',1280,711,280,154,()=>text(c,'A4',140,79,250,128,'#e9e1c8',{latin:true,tracking:190}));
 part('crewSign',1294,884,150,70,()=>{
   text(c,'乗務員室',75,24,140,34,'#e9ebe8',{tracking:40});text(c,'Crew',75,55,62,24,'#e9ebe8',{latin:true});
 });
 part('crewNo',1462,884,120,70,()=>text(c,'A4',60,36,100,58,'#e9ebe8',{latin:true,tracking:30}));
 part('notice',1678,490,353,155,()=>{
   rounded(c,0,0,353,155,3,'#eeefdf');
   c.fillStyle='#bc4036';c.fillRect(0,0,353,52);
   text(c,'ご注意',176,28,125,35,'#fff',{tracking:170});
   text(c,'ドアにご注意ください',176,101,324,38,ink);
 });
 const map=printed(c,parts);
 // Blended, not cut out: from the broadside view a number is a few dozen pixels long and a cut edge breaks it into dots.
 const mat=mk('decal',0xffffff,.42,.08,{map,transparent:true,opacity:.985,depthWrite:false,alphaTest:.01,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 // Prints on glass are cut out as before: they have to be in the depth buffer before the pane is drawn.
 const pane=mk('decal-pane',0xffffff,.42,.08,{map,alphaTest:.24,alphaToCoverage:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const sign=mk('reservation',0xf8f6e3,.42,.1,{map,emissiveMap:map,emissive:0xf1eacc,emissiveIntensity:.1,alphaTest:.4});
 mat.userData.outerShadow=pane.userData.outerShadow=sign.userData.outerShadow=false;
 return {parts,map,mat,pane,sign}
}
const corner1=(c,k)=>{c.strokeStyle='#2b2b2a';c.lineWidth=4;c.beginPath();c.arc(30,30,26,0,Math.PI*2);c.stroke();glyph(c,k,30,30,k==='1'?11:18,29,'#2b2b2a',0);};
/** Boxed train-protection marks beside the crew door (ST = ATS-ST, PT = ATS-PT). Letter shapes, the
 * even stroke and the frame with one divider and rounded corners follow a close view supplied by
 * the owner; size and place are read off registered photographs A2, A5, A8 (car 1) and A205, A7 (car 6),
 * within about 1 cm; the far side of car 6 carries it 5 cm higher (A7, 2018). Both boxes stand on either side of both cars: A2 in 2024 shows them where A7 in
 * May 2010 still had ST alone, before ATS-PT. Only the coverage is drawn: a plain ink colour under
 * it keeps the thin lines from blackening far away. */
const INK=0x848583,PLATE={w:.157,h:.079};
function stencil(){
 const W=1024,H=512,c=canvas(W,H).getContext('2d',{willReadFrequently:true}),k=6115,t=34;
 c.lineJoin='round';c.strokeStyle='#fff';
 const letters=(ox,oy)=>{
  c.save();c.translate(ox,oy);c.scale(1.021,1.178);c.translate(-20,-20);c.lineCap='butt';c.lineWidth=33;
  const tee=(x0,x1,xm)=>{c.beginPath();c.moveTo(x0,207);c.lineTo(x1,207);c.moveTo(xm,192);c.lineTo(xm,357);c.stroke();};
  return {S(){c.beginPath();c.moveTo(283,162);c.bezierCurveTo(268,124,240,109,205,109);c.bezierCurveTo(158,109,130,137,130,170);c.bezierCurveTo(130,208,165,220,205,232);c.bezierCurveTo(252,246,283,262,283,297);c.bezierCurveTo(283,328,250,343,205,343);c.bezierCurveTo(160,343,132,328,119,293);c.stroke();tee(302,440,368);},
   P(){c.beginPath();c.moveTo(586,357);c.lineTo(586,111);c.lineTo(655,111);c.bezierCurveTo(704,111,727,138,727,173);c.bezierCurveTo(727,210,704,235,655,235);c.lineTo(586,235);c.stroke();tee(762,896,826);},done(){c.restore()}};
 };
 const frame=(y,w,h)=>{c.lineWidth=t;c.strokeRect(12+t/2,y+t/2,w*k-t,h*k-t);};
 frame(12,PLATE.w,PLATE.h);c.beginPath();c.moveTo(500,12);c.lineTo(500,12+PLATE.h*k);c.stroke();const l=letters(12,12);l.S();l.P();l.done();
 const a=c.getImageData(0,0,W,H).data,d=new Uint8Array(W*H*4),ink=[INK>>16,INK>>8&255,INK&255];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=((H-1-y)*W+x)*4;d[o]=ink[0];d[o+1]=ink[1];d[o+2]=ink[2];d[o+3]=a[(y*W+x)*4+3];}
 const map=new DataTexture(d,W,H,RGBAFormat);map.colorSpace=SRGBColorSpace;map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=8;map.name='A/train-protection-marks';map.needsUpdate=true;
 const mat=mk('stencil',0xffffff,.62,.0,{map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});mat.userData.outerShadow=false;
 return {mat,at:[8/W,1-(16+PLATE.h*k)/H,(PLATE.w*k+8)/W,(PLATE.h*k+8)/H]};
}
let atlas,boxes;
export function markings(m){
 const {parts,mat,pane:cut,sign}=atlas??(atlas=create());boxes??=stencil();
 function patch(form,f,name,face,x,y,w,h,dep,material=mat,divide=false){
   const [a,b,c,d]=parts[name];
   const u=x-w/2,v=y-h/2;
   form.patch(material,f,u,u+w,v,v+h,dep,face,divide?4:1,Math.max(2,Math.ceil(h/.041)),
     (i,j)=>[(a+c*(face===1?(i-u)/w:1-(i-u)/w))/2048,1-(b+d*(1-(j-v)/h))/1024]);
 }
 function side(ctx,s,dir,n,row) {
  const {form}=ctx;
   patch(form,s,'number'+n,dir,NUMBER.x[n],NUMBER.y,NUMBER.at[2]/NUMBER.px,NUMBER.at[3]/NUMBER.px,.0012);
   feet(ctx,s,dir,n);
   if(n===1)patch(form,s,'clover',dir,-6.375,2.327,.397,.444,.0045);
   if(n===1&&dir>0||n===6&&dir<0)patch(form,s,'jr',dir,MARK.x[n],MARK.y,360/MARK.px,199/MARK.px,.0014);
   for(const x of res[n]){
    // Seat-class roll: the same recessed window as the destination, in small.
    const {y,w,h,open,r}=RULE,[a,b,c,d]=parts['rule'+n],up=unit(sub(s(x,y+.001),s(x,y-.001)));
    recess({form,m},sign,(p,q,e=0)=>s(x+dir*p,y+q,e),w,h,{open,r,film:frame(s(x,y,-.0275),[dir,0,0],up),uv:(u,v)=>[(a+c*u)/2048,1-(b+d*(1-v))/1024]});
   }
   for(let d of row.doors){
     const x=d.x-(d.x>0?1:-1)*(d.w*.5+.200);
     patch(form,s,'nosmoke',dir,x,2.648,.100,.096,.0014);
     if(n===2&&d.x>0)patch(form,s,'wheelchair',dir,x-.030,2.482,.176,.181,.0030);
   }
 }
 /** Marks at the foot of the side: the position of the corner in a ring and, at the coupled end, a black triangle over the
  * joint of the sill. Seen on the Nagano end of cars 2-5 (both sides), of car 6 (right, triangle only) and beside the cabs
  * of Kuro383-2 and Kumoha383-10; right-hand rings are only legible as rings and follow the rule 1 right, 2 left. */
 function feet({form},s,dir,n){
  const xe=[0,0,10.4,10.4,10.4,10.4,10.475][n];
  if(xe)patch(form,s,'arrow',dir,xe-.112,.981,.052,.054,.0009);
  if(n>1&&n<6)patch(form,s,dir>0?'foot1':'foot2',dir,xe-.258,.981,.056,.056,.0009);
  if(n===1&&dir<0)patch(form,s,'foot2',dir,7.165,.981,.056,.056,.0009);
  if(n===6&&dir<0)patch(form,s,'foot1',dir,-8.295,.981,.056,.056,.0009);
 }
 function crew(form,s,dir,x,pane,leaf=form){
  const [off,y]=x>0?[.461,1.353]:[-.438,dir>0?1.380:1.428],w=PLATE.w+8/6115,h=PLATE.h+8/6115,[u,v,du,dv]=boxes.at,l=x+off-w/2;
  form.patch(boxes.mat,s,l,l+w,y-h/2,y+h/2,.0014,dir,4,4,(i,j)=>[u+du*(dir===1?(i-l)/w:1-(i-l)/w),v+dv*(j-y+h/2)/h]);
  patch(leaf,pane.at,'crewSign',dir,pane.x,2.516,.118,.055,0,cut);patch(leaf,pane.at,'crewNo',dir,pane.x,2.142,.069,.040,0,cut);
 }
 function door(form,back,dir,x,top,move,w){
  // Small operator notice on the inside upper corner of the metal leaf.
  patch(form,back,'notice',-dir,x-.147*move,top-.064,.19,.072,.0021)
 }
 function code(form,f,no){if(no===6){const g=(x,y,d)=>f(...f.place(x,y),d);patch(form,g,'fcode',1,-1.045,2.068,.160,.096,.0012,cut,true);return}patch(form,f,'fcode',1,-.870,2.072,.146,.0640,.006,cut,true)}
 return{side,door,crew,code,update(state){sign.emissiveIntensity=(state.time==='night'?.44:.12)*(state.rollLight===false?0:1)}}
}

