/** Hand indexed physical paint and recessed reservation legends. */
import {canvas,text,texture,line,rounded,shape} from './print.js';
import {FORMATION} from '../spec.js';
import {mk,lin,clamp} from './form.js';
import {RULE_X as res} from './register.js';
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
   rounded(c,0,0,496,155,17,milk);
   rounded(c,5,5,485,145,12,'#edecda');
   // Three A4 broadside photos and the April 2026 Green entrance show a
   // positive dark/sage numeral on the same light field as the seat class.
   rounded(c,22,18,97,117,10,'#d6d5bf');rounded(c,24,20,93,113,8,'#ebeada');
   text(c,String(n),68,79,60,94,n===1?'#639a45':'#43494a',{latin:true,stroke:4});
   text(c,n>=5?'自由席':'指定席',313,58,268,71,'#383d35',{tracking:130,stroke:8});
   text(c,n>=5?'Non-Reserved':'Reserved',313,119,n>=5?292:212,27,'#333736',{latin:true});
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
 part('label',1280,491,342,195,()=>{
   // Two boxed train-protection marks beside the crew door (A2, A5, A101).
   c.strokeStyle='#85888a';c.lineWidth=9;c.strokeRect(6,22,330,150);line(c,171,22,171,172,9,'#85888a');
   for(const [x,k] of [[88,'S'],[253,'P']]){
    text(c,k,x-22,84,74,104,'#85888a',{latin:true});text(c,'T',x+36,116,46,66,'#85888a',{latin:true});
   }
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
let atlas;
export function markings(m){
 const {parts,mat,sign}=atlas??(atlas=create());
 function patch(form,f,name,face,x,y,w,h,dep,material=mat,divide=false){
   const [a,b,c,d]=parts[name];
   const u=x-w/2,v=y-h/2;
   form.patch(material,f,u,u+w,v,v+h,dep,face,divide?4:1,Math.max(2,Math.ceil(h/.041)),
     (i,j)=>[(a+c*(face===1?(i-u)/w:1-(i-u)/w))/2048,1-(b+d*(1-(j-v)/h))/1024]);
 }
 function side(form,s,dir,n,row) {
   patch(form,s,'number'+n,dir,n===1?-.046:0,1.262,.826,.139,.0046);
   if(n===1)patch(form,s,'clover',dir,-6.375,2.327,.397,.444,.0045);
   if(n===1&&dir>0||n===6&&dir<0)patch(form,s,'jr',dir,n===1?-10.325:8.69,1.292,.213,.105,.0046);
   for(const x of res[n]){
    form.slab(m.black,s,x,2.952,.392,.147,.023,-.004,.004,.004,3,dir);
    patch(form,s,'rule'+n,dir,x,2.952,.365,.119,.006,sign);
    form.patch(m.rollGlass||m.lens,s,x-.176,x+.176,2.896,3.005,.015,dir,1,2,(u,v)=>[.5+(u-x)*dir/.352,(v-2.896)/.109]);
   }
   for(let d of row.doors){
     const x=d.x-(d.x>0?1:-1)*(d.w*.5+.162);
     patch(form,s,'nosmoke',dir,x,2.715,.092,.092,.0048);
     if(n===2&&d.x>0)patch(form,s,'wheelchair',dir,x,2.568,.156,.161,.0044);
   }
 }
 function crew(form,s,dir,x,pane){
  patch(form,s,'label',dir,x,1.362,.157,.080,.002);
  patch(form,pane.at,'crewSign',dir,pane.x,2.516,.118,.055,0);patch(form,pane.at,'crewNo',dir,pane.x,2.142,.069,.040,0);
 }
 function door(form,back,dir,x,top,move,w){
  // Small operator notice on the inside upper corner of the metal leaf.
  patch(form,back,'notice',-dir,x-.147*move,top-.064,.19,.072,.0021)
 }
 function code(form,f,no){if(no===6){const g=(x,y,d)=>f(...f.place(x,y),d);patch(form,g,'fcode',1,-1.045,2.068,.160,.096,.0012,mat,true);return}patch(form,f,'fcode',1,-.870,2.072,.146,.0640,.006,mat,true)}
 return{side,door,crew,code,update(state){sign.emissiveIntensity=(state.time==='night'?.44:.12)*(state.rollLight===false?0:1)}}
}

