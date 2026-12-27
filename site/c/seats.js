import * as T from 'three';
import {Batch,group} from './mesh.js';
import {FABRIC} from './finish.js';
const memo=new WeakMap();
const lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/** Monotone table lookup, smooth through its stations. */
function curve(rows,k){return y=>{let j=1;while(j<rows.length-1&&y>rows[j][0])j++;const a=rows[j-1],b=rows[j],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),h=b[0]-a[0],
 slope=i=>i<=0||i>=rows.length-1?0:(rows[i+1][k]-rows[i-1][k])/(rows[i+1][0]-rows[i-1][0]),t2=t*t,t3=t2*t;
 return (2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*slope(j-1)+(3*t2-2*t3)*b[k]+(t3-t2)*h*slope(j);}}
/* Upholstered back, in the frame of the recliner (y along the back, +x to the sitter): [y, front, rear, half width, side bolster].
 * Ordinary: head pad set off by a crease, 383_41, 47 and Commons 73. Green: wings at head height that nearly meet, Commons 45 and 72. */
const BACK={
 ordinary:[[-.02,.040,-.055,.172,0],[.015,.072,-.070,.199,.006],[.09,.092,-.076,.2085,.012],[.18,.096,-.078,.210,.015],[.30,.080,-.078,.208,.014],[.41,.066,-.078,.205,.012],[.470,.060,-.078,.2025,.010],[.51,.074,-.078,.207,.016],[.575,.084,-.077,.210,.019],[.64,.078,-.074,.207,.016],[.69,.060,-.070,.197,.008],[.715,.040,-.062,.184,.002],[.727,.012,-.044,.164,0]],
 green:[[-.02,.038,-.052,.168,0],[.02,.078,-.072,.194,.008],[.10,.098,-.078,.2045,.014],[.20,.102,-.080,.2050,.018],[.33,.082,-.080,.2025,.022],[.43,.072,-.080,.2050,.032],[.50,.076,-.080,.2190,.052],[.57,.080,-.080,.2375,.072],[.63,.078,-.079,.2440,.074],[.68,.064,-.076,.2350,.052],[.715,.044,-.070,.2150,.022],[.735,.024,-.058,.193,.006],[.746,.002,-.036,.168,0]]};
const SEAM={ordinary:{waist:.245,crease:.470,flute:.285,side:.80},green:{waist:.225,crease:null,flute:null,side:.735}};
function sculpt(kind){const R=BACK[kind],f=[1,2,3,4].map(k=>curve(R,k)),S=SEAM[kind],top=R.at(-1)[0];
 const groove=(d,w)=>Math.max(0,1-Math.abs(d)/w);
 return {top,half:f[2],rear:f[1],
  front(y,s,fine=true){const a=Math.abs(s),hw=f[2](y),r=Math.min(.045,hw*.3),e=a*hw-(hw-r);let x=f[0](y)+f[3](y)*ease(.50,.90,a),dark=1;
   if(e>0)x-=(r-Math.sqrt(Math.max(0,r*r-e*e)));
   if(fine){
    const g=[groove(a-S.side,.045)*(y<(S.crease??.5)?1:.35),S.flute&&y<S.crease?groove(a-S.flute,.05):0,a<.98?groove(y-S.waist,.011)*(S.crease||a<S.side?1:0):0,S.crease?groove(y-S.crease,.011):0].reduce((p,q)=>Math.max(p,q),0);
    // Between the seams the padding stands a few millimetres proud.
    const pillow=S.flute&&y<S.crease?.0035*Math.cos(Math.PI*(a<S.flute?a/S.flute/2:(a-(S.flute+S.side)/2)/(S.side-S.flute))):.002;
    x+=pillow-.0085*g;dark=1-.34*g;
   }
   return [x,dark];}};}
const SHAPES={ordinary:sculpt('ordinary'),green:sculpt('green')};
const GRID=(g,fine)=>{const S=SEAM[g?'green':'ordinary'],top=SHAPES[g?'green':'ordinary'].top;return {
 half:fine?(g?[0,.36,.62,S.side-.045,S.side,S.side+.045,.88,.95,.99,1]:[0,.14,S.flute-.05,S.flute,S.flute+.05,.56,S.side-.045,S.side,S.side+.045,.90,.96,1]):[0,.45,.82,1],
 ys:fine?[-.02,.008,.07,.14,S.waist-.011,S.waist,S.waist+.011,.33,.41,...(S.crease?[S.crease-.012,S.crease,S.crease+.012,.53]:[.47,.525]),.585,.64,.685,g?.72:.712,top]:[-.02,.10,.30,.47,.58,.68,top]};};
function upholster(b,g,z,fine){
 const P=SHAPES[g?'green':'ordinary'],uv=FABRIC[+g],{half,ys}=GRID(g,fine),cols=[...half.slice(1).reverse().map(s=>-s),...half],rear=fine?[1,.93,.5,-.5,-.93,-1]:[1,-1];
 b.skin('fabric'+Number(g),g?0xe2e0dc:0xf4f8f2,ys.map(y=>{const hw=P.half(y),k=P.rear(y),low=ease(-.03,.16,y)*.34+.66;
  return [...cols.map(s=>{const [x,d]=P.front(y,s,fine),a=Math.abs(s);return [x,y,z+s*hw,d*low*(a>.95?.86:1)]}),...rear.map(s=>{const a=Math.abs(s);return [k+(a>.99?.030:a>.9?.006:0),y,z+s*hw*(a>.99?1:.985),low*(a>.99?.80:.86)]})];}),{uv});
}
/** Front of the pad as it is actually faceted, at height y and z off its centre. */
function facet(g,fine,y,q){const P=SHAPES[g?'green':'ordinary'],{half,ys}=GRID(g,fine),a=Math.abs(q);let j=1;while(j<ys.length-1&&y>ys[j])j++;
 const row=Y=>{const hw=P.half(Y);let k=1;while(k<half.length-1&&a>half[k]*hw)k++;const p=half[k-1]*hw,r=half[k]*hw,t=Math.max(0,Math.min(1,(a-p)/(r-p)));return lerp(P.front(Y,half[k-1],fine)[0],P.front(Y,half[k],fine)[0],t);};
 return lerp(row(ys[j-1]),row(ys[j]),Math.max(0,Math.min(1,(y-ys[j-1])/(ys[j]-ys[j-1]))));}
/** Loose cover: over the crest, long in front, a short return behind. Follows the sculpted pad with a little air at its hem. */
function antimacassar(b,g,z,fine){
 const P=SHAPES[g?'green':'ordinary'],h=P.top,w=g?.2875:.288,drop=g?.268:.222,rearDrop=g?.028:.062,half=fine?[0,.22,.46,.68,.85,.90,.945,.98,1]:[0,1],U=[...half.slice(1).reverse().map(q=>-q),...half],hand=z<0?-1:1,{ys}=GRID(g,fine),f0=P.front(h,0,fine)[0],r0=P.rear(h);
 // Rows shared with the pad below, so that a facet never shows through; the hem hangs free.
 const path=[['f',h-drop],...(fine?[['f',h-drop+.012]]:[]),...ys.filter(y=>y>h-drop+.020&&y<h-.001).map(y=>['f',y]),['t',f0+.003],['t',r0-.003],...(fine?(g?[['b',h-rearDrop*.5]]:[['b',.712],['b',.685]]):[]),['b',h-rearDrop]],level=fine?ys.at(-2):ys.at(-2);
 const rings=path.map(([side,q],i)=>U.map(u=>{
  const a=Math.abs(u),e=Math.min(1,Math.max(0,(a-.85)/.15)),wave=Math.sin(u*4.1+hand*.8)*.5+Math.sin(u*8.3-hand)*.3,free=side==='f'?Math.max(0,(h-q)/drop):0,o=u*w/2*(1-.02*free);
  if(side==='t')return [q,h+.005,z+o,.99];
  if(side==='f')return [facet(g,fine,q,o)+.0045+(fine?free*free*(.006+.005*wave)+.003*Math.abs(Math.sin(free*7+u*2.4))*free:0),q+(fine&&i<2?(i?.75:1)*.020*(1-Math.sqrt(1-e*e))+.0025*wave:0),z+o,(fine&&i===1||a===.945?.90:1)-.05*Math.max(0,wave)*free];
  return [P.rear(q)-.005,q,z+o,.97];}));
 b.skin('cover',g?0xf6f0dd:0xf4f5f3,rings,{closed:false,uv:4,flip:true});
}
/** Cushion: rings across the seat, run from the rear edge over the rolled front. */
function cushion(b,g,z,fine,W){
 const uv=FABRIC[+g],flute=.062,side=W*.5-.045,cross=g?.135:.095,hw=W/2-.003;
 const stations=fine?[-.175,-.10,0,...(g?[.06]:[]),cross-.014,cross,cross+.014,.20,.255,.285,.300,.297]:[-.175,.05,.24,.300];
 const half=fine?(g?[0,.06,.12,side-.014,side,side+.014,hw-.012,hw]:[0,flute-.012,flute,flute+.012,.125,side,side+.02,hw-.010,hw]):[0,side,hw],zs=[...half.slice(1).reverse().map(q=>-q),...half];
 b.skin('fabric'+Number(g),g?0xe2e0dc:0xf4f8f2,stations.map((x,i)=>{
  const front=ease(.20,.302,x),crown=(g?.452:.441)+.010*ease(-.15,.16,x)-.052*front*front,base=fine&&i===stations.length-1?.300:lerp(.300,.262,ease(-.1,.2,x)),y0=crown-(i===stations.length-1?.045:0),dark=lerp(.62,1,ease(-.16,-.02,x))*(i===stations.length-1?.84:1);
  const top=zs.map(q=>{const a=Math.abs(q),r=.030,e=a-(hw-r);let y=y0+(g?.014*ease(.10,.19,a)*(1-front):.007*ease(.12,.19,a)),d=1;
   if(e>0)y-=r-Math.sqrt(Math.max(0,r*r-e*e));
   if(fine){const gr=Math.max(Math.max(0,1-Math.abs(x-cross)/.013)*(a<side?1:0),g?Math.max(0,1-Math.abs(a-side)/.013)*(x<cross+.02?1:.3):Math.max(0,1-Math.abs(a-flute)/.011),0);y+=.003-.0085*gr;d-=.34*gr;}
   return [x,y,z+q,dark*d*(e>.8*r?.82:1)];});
  return [...top,[x,base,z+hw,.55],[x,base-.006,z+hw-.03,.45],[x,base-.006,z-hw+.03,.45],[x,base,z-hw,.55]];}),{uv,cross:zs.length>>1});
}
const ARM=[[-.186,.572],[-.176,.596],[-.150,.606],[.05,.612],[.205,.613],[.243,.606],[.258,.588],[.254,.566],[.232,.556],[.10,.551],[-.045,.547],[-.078,.532],[-.092,.49],[-.094,.42],[-.082,.350],[-.055,.312],[0,.296],[.12,.290],[.238,.288],[.262,.278],[.262,.262],[.235,.247],[.08,.234],[-.06,.231],[-.118,.243],[-.150,.284],[-.166,.36],[-.178,.47]];
const SHIELD=[[-.205,.585],[.20,.592],[.236,.584],[.246,.560],[.244,.430],[.226,.330],[.196,.262],[.150,.236],[-.08,.236],[-.150,.262],[-.196,.330],[-.212,.45]];
const inset=(path,cx,cy,k)=>path.map(([x,y])=>[cx+(x-cx)*k,cy+(y-cy)*k]);
/** Net across the lower back: real diamonds against the moquette, below a sagging fabric lip. */
function pocket(b,seat,z,g){
 const w=g?.160:.158,top=g?.205:.225,base=.035,K=11;
 const at=(q,y)=>[-.084-.012*Math.sin(Math.PI*(y-base)/(top-base)),y,z+q];
 for(let j=0;j<=K;j++)for(const dir of [-1,1]){
  let q0=-w+j*2*w/K,q1=q0+dir*.066,y0=base,y1=top;if(Math.abs(q1)>w){const lim=q1<0?-w:w;y1=base+(top-base)*(lim-q0)/(q1-q0);q1=lim}
  if(y1<=y0+.008)continue;
  const m=(u,o)=>at(lerp(q0,q1,u)+o,lerp(y0,y1,u));
  for(const [a,e] of [[0,.5],[.5,1]])b.quad('base',0x2b2e30,m(a,-.0014),m(a,.0014),m(e,.0014),m(e,-.0014));
 }
 const n=4,lip=g?.052:.020;for(let i=0;i<n;i++){const u=-1+2*i/n,v=-1+2*(i+1)/n,p=(t,k)=>[-.099-.010*(1-t*t),top+lip*k-.012*(1-t*t),z+w*t];b.quad(seat,0xd0d2d0,p(u,0),p(v,0),p(v,1),p(u,1),[(u*w)*3,0,(v*w)*3,lip*3]);}
}
function handle(b,z,outer){
 // One moulded loop set over the outer shoulder: two bars side by side, their foot a solid plate.
 const path=[[.2170,.545],[.2200,.655],[.2150,.706],[.194,.737],[.154,.748]],row=x=>path.map(([q,y])=>[x,y,z+outer*q]);
 b.pipe('gloss',0x66706f,[...row(.022),...row(-.050).reverse()],[.0085,.0095],8,{closed:true,bend:.022,steps:3});
 b.plate('gloss',0x66706f,-.014,.517,z+outer*.2150,.088,.115,.017,.028,[0,outer>0?0:Math.PI,0],{n:3,bevel:.005});
}
const PLASTIC=0x5f6769,DARK=0x3f4347,SLATE=0x4b566a;
function outlines(mat,green,single,fine) {
 let store=memo.get(mat);
 if(!store)memo.set(mat,store=new Map());
 const key=[green,single,fine].join('.');
 if(store.has(key))return store.get(key);
 const frame=new Batch(mat),rest=new Batch(mat),tray=new Batch(mat),stay=new Batch(mat),leg=new Batch(mat),links=new Batch(mat),pad=new Batch(mat);
 const g=green,seat='fabric'+Number(g),centers=single?[0]:g?[-.245,.245]:[-.228,.228],zw=single?.246:.491,W=single?.420:g?.431:.422;
 // Pedestal: a dark box set back from both ends, with the turning pedal on the aisle side.
 leg.box('base',DARK,.012,.118,0,.292,.196,single?.27:.70);
 if(fine){
  leg.box('base',0x2f353b,.012,.012,0,.33,.022,single?.31:.75);
  leg.box('metal',0x7d7f7c,.012,.221,0,.24,.014,single?.24:.62);
  for(const d of single?[-1]:[-1,1]){const z=d*(single?.135:.35);
   leg.plate('base',0x23282c,.075,.075,z+d*.001,.058,.05,.004,.006,[0,d>0?0:Math.PI,0],{n:1,back:false});
   if(g||single)leg.pipe('metal',0xa9aca8,[[.075,.074,z],[.075,.070,z+d*.030]],.006,6);
   else leg.pipe('metal',0xb4b7b3,[[.105,.135,z-d*.01],[.105,.135,z+d*.055],[.100,.128,z+d*.075]],.007,6);
   leg.plate('metal',0xb4b7b3,g||single?.075:.100,g||single?.068:.122,z+d*(g||single?.034:.088),.046,.040,.006,.006,[-Math.PI*.44,0,0],{n:1});}
  const shadowHalf=single?.285:.505;
  leg.quad('ao',0xffffff,[-.545,.001,-shadowHalf],[-.545,.001,shadowHalf],[.545,.001,shadowHalf],[.545,.001,-shadowHalf]);
 }
 // Swivelling frame, arms.
 frame.box('base',0x32383d,.045,.262,0,.42,.050,zw*1.80);
 for(const d of [-1,1]){
  const z=d*(zw-.026);
  if(!fine){frame.box('base',PLASTIC,.035,.585,z,.43,.052,.048);if(g)frame.box('base',DARK,.02,.42,z,.42,.29,.040);else {frame.box('base',PLASTIC,-.135,.41,z,.07,.32,.040);frame.box('base',PLASTIC,.06,.262,z,.38,.050,.040);}continue;}
  if(g){
   // Boxed side: plastic shield with a moquette field, blue-grey cap, bright corner at the front.
   frame.prism('base',DARK,SHIELD,z,.040,{bevel:.005});
   for(const e of [-1,1])frame.prism(seat,0xe9e9e4,inset(SHIELD.map(([x,y])=>[x,Math.max(y,.405)]),0,.49,.86),z+e*.0205,.004,{bevel:.0015,uv:FABRIC[1],plain:e});
   frame.round('gloss',SLATE,-.005,.604,z,.43,.030,.056,.022,3);
   frame.prism('metal',0x9c9d98,[[.186,.620],[.232,.617],[.250,.603],[.254,.575],[.252,.440],[.240,.436],[.240,.585],[.226,.600],[.186,.603]],z,.0575,{bevel:.0025});
   frame.box('metal',0x8e8f8a,.180,.6195,z,.010,.006,.034);
  }else{
   frame.prism('base',PLASTIC,ARM,z,.040,{bevel:.006});
   frame.prism('metal',0x959896,[[.150,.6165],[.205,.6165],[.245,.609],[.2615,.589],[.2575,.563],[.232,.552],[.200,.551],[.200,.572],[.150,.590]],z,.0425,{bevel:.003});
   frame.rod('base',0x474f54,-.145,.572,z-.0215,-.145,.572,z+.0215,.021,12);
  }
 }
 if(!single){
  // Slim shared arm, hinged between the backs.
  if(g&&fine){frame.prism(seat,0xe6e6e2,[[-.16,.585],[.17,.592],[.20,.575],[.198,.535],[.172,.518],[-.10,.510],[-.16,.525]],0,.046,{bevel:.006,uv:FABRIC[1]});frame.round('gloss',SLATE,.022,.600,0,.40,.026,.052,.020,3);}
  else frame.round('base',g?SLATE:0x474c50,.010,.588,0,.39,.042,.046,.017,fine?3:1);
  if(fine)frame.box('base',0x2f353b,-.13,.49,0,.06,.14,.030);
 }
 if(single&&fine){
  // Accessible place: lashing cord and its two clips on the aisle side, pictogram on the arm (383_41, 42).
  const z=-zw+.002;frame.pipe('cover',0xd9cfa9,[[-.14,.40,z-.012],[-.13,.30,z-.018],[-.10,.215,z-.020],[.03,.195,z-.016],[.09,.245,z-.014],[.06,.300,z-.012]],.0042,6,{bend:.05});frame.pipe('cover',0xd9cfa9,[[-.14,.40,z-.012],[-.05,.350,z-.013],[.06,.300,z-.012]],.0042,6,{bend:.05});
  for(const [x,y] of [[-.14,.40],[.06,.300],[-.10,.215]])frame.rod('metal',0xb9bcb8,x,y,z-.004,x,y,z-.020,.009,8);
  frame.tag('wheelchair',-.13,.455,z-.0205,.072,.072,0,-1);
 }
 for(const z of centers) {
  const outer=single?-1:Math.sign(z);
  cushion(frame,g,z,fine,W);
  upholster(rest,g,z,fine);
  antimacassar(rest,g,z,fine);
  const h=SHAPES[g?'green':'ordinary'].top;
  // Foot rests hang on the rear of the seat frame: a sprung bar in the ordinary cars, a two-faced board in the Green car.
  if(g){
   const armX=-.202,armY=-.137;
   if(fine){
    for(const d of [-1,1]){const zz=z+d*.147;
     links.prism('metal',0x8b9093,[[.010,.018],[-.014,.022],[armX-.013,armY+.012],[armX-.018,armY-.006],[armX-.009,armY-.018],[armX+.012,armY-.017],[.012,-.013]],zz,.014,{bevel:.002});
     links.rod('metal',0xa9aba3,armX,armY,zz-.012,armX,armY,zz+.012,.017,8);}
    links.rod('metal',0x6d7477,0,0,z-.16,0,0,z+.16,.013,8);
    pad.plate('metal',0xa9aba6,0,0,z,.218,.306,.026,.014,[-Math.PI/2,0,0],{n:2});
    pad.box('floor1',0xffffff,0,.0145,z,.194,.005,.278);pad.box('fabric1',0xffffff,0,-.0145,z,.194,.005,.278);
   }else pad.box('fabric1',0xb8b9b6,0,0,z,.211,.024,.291);
  }else{
   if(fine){
    for(const d of [-1,1]){const zz=z+d*.158;
     links.prism('base',0xb0705e,[[.022,.014],[-.004,.030],[-.118,.098],[-.134,.086],[-.120,.052],[-.060,-.006],[-.022,-.030],[.014,-.020]],zz,.010,{bevel:.002});}
    links.rod('metal',0x6d7477,0,0,z-.165,0,0,z+.165,.010,8);
    pad.plate('base',0x565242,0,0,z,.062,.330,.022,.010,[-Math.PI/2,0,0],{n:2,bevel:.005});
   }else pad.box('base',0x565242,0,0,z,.062,.022,.33);
  }
  // Table: board under a round latch, carried by two swinging stays.
  const tw=g?.345:.325,th=g?.262:.246;
  if(!fine){tray.box('base',0x747876,0,th/2-.020,z,.018,th,tw);
   if(g)rest.wire('base',PLASTIC,[[-.02,h-.01,z-.17],[-.02,h+.05,z-.14],[-.02,h+.05,z+.14],[-.02,h-.01,z+.17]],.012,4);
   else rest.wire('base',0x66706f,[[-.014,h+.018,z+outer*.16],[-.014,h-.01,z+outer*.215],[-.014,h-.24,z+outer*.224]],.016,4);
   continue;}
  tray.plate('base',0x767a78,-.0045,th/2-.020,z,tw,th,.013,.028,[0,-Math.PI/2,0],{n:3});
  tray.plate('base',0xdad7cb,.0045,th/2-.020,z,tw-.004,th-.004,.009,.027,[0,Math.PI/2,0],{n:3});
  tray.rod('base',0xc5c3b8,.0088,th*.62,z+.105,.0094,th*.62,z+.105,.037,18);tray.rod('base',0xd2cfc3,.0092,th*.62,z+.105,.0099,th*.62,z+.105,.032,18);
  tray.plate('base',0xd98a55,-.0116,th-.066,z-.095,.112,.046,.0012,.004,[0,-Math.PI/2,0],{n:1,bevel:0,back:false});
  tray.plate('base',0xf0efe9,-.0123,th-.070,z-.095,.106,.032,.0012,.003,[0,-Math.PI/2,0],{n:1,bevel:0,back:false});
  for(let k=-1;k<=1;k++)tray.box('base',0x55585a,-.0131,th-.069,z-.095+k*.032,.0006,.018,.018);
  for(const d of [-1,1]){stay.prism('base',0x3b4146,[[-.010,-.012],[.010,-.010],[.011,.270],[.004,.292],[-.008,.290],[-.012,.268]],z+d*(tw/2+.004),.013,{bevel:.003});stay.rod('metal',0x9b9e9b,0,.280,z+d*(tw/2-.006),0,.280,z+d*(tw/2+.011),.008,8);}
  // Lower rail, latch and pocket on the back.
  rest.plate('base',g?0x56657a:0x50595e,-.094,.018,z,.392,g?.072:.044,.022,.012,[0,-Math.PI/2,0],{n:2});
  rest.rod('gloss',0x6a706e,-.080,.560,z,-.119,.560,z,.036,18);rest.rod('base',0x5c6260,-.119,.560,z,-.1205,.560,z,.027,18);rest.plate('gloss',0x777d7b,-.124,.556,z,.013,.056,.010,.006,[0,-Math.PI/2,0],{n:2});
  pocket(rest,seat,z,g);
  if(g){
   rest.pipe('gloss',0x5f676b,[[-.012,h-.052,z-.189],[-.016,h-.006,z-.183],[-.020,h+.040,z-.158],[-.022,h+.056,z-.118],[-.022,h+.060,z],[-.022,h+.056,z+.118],[-.020,h+.040,z+.158],[-.016,h-.006,z+.183],[-.012,h-.052,z+.189]],[.0115,.0165],8,{bend:.03,steps:2,up:[1,0,0]});
  }else handle(rest,z,outer);
 }
 const out={frame:frame.geometries('seat-base'),leg:leg.geometries('seat-pedestal'),back:rest.geometries('recliner'),tray:tray.geometries('table'),stay:stay.geometries('table-stay'),links:links.geometries('footrest-linkage'),pad:pad.geometries('footrest-footboard')};
 store.set(key,out);return out;
}
function inst(parent,parts,n,list,id){
 const meshes=parts.map(({key,g,mat})=>{
  const ob=new T.InstancedMesh(g,mat,n);ob.name='C.'+id+'.'+g.name;
  ob.instanceMatrix.setUsage(T.DynamicDrawUsage);
  ob.boundingSphere=new T.Sphere(new T.Vector3(0,.69,0),10);
  ob.boundingBox=new T.Box3(new T.Vector3(-9.5,0,-1.335),new T.Vector3(9.5,1.31,1.335)); parent.add(ob);list.push(ob);
  return ob;
 });
 return (i,t)=>{for(const o of meshes)o.setMatrixAt(i,t)}
}
const M=T.Matrix4,turn=new M(),back=new M(),tray=new M(),stay=new M(),trans=new M(),rot=new M(),footArm=new M(),footPlate=new M();
const step=x=>Math.max(0,Math.min(1,x)),STAY={length:.280,lean:.84};
/** Linkage and board of a foot rest from the frame of its seat. Green: turns over, carpet or cloth side up.
 * Ordinary: a sprung bar that lies under the back and is trodden down. */
function footrest(at,g,f){
 at.multiply(trans.makeTranslation(-.117,.263,0));if(!g)at.multiply(rot.makeRotationZ(1.18*f));
 footPlate.copy(at).multiply(trans.makeTranslation(g?-.202:-.126,g?-.137:.092,0)).multiply(rot.makeRotationZ(g?-.089+Math.PI*f:.87-1.75*f));
}
// The slide follows the larger upholstered crown into the cabin, then releases
// before the footboard crosses the aisle; it is a display cam, not a measured mechanism.
const seatMotionShift=a=>(.006+.065*Math.cos(a)**10)*Math.sin(a);
function bank(rows,parent,mat,g,single,fine) {
 const parts=outlines(mat,g,single,fine),n=rows.length,id=(single?'accessible':'pair')+(fine?'_hi':'_lo'),list=[];
 const setLeg=inst(parent,parts.leg,n,list,id),setFrame=inst(parent,parts.frame,n,list,id),setBack=inst(parent,parts.back,n,list,id),setTray=inst(parent,parts.tray,n,list,id),setStay=inst(parent,parts.stay,n,list,id);
 const setLink=inst(parent,parts.links,n,list,id),setPad=inst(parent,parts.pad,n,list,id);
 let prevR=-1,prevT=-1,prevK=-1,prevF=-1,prevMask='',map=[];
 return (r,t,k,mask,f=0)=>{
  const changed=mask!==prevMask;
  if(!changed&&r===prevR&&t===prevT&&k===prevK&&f===prevF)return;
  prevR=r;prevT=t;prevK=k;prevF=f;prevMask=mask;
  if(changed){
   map=[];for(let j=0;j<n;j++)if(mask&(1<<(rows[j].row-1)))map.push(j);
   for(const o of list)o.count=map.length;
  }
  if(!map.length)return;
  const phi=(g?.129:.109)+(g?.24:.207)*k;
  for(let u=0;u<map.length;u++){
   const {x,z,row,rows:count}=rows[map[u]];
   if(changed)setLeg(u,trans.makeTranslation(x,0,z));
   const d=Math.sign(z),v=single?0:step(r*2-(row%2===1?0:1)),a=Math.PI*v*v*(3-2*v);
   const shift=single?0:seatMotionShift(a);
   turn.makeRotationY(-d*a).setPosition(x,0,z-d*shift);
   setFrame(u,turn);
   back.copy(turn).multiply(trans.makeTranslation(-.143,.433,0)).multiply(rot.makeRotationZ(phi));
   setBack(u,back);
   // With the fixed accessible seat and second pair facing back-to-back
   // in the Nagoya pose, their unused back tables occupy the same space.
   // Fold both; row 2's independent arm table and the table ahead still work.
   const deploy=((r===0&&row===count)||(r===1&&(row===1||rows[map[u]].reverseAbutsFixed)))?0:t;
   // The stays swing out to 48 degrees while the board turns level at their ends (383_42, 43).
   stay.copy(back).multiply(trans.makeTranslation(-.113,.045,0)).multiply(rot.makeRotationZ((STAY.lean-phi)*deploy));setStay(u,stay);
   tray.copy(stay).multiply(trans.makeTranslation(0,STAY.length,0)).multiply(rot.makeRotationZ((Math.PI/2-STAY.lean)*deploy));
   setTray(u,tray);
   // Keep all hinges above the floor. Green is a reversible board, not a height servo.
   // Standard simulates pressure applied to the sprung footboard; no lock-stop assumed.
   footrest(footArm.copy(turn),g,f);setLink(u,footArm);setPad(u,footPlate);
  }
  for(const m of list)m.instanceMatrix.needsUpdate=true;
 }
}

function armTray(parent,mat,g,chairs) {
 const a=new Batch(mat);
 // Light grey board with a cup ring and one corner cut away (383_44).
 const edge=.012,L=[-.309,-.011],X=[-.012,.228];
 a.prism('base',g?0xd9d5c8:0xc9ccc8,[[X[0]+edge,L[1]],[X[0],L[1]-edge],[X[0],L[0]+edge],[X[0]+edge,L[0]],[X[1]-.075,L[0]],[X[1]-.006,L[0]+.066],[X[1],L[0]+.082],[X[1],L[1]-edge],[X[1]-edge,L[1]]],.004,.018,{bevel:.004,flat:true});
 for(const [r,c,y] of [[.036,0xaeb1ad,.0134],[.031,0xbcbfbb,.0139]])a.rod('base',c,.175,y-.0004,-.070,.175,y,-.070,r,18);
 a.rod('metal',0x94958d,0,0,0,.215,0,0,.009,8);
 const list=[],set=inst(parent,a.geometries('armtable'),chairs.length,list,'inarm');
 let key;
 return (r,t,k0,mask)=>{
  if(key===r+';'+t+';'+mask)return;key=r+';'+t+';'+mask;let u=0;
  for(let k=0;k<chairs.length;k++){
   const e=chairs[k];if(!(mask&(1<<(e.row-1))))continue;const dir=e.arm,open=(g||e.aux)?t:0;
   const d=Math.sign(e.z),v=step(r*2-(e.row%2===1?0:1)),ang=e.single?0:-d*Math.PI*v*v*(3-2*v);
   turn.makeRotationY(ang).setPosition(e.x,0,e.z-d*seatMotionShift(Math.abs(ang)));
   turn.multiply(trans.makeTranslation(-.007,.531+.121*step(open*2),dir*(e.single?.226:.465)));
   // Local negative Z is the fold-out axis. Rotate against the opposite edge without negative matrix scales.
   if(dir<0)turn.multiply(rot.makeRotationY(Math.PI)).multiply(trans.makeTranslation(-.21,0,0));
   turn.multiply(rot.makeRotationX(-Math.PI*.5*(1-step(open*2-1))));
   set(u++,turn);
  }
  for(const m of list){m.count=u;m.instanceMatrix.needsUpdate=true;}
 }
}
function wallEquipment(ctx,g){
 const {wallFits= [],mat,near}=ctx;if(!wallFits.length)return ()=>{};
 const list=[],parts=outlines(mat,g,false,true),n=wallFits.length,
  setPlates=inst(near,parts.pad,n,list,'bulkhead'),setArms=inst(near,parts.links,n,list,'bulkhead');
 // The fixed wall-table is hinged at the back upper lip, level when open.
 const tray=new Batch(mat);
 for(const z of [-.245,.245]){
  tray.round('base',0xcecdc3,.004,-.117,z,.036,.244,.367,.013,2);
  tray.box('base',0xdfd9cc,.024,-.122,z,.006,.211,.342);
  tray.rod('metal',0x9ea095,.004,-.006,z-.144,.004,-.006,z+.144,.009,8);
  tray.box('base',0x979b94,-.0145,-.147,z,.003,.142,.299);
 }
 const setTables=inst(near,tray.geometries('wall-table'),n,list,'bulkhead');
 let last='';
 return (f,t)=>{
  if(last===f+';'+t)return;last=f+';'+t;
  wallFits.forEach(({x,z,d},i)=>{
   const a=d>0?Math.PI:0;
   footrest(footArm.makeRotationY(a).setPosition(x-d*(g?.004:.026),0,z),g,f);setArms(i,footArm);setPlates(i,footPlate);
   turn.makeRotationY(a).setPosition(x+d*.081,.771,z).multiply(rot.makeRotationZ(-t*Math.PI*.5));setTables(i,turn);
  });
  for(const o of list)o.instanceMatrix.needsUpdate=true;
 };
}
export function buildSeats(ctx){
 const {s,inside,mat}=ctx,chairs=[],special=[],arms=[];
 for(let row=1;row<=s.rows;row++)for(const d of [-1,1]){
  const single=s.no===2&&row===1&&d===1;
  const c={row,x:s.row1-(row-1)*s.pitch,z:d*(single?1.022:.777),single,rows:s.rows,reverseAbutsFixed:s.no===2&&row===2&&d===1};
  (single?special:chairs).push(c);
  if(s.green)for(const arm of single?[1]:[-1,1])arms.push({...c,arm});
  if(s.no===2&&row===2&&d===1)arms.push({...c,aux:true,arm:-1});
 }
 const levels=[true,false].map(fine=>{
  const group0=group(inside,'seats-'+(fine?'detail':'silhouette')),updates=[bank(chairs,group0,mat,s.green,false,fine)];
  if(special.length)updates.push(bank(special,group0,mat,s.green,true,fine));
  if(fine&&arms.length)updates.push(armTray(group0,mat,s.green,arms));
  return {node:group0,updates};
 });
 const moveWalls=wallEquipment(ctx,s.green);
 const ALL=(1<<s.rows)-1, cameraLocal=new T.Vector3();
 let hiMask=ALL;
 const detail={near:s.rows,far:0,rows:s.rows,mask:ALL,hardware:'shared instanced seat banks'};
 return {rows:[...chairs,...special],count:chairs.length*2+special.length,levels,detail,update(motion,lod,next={}){
  if(lod===0&&(next.seatAdaptive!==false)&&ctx.camera&&!next.forceDetail&&!next.exportAll&&next.quality!=='ultra'){
   // Only the complete distant rows are substituted. Individual mechanisms of
   // the nearest seat pairs stay intact. A Schmitt band avoids toggling rows
   // on/off for small camera movements; no hidden geometry is still submitted.
   const eye=inside.worldToLocal(cameraLocal.copy(ctx.camera.position)),x=eye.x,
     perp=Math.hypot(Math.max(0,Math.abs(eye.z)-1.24),Math.max(0,Math.abs(eye.y-.72)-.68));
   const f=Math.max(.85,Math.min(2,.66/Math.tan((ctx.camera.fov||60)*Math.PI/360))),
     R=(next.quality==='low'?4.8:next.quality==='high'?8.9:6.8)*f;
   for(let i=0;i<s.rows;i++){
    const t=1<<i,dx=s.row1-i*s.pitch-x,dist=dx*dx+perp*perp,limit=R+(hiMask&t?.7:-.62);
    if(dist<limit*limit)hiMask|=t;else hiMask&=~t;
   }
  }else hiMask=lod===0?ALL:0;
  const near=hiMask,far=ALL^near;
  if(lod===0)moveWalls(step(motion.footrest??(Number(next.footrest)||0)),step(motion.table??0));
  detail.mask=near;detail.near=0;
  for(let i=0;i<s.rows;i++)detail.near+=Boolean(near&(1<<i));
  detail.far=s.rows-detail.near;
  for(let i=0;i<2;i++){
   const l=levels[i],mask=i?far:near;l.node.visible=mask!==0;
   if(l.node.visible)for(const move of l.updates)move(motion.rotate??0,motion.table??0,motion.recline??0,mask,step(motion.footrest??(Number(next.footrest)||0)))
  }
 }}
}
