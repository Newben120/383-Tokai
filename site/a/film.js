/** A · mechanical destination film. Registration by integer, not train name.
 * Independent vector reconstructions, NOT photos or a raster of the supplied list.
 * Catalogue, confidence levels, visual evidence & limitations: docs/A-film.md.
 * "実物資料確認済み" means a view of the actual sign, not a scan of the A4 roll.
 */
import {FRONT,SIDE} from '../rolls.js';
import {shape,text,glyph,advance,canvas,line} from './print.js';
const paper='#fbfaf0',navy='#122b5a',black='#16191c';
// Inks of the side films against their paper, the same in daylight (白馬) and lit at night (長野): black .15, red 1.05 / .23 / .13.
const inkBlack='#5a5a55',inkRed='#ec6241';
const station={
 '大阪':'Osaka','長野':'Nagano','松本':'Matsumoto','名古屋':'Nagoya','白馬':'Hakuba',
 '妙高高原':'Myoko-kogen','南小谷':'Minami-Otari','信濃森上':'Shinano-Moriue','木曽福島':'Kiso-Fukushima','中津川':'Nakatsugawa'
};
export const catalog=kind=>kind==='front'?FRONT:SIDE;
export const aspect=kind=>kind==='front'?2.5:20/7;
export function status(kind,frame){
 const row=catalog(kind)[frame];
 if(!row||row.unknown)return '収録内容未確認';
 const front=kind==='front';
 if(front&&frame===9)return '実物資料確認済み';
 if(!front&&[1,3,4,6,7,8,9,11,18,26].includes(frame))return '実物資料確認済み';
 if((front?[1,2,3,4,5,6,7,8,10,11,12,13,15]:[2,10,12,13,14,15,16,17,19,20,22]).includes(frame))return '複数資料による推定';
 return '資料不足'
}
// Layout read from four real signs: A7 and A1 (Kumoha end), A7 and A9 (Kuro end).
// Mint ground, seven slim brown trunks with a pale edge, thin upswept twigs.
function trees(c){
 c.fillStyle='#82c8b0';c.fillRect(0,0,1500,600);
 const pale='#e9efdc';c.lineCap='round';
 for(const [i,[x,r]] of [[-34,13],[118,12],[352,14],[652,14],[898,13],[1226,13],[1368,10],[1530,13]].entries()){
  for(let j=0;j<7;j++)for(const s of [-1,1]){
   const y=70+92*j+((i*37+j*11+(s>0?46:0))%52),arm=78+((i*31+j*17+(s>0?9:0))%64),up=54+((i*13+j*29)%30);
   c.strokeStyle=pale;c.lineWidth=8.5;c.beginPath();c.moveTo(x+s*r,y);c.quadraticCurveTo(x+s*(r+arm*.62),y-up*.18,x+s*(r+arm),y-up);c.stroke();
   if((i+j)%3===0){c.lineWidth=6;c.beginPath();c.moveTo(x+s*(r+arm*.52),y-up*.24);c.quadraticCurveTo(x+s*(r+arm*.60),y-up*.62,x+s*(r+arm*.56),y-up*1.02);c.stroke();}
  }
  c.fillStyle=pale;c.fillRect(x-r-8,0,2*r+16,600);
  c.fillStyle='#80716a';c.fillRect(x-r,0,r*2,600);
  for(let j=0;j<4;j++)line(c,x-r,72+158*j+(i*61)%97,x+r,68+158*j+(i*61)%97,7,pale);
 }
 c.lineCap='butt';
}
function shinano(c,aged){
 trees(c);
 // Splayed, italic title: 'shi', 'na', and a split-stem 'no'. Dimensions
 // are measured proportionally, not digital traces or an embedded original mark.
 // Dark blue behind the Kuro's fascia (A7, A9); on every Kumoha seen in daylight
 // (A1, A6, A7, A101) the lettering has greyed.
 const ink=aged?'#4b484b':'#22407c',ivory='#f3efe6';
 const chars=[
  'M330 150L412 150L353 324Q331 387 398 387Q484 386 510 314L588 314Q548 460 381 460C270 460 228 395 264 312Z',
  'M576 179H629L643 146H718L705 179H821L797 242H679L622 371H543L602 242H551Z',
  'M849 176H926L902 242H865L843 302H899L876 364H820Q792 461 688 461Q587 461 629 362Q655 303 747 302H771L792 244H832ZM749 363H717Q685 363 684 381Q680 400 705 400Q734 400 749 363Z',
  'M1122 146C1260 140 1308 216 1261 330Q1219 440 1072 460L1097 393Q1166 380 1188 309Q1217 223 1153 217L1075 373C1031 454 965 481 911 437Q854 391 902 281Q960 150 1122 146ZM1078 218Q1008 225 972 310C954 352 955 390 976 385Q993 380 1004 355Z'
 ];
 // The Kuro's lettering fills more of the box: 0.340 m wide on A7 and A9.
 c.save();if(!aged){c.translate(787,305);c.scale(1.12,1.18);c.translate(-787,-313);}
 c.lineJoin='round';
 // The three letters stand clear of one another; each ('na' is two paths) is set to the place and width
 // read off the film: Kuro on A7 (.12-.33, .35-.59, .61-.86), Kumoha on A7 (.17-.34, .37-.60, .63-.86).
 const seats=aged?[[252,250,.777],[543,555,.974],[543,555,.974],[878,940,.852]]:[[252,247,.753],[543,544,.859],[543,544,.859],[878,904,.835]];
 const space=i=>{c.save();const [x,to,k]=seats[i];c.translate(to,0);c.scale(k,1);c.translate(-x,0);};
 c.strokeStyle=ivory;chars.forEach((t,i)=>{space(i);c.lineWidth=30;c.stroke(new Path2D(t));c.restore();});
 c.fillStyle=ink;
 chars.forEach((t,i)=>{const p=new Path2D(t);space(i);c.fill(p,'evenodd');if(!aged){c.clip(p,'evenodd');c.lineWidth=6;c.stroke(p);}c.restore();});
 c.restore();
}
function chikuma(c){
 c.fillStyle='#d2a6cc';c.fillRect(0,0,1500,600);
 shape(c,'M0 233L133 203L261 160L377 186L549 132L635 152L770 85L1096 210L1236 157L1500 235V600H0Z','#389649');
 shape(c,'M0 289L243 232L436 248L719 179L968 218L1137 205L1500 299V600H0Z','#48a051');
 for(let y of [368,423,482,531])line(c,0,y,1500,y,8,'#c9e7ab');
 text(c,'ちくま',763,302,1071,289,navy,{slant:.11,tracking:-53,outline:16,stroke:24});
}
function skier(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);
 const blue='#134984';
 // Downhill silhouette, poles and separate skis.
 c.fillStyle=blue;c.beginPath();c.arc(204,17,19,0,2*Math.PI);c.fill();
 shape(c,'M192 37Q209 32 229 60L212 132L186 171L156 168L130 183L51 191L30 181L79 160L118 131L139 74L122 71L109 59L101 67L87 55L126 37L158 20L176 27Z',blue);
 shape(c,'M165 103L120 139L144 158L92 178L103 190L182 173L195 151Z',blue);
 shape(c,'M215 51L237 81L228 144L224 178L210 180L210 132L208 91L193 62Z',blue);
 for(let v of [[101,57,-54,122,3],[106,56,-43,124,1.8],[217,174,13,173,2],[108,190,269,213,5],[33,183,177,202,5],[100,61,112,54,4]])line(c,...v,blue);
 c.restore()
}
function spur(c,mode,isFront){
 c.fillStyle=isFront?'#0cafd6':'#65a9d8';c.fillRect(0,0,1500,600);
 shape(c,isFront?'M0 272C315 425 710 484 1500 472V600H0Z':'M0 408Q174 483 449 540L1500 566V600H0Z',paper);
 if(mode===0){
  skier(c,165,97,1.77);
  text(c,'シュプール',904,248,822,159,paper,{stroke:56,slant:.41,tracking:-32});
 }else{
  skier(c,isFront?303:202,isFront?222:291,isFront?1.17:1.18);
  text(c,'シュプール',isFront?449:391,isFront?189:236,isFront?599:691,isFront?103:128,paper,{stroke:44,slant:.30,tracking:0});
  const s=mode===1?'つがいけ':'栂池・八方';
  text(c,s,isFront?1075:1103,isFront?329:379,isFront?644:751,isFront?172:179,navy,{stroke:28,tracking:mode===2?-40:65});
 }
}
/** Letters measured on those two films: middle, width, top and foot. The others follow the same scale in a full cell. */
const SIGN={'白':[632.5,285,102,333],'馬':[1270,298,112,336],'長':[638,296,109,327],'野':[1269,286,115,332]};
function stationBlock(c,word,color=inkBlack,center=951,max=925){
 const n=word.length;
 const w=n===2?312:n===3?318:n===4?239:197;
 const gap=n===2?632:max/n;
 for(let i=0;i<n;i++){const b=n===2&&SIGN[word[i]];if(b)glyph(c,word[i],b[0],(b[2]+b[3])/2,b[1],b[3]-b[2],color,8);else text(c,word[i],center+(i-(n-1)*.5)*gap,219,w,n===2?232:240,color,{stroke:11});}
 const latin=station[word];if(latin)text(c,latin,center,394,Math.min(865,advance(latin)*.0967),74,color,{latin:true,thin:28,ground:paper,tracking:-24});
}
function side(c,lineSpec) {
 const {no,service,destination}=lineSpec;
 if(no===14){
    text(c,service,750,266,1282,200,inkBlack,{tracking:8,stroke:19});return
 }
 if(no>=16&&no<=18){
   c.scale(1,.875);spur(c,no-16,false);return
 }
 if(no===25||no===26){
    // 26 real still: wide green panel flush with print margins, slanted white
    // service, dark destination on the pale substrate (2023-06-11). The lower
    // Romanization was not visible in the movement still; do not invent it.
    // The 25 layout is provisional and borrows only the sister-plate pattern.
    c.fillStyle='#148943';c.fillRect(0,0,474,525);
    c.fillStyle='#eeeeda';c.fillRect(0,41,474,10);
    text(c,'セントラル',240,207,426,136,'#f5f4df',{tracking:-27,slant:.24,stroke:30});
    text(c,'ライナー',237,353,403,143,'#f5f4df',{tracking:4,slant:.24,stroke:30});
    text(c,destination,981,264,869,225,inkBlack,{tracking:74,stroke:17});return;
 }
 if(!destination){
   const n=service.length,w=n===2?358:314,gap=n===2?764:434;
   for(let k=0;k<n;k++)text(c,service[k],750+(k-(n-1)*.5)*gap,263,w,300,inkBlack,{stroke:13});
   return
 }
 const type=service==='しなの'?'特急':'急行';
 const label={しなの:'Shinano',ちくま:'Chikuma',つがいけ:'Tsugaike'}[service];
 const ink=inkRed;
 line(c,36,101,420,101,10,ink);line(c,36,430,420,430,10,ink);
 glyph(c,type[0],134,149,136,68,ink,6);glyph(c,type[1],316,149,136,68,ink,6);
 // Latin letters measured on two films, 白馬 (A102, 2025) and 長野 (2022): natural width, capitals 71, 43 and 26 high.
 const word=(s,x)=>text(c,s,x,208.5,advance(s)*.0366,26.3,ink,{latin:true,thin:12,ground:paper});
 if(type==='特急'){word('Limited',141.5);word('Express',307);}else word('Express',228);
 text(c,service,224,295,service==='しなの'?425:407,137,ink,{thin:14,ground:paper,tracking:-69,slant:service==='しなの'?.06:0});
 text(c,label,226,394,advance(label)*.0570,43.5,ink,{latin:true,thin:32,ground:paper,tracking:-22});
 stationBlock(c,destination)
}
function front(c,{no,service},aged){
 if(no<=4){
   text(c,service,750,304,service.length===3?1180:1017,270,black,{tracking:service.length===3?217:1054,stroke:41});return;
 }
 if(no<=7){shinano(c,aged);return}
 if(no===8){text(c,service,743,291,1290,174,black,{stroke:35});return}
 if(no===9){chikuma(c);return}
 if(no<=12){spur(c,no-10,true);return}
 if(no===13){text(c,service,752,298,1059,273,black,{tracking:3,stroke:44});return}
 if(no===15){
   c.fillStyle='#047b43';c.fillRect(0,0,1500,600);
   text(c,service,759,312,1304,244,paper,{slant:.35,stroke:41,tracking:-42});
 }
}
// Canonical unlit print. No synthetic text on undocumented sections.
export function renderFrame(kind,frame,width=1350,aged=false){
 const data=catalog(kind)[frame];
 const w=Math.max(16,Math.min(8192,Math.round(width))),h=Math.round(w/aspect(kind));
 const im=canvas(w,h),c=im.getContext('2d');
 c.scale(w/1500,h/(kind==='front'?600:525));
 c.fillStyle=paper;c.fillRect(0,0,1500,600);
 if(data&&!data.unknown)(kind==='front'?front:side)(c,data,aged);
 return im;
}

