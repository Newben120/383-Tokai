/** A · mechanical destination film. Registration by integer, not train name.
 * Independent vector reconstructions, NOT photos or a raster of the supplied list.
 * Catalogue, confidence levels, visual evidence & limitations: docs/A-film.md.
 * "実物資料確認済み" means a view of the actual sign, not a scan of the A4 roll.
 */
import {FRONT,SIDE} from '../rolls.js';
import {shape,text,canvas,line} from './print.js';
const paper='#fbfaf0',navy='#122b5a',black='#16191c',red='#bc3b25';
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
function trees(c){
 c.fillStyle='#75b493';c.fillRect(0,0,1500,600);
 const trunks=[[-7,21,25],[141,17,61],[364,28,37],[685,42,79],[921,27,64],[1246,23,83],[1385,16,43],[1556,20,60]];
 // Asymmetrical strokes rather than a repeated tree mask.
 for(const [i,[x,r,y0]] of trunks.entries()){
   c.save();c.translate(x,0);
   c.fillStyle='#fffff5';c.fillRect(-r-13,0,2*r+26,600);
   c.fillStyle='#594133';c.fillRect(-r+4,0,r*2-8,600);
   for(let j=0;j<5;j++){
     const y=y0+104*j+(j%2)*22;
     const arm=68+((i*23+j*13)%85);
     for(let s of [-1,1]){
      c.save();c.scale(s,1);c.translate(r+12,s>0?y+25:y);
      c.fillStyle='#fefff0';c.beginPath();c.moveTo(-5,28);
      c.quadraticCurveTo(arm*.71,7,arm+16,-70);
      c.quadraticCurveTo(arm*.58,-16,-5,-4);c.closePath();c.fill();
      if(i%3===0&&j%2===0){line(c,arm*.42,-10,arm*.62,-65,9,'#fdfded')}
      c.restore();
     }
     if((i+j)%2===1)line(c,-r-11,y+7,r+11,y+7,11,'#fdfded');
   }c.restore();
 }
}
function shinano(c){
 trees(c);
 // Splayed, italic title: 'shi', 'na', and a split-stem 'no'. Dimensions
 // are measured proportionally, not digital traces or an embedded original mark.
 const blue='#073574',ivory='#fffef4';
 const chars=[
  'M330 150L412 150L353 324Q331 387 398 387Q484 386 510 314L588 314Q548 460 381 460C270 460 228 395 264 312Z',
  'M576 179H629L643 146H718L705 179H821L797 242H679L622 371H543L602 242H551Z',
  'M849 176H926L902 242H865L843 302H899L876 364H820Q792 461 688 461Q587 461 629 362Q655 303 747 302H771L792 244H832ZM749 363H717Q685 363 684 381Q680 400 705 400Q734 400 749 363Z',
  'M1122 146C1260 140 1308 216 1261 330Q1219 440 1072 460L1097 393Q1166 380 1188 309Q1217 223 1153 217L1075 373C1031 454 965 481 911 437Q854 391 902 281Q960 150 1122 146ZM1078 218Q1008 225 972 310C954 352 955 390 976 385Q993 380 1004 355Z'
 ];
 c.lineJoin='round';
 for(let t of chars){const p=new Path2D(t);c.strokeStyle=ivory;c.lineWidth=44;c.stroke(p)}
 c.fillStyle=blue;
 for(let t of chars)c.fill(new Path2D(t),'evenodd');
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
function stationBlock(c,word,color=black,center=951,max=925){
 const n=word.length;
 const w=n===2?306:n===3?318:n===4?239:197;
 const gap=n===2?618:max/n;
 for(let i=0;i<n;i++)text(c,word[i],center+(i-(n-1)*.5)*gap,219,w,240,color,{stroke:11});
 const latin=station[word];if(latin)text(c,latin,center,396,Math.min(865,latin.length*54+49),93,color,{latin:true,tracking:-12});
}
function side(c,lineSpec) {
 const {no,service,destination}=lineSpec;
 if(no===14){
    text(c,service,750,266,1282,200,black,{tracking:8,stroke:19});return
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
    text(c,destination,981,264,869,225,black,{tracking:74,stroke:17});return;
 }
 if(!destination){
   const n=service.length,w=n===2?358:314,gap=n===2?764:434;
   for(let k=0;k<n;k++)text(c,service[k],750+(k-(n-1)*.5)*gap,263,w,300,black,{stroke:13});
   return
 }
 const type=service==='しなの'?'特急':'急行',express=type==='特急'?'Limited Express':'Express';
 const label={しなの:'Shinano',ちくま:'Chikuma',つがいけ:'Tsugaike'}[service];
 const ink=type==='特急'?red:'#a33e30';
 line(c,36,101,420,101,10,ink);line(c,36,430,420,430,10,ink);
 text(c,type,227,150,322,74,ink,{stroke:10,tracking:518});
 text(c,express,228,207,type==='特急'?306:178,34,ink,{latin:true,tracking:-14});
 text(c,service,227,291,407,136,ink,{stroke:2,tracking:-69,slant:service==='しなの'?.06:0});
 text(c,label,226,388,label.length*29+19,54,ink,{latin:true,tracking:3});
 stationBlock(c,destination)
}
function front(c,{no,service}){
 if(no<=4){
   text(c,service,750,304,service.length===3?1180:1017,270,black,{tracking:service.length===3?217:1054,stroke:41});return;
 }
 if(no<=7){shinano(c);return}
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
export function renderFrame(kind,frame,width=1350){
 const data=catalog(kind)[frame];
 const w=Math.max(16,Math.min(8192,Math.round(width))),h=Math.round(w/aspect(kind));
 const im=canvas(w,h),c=im.getContext('2d');
 c.scale(w/1500,h/(kind==='front'?600:525));
 c.fillStyle=paper;c.fillRect(0,0,1500,600);
 if(data&&!data.unknown)(kind==='front'?front:side)(c,data);
 return im;
}

