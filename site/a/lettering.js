/** Hand indexed physical paint and recessed reservation legends. */
import {canvas,text,texture,line,rounded,shape} from './print.js';
import {FORMATION} from '../spec.js';
import {mk,lin,clamp,frame,unit,sub} from './form.js';
import {DataTexture,RGBAFormat,SRGBColorSpace,LinearFilter,LinearMipmapLinearFilter} from 'three';
import {RULE_X as res,RULE} from './register.js';
import {recess} from './receiver.js';
const ink='#252525',milk='#f7f5de';
function create(){
 const board=canvas(2048,1024),c=board.getContext('2d');
 const parts={};
 function part(name,u,v,w,h,paint){
   parts[name]=[u,v,w,h];c.save();c.translate(u,v);c.beginPath();c.rect(0,0,w,h);c.clip();paint();c.restore()
 }
 for(let i=0;i<6;i++){
  let n=i+1;
  part('number'+n,0,i*133,720,122,()=>{
    const s=FORMATION[i].name,a=s.indexOf('3'),title=s.slice(0,a),id=s.slice(a);
    const start=title.length===3?218:185;
    const z=id.length===8?630:537,space=z/2;
    const left=360-space,x0=(title.length+id.length*.918)*.5;
    const suffixWidth=id.length*(id.length>6?65:71);
    const titleWidth=title.length*74;
    const total=suffixWidth+titleWidth+12;
    text(c,title,360-total*.5+titleWidth*.5,60,titleWidth,70,ink,{stroke:32});
    text(c,id,360+total*.5-suffixWidth*.5,60,suffixWidth,88,ink,{latin:true,tracking:85,stroke:24});
  });
  part('rule'+n,750,i*167,496,155,()=>{
   // Layout measured on the car 1 film (Commons, 2023-06-27): thin outlined box with the number,
   // class in heavy gothic, English flush with its left edge. Green for the Green car.
   const tone=n===1?'#5fa81e':'#3b433f',ink='#38413b';
   c.fillStyle='#e6e6cd';c.fillRect(0,0,496,155);
   c.strokeStyle=tone;c.lineWidth=1.7;c.beginPath();c.roundRect(31,36,117,101,15);c.stroke();
   text(c,String(n),88,87,n===1?34:50,66,tone,{latin:true,stroke:7});
   text(c,n>=5?'自由席':'指定席',328,67,272,63,ink,{tracking:44,stroke:15});
   text(c,n>=5?'Non-Reserved':'Reserved',n>=5?188+111:188+76,127,n>=5?222:152,27,ink,{latin:true,stroke:3});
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
 part('jr',0,821,352,185,()=>{
   shape(c,'M1 87H54V99 Q55 131 91 131 Q126 131 126 98V15H280 C327 15 345 37 345 66 C345 95 323 115 296 117 L350 172 H280 L215 105V83 H272 C300 83 300 57 272 57 H206 V172 H154 V153 Q139 177 87 177 Q1 177 1 100Z','#ec7328');
 });
 part('nosmoke',1703,14,178,178,()=>{
   rounded(c,1,1,175,175,17,'#f5f2e6');
   c.strokeStyle='#d7342d';c.lineWidth=13;c.beginPath();c.arc(89,89,74,0,Math.PI*2);c.stroke();
   line(c,36,104,114,104,16,'#2e2f31');line(c,121,104,135,104,16,'#2e2f31');
   c.strokeStyle='#2f3132';c.lineWidth=6;c.beginPath();c.moveTo(130,91);c.bezierCurveTo(137,78,108,71,119,48);c.stroke();
   line(c,38,34,136,141,17,'#d7342d');
 });
 part('wheelchair',1701,212,185,190,()=>{
   rounded(c,0,0,185,190,10,'#315786');
   c.strokeStyle='white';c.lineWidth=14;c.beginPath();c.arc(70,118,45,-.16,4.56);c.stroke();
   c.beginPath();c.arc(66,26,16,0,Math.PI*2);c.fillStyle='white';c.fill();
   for(const v of [[66,43,76,102],[71,69,124,69],[74,93,124,93],[117,93,143,149],[139,146,165,139]])line(c,...v,14,'#f6f3e8');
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
 const map=texture(board,'exterior-print-atlas');
 const mat=mk('decal',0xffffff,.42,.08,{map,alphaTest:.24,alphaToCoverage:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const sign=mk('reservation',0xf8f6e3,.42,.1,{map,emissiveMap:map,emissive:0xf1eacc,emissiveIntensity:.1,alphaTest:.4});
 mat.userData.outerShadow=sign.userData.outerShadow=false;
 return {parts,map,mat,sign}
}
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
 const {parts,mat,sign}=atlas??(atlas=create());boxes??=stencil();
 function patch(form,f,name,face,x,y,w,h,dep,material=mat,divide=false){
   const [a,b,c,d]=parts[name];
   const u=x-w/2,v=y-h/2;
   form.patch(material,f,u,u+w,v,v+h,dep,face,divide?4:1,Math.max(2,Math.ceil(h/.041)),
     (i,j)=>[(a+c*(face===1?(i-u)/w:1-(i-u)/w))/2048,1-(b+d*(1-(j-v)/h))/1024]);
 }
 function side(ctx,s,dir,n,row) {
  const {form}=ctx;
   patch(form,s,'number'+n,dir,n===1?-.046:0,1.262,.826,.139,.0046);
   if(n===1)patch(form,s,'clover',dir,-6.375,2.327,.397,.444,.0045);
   if(n===1&&dir>0||n===6&&dir<0)patch(form,s,'jr',dir,n===1?-10.325:8.69,1.292,.213,.105,.0046);
   for(const x of res[n]){
    // Seat-class roll: the same recessed window as the destination, in small.
    const {y,w,h,open,r}=RULE,[a,b,c,d]=parts['rule'+n],up=unit(sub(s(x,y+.001),s(x,y-.001)));
    recess({form,m},sign,(p,q,e=0)=>s(x+dir*p,y+q,e),w,h,{open,r,film:frame(s(x,y,-.0275),[dir,0,0],up),uv:(u,v)=>[(a+c*u)/2048,1-(b+d*(1-v))/1024]});
   }
   for(let d of row.doors){
     const x=d.x-(d.x>0?1:-1)*(d.w*.5+.162);
     patch(form,s,'nosmoke',dir,x,2.715,.092,.092,.0048);
     if(n===2&&d.x>0)patch(form,s,'wheelchair',dir,x,2.568,.156,.161,.0044);
   }
 }
 function crew(form,s,dir,x,pane,leaf=form){
  const [off,y]=x>0?[.461,1.353]:[-.438,dir>0?1.380:1.428],w=PLATE.w+8/6115,h=PLATE.h+8/6115,[u,v,du,dv]=boxes.at,l=x+off-w/2;
  form.patch(boxes.mat,s,l,l+w,y-h/2,y+h/2,.0014,dir,4,4,(i,j)=>[u+du*(dir===1?(i-l)/w:1-(i-l)/w),v+dv*(j-y+h/2)/h]);
  patch(leaf,pane.at,'crewSign',dir,pane.x,2.516,.118,.055,0);patch(leaf,pane.at,'crewNo',dir,pane.x,2.142,.069,.040,0);
 }
 function door(form,back,dir,x,top,move,w){
  // Small operator notice on the inside upper corner of the metal leaf.
  patch(form,back,'notice',-dir,x-.147*move,top-.064,.19,.072,.0021)
 }
 function code(form,f,no){if(no===6){const g=(x,y,d)=>f(...f.place(x,y),d);patch(form,g,'fcode',1,-1.045,2.068,.160,.096,.0012,mat,true);return}patch(form,f,'fcode',1,-.870,2.072,.146,.0640,.006,mat,true)}
 return{side,door,crew,code,update(state){sign.emissiveIntensity=(state.time==='night'?.44:.12)*(state.rollLight===false?0:1)}}
}

