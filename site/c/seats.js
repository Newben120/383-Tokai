import * as T from 'three';
import {FIT,DEEP} from './parts.js';
import {Batch,group} from './mesh.js';
import {FABRIC} from './finish.js';
const memo=new WeakMap();
const lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/** Monotone table lookup, smooth through its stations. */
function curve(rows,k){return y=>{let j=1;while(j<rows.length-1&&y>rows[j][0])j++;const a=rows[j-1],b=rows[j],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),h=b[0]-a[0],
 slope=i=>i<=0||i>=rows.length-1?0:(rows[i+1][k]-rows[i-1][k])/(rows[i+1][0]-rows[i-1][0]),t2=t*t,t3=t2*t;
 return (2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*slope(j-1)+(3*t2-2*t3)*b[k]+(t3-t2)*h*slope(j);}}
/* Upholstered back, in the frame of the recliner (y along the back, +x to the sitter): [y, front, rear, half width, side bolster].
 * Ordinary: head pad set off by a crease right under the hem of its cover, a cross seam at the lumbar bulge. Green: wings at head
 * height that nearly meet over a narrower body. Heights read off Commons 73 and 72 with the back's own scale laid over them. */
const BACK={
 ordinary:[[-.02,.040,-.055,.186,0],[.015,.072,-.070,.206,.006],[.09,.088,-.086,.2085,.012],[.17,.091,-.090,.2045,.015],[.26,.088,-.090,.2030,.014],[.338,.080,-.090,.2045,.013],[.44,.063,-.090,.2055,.010],[.500,.057,-.090,.2065,.010],[.543,.058,-.090,.2085,.011],[.575,.069,-.088,.2095,.013],[.62,.073,-.084,.2030,.012],[.665,.063,-.078,.1910,.007],[.70,.046,-.070,.1785,.003],[.715,.033,-.062,.1690,0],[.727,.008,-.044,.1560,0]],
 green:[[-.02,.038,-.052,.168,0],[.02,.078,-.072,.192,.008],[.10,.098,-.072,.1990,.014],[.20,.102,-.072,.1985,.018],[.33,.084,-.071,.1960,.020],[.43,.074,-.071,.1970,.028],[.49,.076,-.071,.2050,.044],[.545,.080,-.071,.2230,.064],[.60,.080,-.074,.2350,.077],[.655,.074,-.081,.2365,.072],[.70,.054,-.080,.2235,.044],[.725,.034,-.074,.2050,.016],[.746,.002,-.056,.172,0]]};
const SEAM={ordinary:{waist:.338,crease:.543,flute:.285,side:.80,edge:.030},green:{waist:.240,crease:null,flute:null,side:.70}};
// The head of the back stands proud of the recess in which the table lies: it begins just above the board (383_4, 16, 42).
const HOOD={ordinary:[.606,.618,.014],green:[.600,.612,.016]};
function sculpt(kind){const [h0,h1,h2]=HOOD[kind];const R=BACK[kind],f=[1,2,3,4].map(k=>curve(R,k)),S=SEAM[kind],top=R.at(-1)[0];
 const groove=(d,w)=>Math.max(0,1-Math.abs(d)/w);
 return {top,half:f[2],rear:y=>f[1](y)-h2*ease(h0,h1,y),
  front(y,s,fine=true){const a=Math.abs(s),hw=f[2](y),r=Math.min(S.edge??.045,hw*.3),e=a*hw-(hw-r);let x=f[0](y)+f[3](y)*ease(.50,.90,a),dark=1;
   if(e>0)x-=(r-Math.sqrt(Math.max(0,r*r-e*e)));
   if(fine){
    const g=[groove(a-S.side,.045)*(S.crease?.34:y<.5?1:.35),S.flute&&y<S.crease?groove(a-S.flute,.05):0,a<.98?groove(y-S.waist,.011)*(S.crease||a<S.side?1:0):0,S.crease?groove(y-S.crease,.011):0].reduce((p,q)=>Math.max(p,q),0);
    // Between the seams the padding stands a few millimetres proud.
    const pillow=S.flute&&y<S.crease?.0035*Math.cos(Math.PI*(a<S.flute?a/S.flute/2:(a-(S.flute+S.side)/2)/(S.side-S.flute))):.002;
    x+=pillow-.0085*g;dark=1-.34*g;
   }
   return [x,dark];}};}
const SHAPES={ordinary:sculpt('ordinary'),green:sculpt('green')};
const GRID=(g,fine)=>{const S=SEAM[g?'green':'ordinary'],top=SHAPES[g?'green':'ordinary'].top;return {
 half:fine?(g?[0,.36,.62,S.side-.045,S.side,S.side+.045,.88,.95,.99,1]:[0,.14,S.flute-.05,S.flute,S.flute+.05,.56,S.side-.045,S.side,S.side+.045,.90,.96,1]):[0,.45,.82,1],
 ys:fine?[-.02,.008,.07,.14,...(g?[]:[.24]),S.waist-.011,S.waist,S.waist+.011,...(g?[.33,.41,.46,.50,.545]:[.44,S.crease-.012,S.crease,S.crease+.012]),...HOOD[g?'green':'ordinary'].slice(0,2),.645,.685,g?.72:.712,top]:[-.02,.10,.30,.47,.555,.655,top]};};
function upholster(b,g,z,fine){
 const P=SHAPES[g?'green':'ordinary'],uv=FABRIC[+g],{half,ys}=GRID(g,fine),cols=[...half.slice(1).reverse().map(s=>-s),...half],rear=fine?(g?[1,.955,.87,-.87,-.955,-1]:[1,.95,.885,.80,-.80,-.885,-.95,-1]):[1,-1],[h0,h1]=HOOD[g?'green':'ordinary'];
 b.skin('fabric'+Number(g),g?0xe2e0dc:0xf4f8f2,ys.map(y=>{const hw=P.half(y),k=P.rear(y),low=ease(-.03,.16,y)*.34+.66;
  return [...cols.map(s=>{const [x,d]=P.front(y,s,fine),a=Math.abs(s);return [x,y,z+s*hw,d*low*(a>.95?.86:1)]}),...rear.map(s=>{const a=Math.abs(s),open=1-ease(h0,h1,y),hr=g?Math.max(hw,lerp(hw,.2255,ease(.14,.24,y)*(1-ease(.66,.70,y)))):hw;
    // Rolls either side of the recess; the recess itself lies in shade.
    const out=a>.99?(g?.030:.026):a>.9?lerp(g?.006:.002,g?-.021:-.012,open):a>.88?lerp(0,-.016,open):0;
    return [k+out,y,z+s*hr*(a>.99?1:.985),low*(a>.99?.80:lerp(.86,a<.88&&a>.79?(g?.66:.60):.86,open)*(a<.88&&Math.abs(y-h0)<.002?.55:1))]})];}),{uv});
}
/** Front of the pad as it is actually faceted, at height y and z off its centre. */
function facet(g,fine,y,q){const P=SHAPES[g?'green':'ordinary'],{half,ys}=GRID(g,fine),a=Math.abs(q);let j=1;while(j<ys.length-1&&y>ys[j])j++;
 const row=Y=>{const hw=P.half(Y);let k=1;while(k<half.length-1&&a>half[k]*hw)k++;const p=half[k-1]*hw,r=half[k]*hw,t=Math.max(0,Math.min(1,(a-p)/(r-p)));return lerp(P.front(Y,half[k-1],fine)[0],P.front(Y,half[k],fine)[0],t);};
 return lerp(row(ys[j-1]),row(ys[j]),Math.max(0,Math.min(1,(y-ys[j-1])/(ys[j]-ys[j-1]))));}
/** Loose cover: over the crest, long in front, a short return behind. Follows the sculpted pad with a little air at its hem. */
function antimacassar(b,g,z,fine){
 const P=SHAPES[g?'green':'ordinary'],h=P.top,w=g?.2875:.268,drop=g?.255:.181,rearDrop=g?.013:.062,half=fine?[0,.18,.36,.53,.68,.79,.87,.92,.955,.98,1]:[0,1],U=[...half.slice(1).reverse().map(q=>-q),...half],hand=z<0?-1:1,{ys}=GRID(g,fine),f0=P.front(h,0,fine)[0],r0=P.rear(h);
 // Rows shared with the pad below, so that a facet never shows through; the hem hangs free.
 const path=[['f',h-drop],...(fine?[['f',h-drop+.012]]:[]),...ys.filter(y=>y>h-drop+.020&&y<h-.001).map(y=>['f',y]),['t',f0+.003],['t',r0-.003],...(fine?(g?[['b',h-rearDrop*.5]]:[['b',.712],['b',.685]]):[]),['b',h-rearDrop]],level=fine?ys.at(-2):ys.at(-2);
 const rings=path.map(([side,q],i)=>U.map(u=>{
  const a=Math.abs(u),e=Math.min(1,Math.max(0,(a-.85)/.15)),wave=Math.sin(u*4.1+hand*.8)*.5+Math.sin(u*8.3-hand)*.3+.25*Math.max(0,Math.sin(u*13+hand*2)),free=side==='f'?Math.max(0,(h-q)/drop):0,o=u*w/2*(1-.02*free),dent=side==='f'&&fine?Math.exp(-(((a-.42)/.20)**2)-(((free-.20)/.13)**2))+.7*Math.exp(-(((u*hand-.12+free*.5)/.10)**2)-(((free-.42)/.25)**2)):0;
  if(side==='t')return [q,h+.005,z+o,.99];
  if(side==='f')return [facet(g,fine,q,o)+.0045+(fine?free*free*(.006+.010*wave)+.0035*Math.max(0,Math.sin(free*7+u*2.4+hand))*free-.0022*dent:0),q+(fine&&i<2?(i?.75:1)*.020*(1-Math.sqrt(1-e*e))+.0040*wave:0),z+o,(fine&&i===1||a===.955?.93:1)-.11*Math.max(0,wave)*free-.085*dent];
  const c=e*e,up=i===path.length-1;return [P.rear(q)-.005+.004*c,q+(up?.8*rearDrop*c:0),z+o*(1-(up?.03:.012)*c),.97-.05*Math.max(0,wave)];}));
 b.skin('cover',g?0xf1f0ea:0xe4e2dd,rings,{closed:false,uv:7,flip:true});
}
/** Cushion: rings across the seat, run from the rear edge over the rolled front. */
function cushion(b,g,z,fine,W){
 const uv=FABRIC[+g],flute=.062,side=W*.5-.045,cross=g?.135:.095,hw=W/2-.003;
 const stations=fine?[-.175,-.10,0,...(g?[.06]:[]),cross-.014,cross,cross+.014,.20,.255,.285,.300,.297]:[-.175,.05,.24,.300];
 const half=fine?(g?[0,.06,.12,side-.014,side,side+.014,hw-.012,hw]:[0,flute-.012,flute,flute+.012,.125,side,side+.02,hw-.010,hw]):[0,side,hw],zs=[...half.slice(1).reverse().map(q=>-q),...half];
 b.skin('fabric'+Number(g),g?0xe2e0dc:0xf4f8f2,stations.map((x,i)=>{
  const front=ease(.20,.302,x),crown=(g?.452:.452)+.010*ease(-.15,.16,x)-.052*front*front,low=g?0:.052,base=low+(fine&&i===stations.length-1?.300:lerp(.300,.262,ease(-.1,.2,x))),y0=crown-(i===stations.length-1?.045:0),dark=lerp(.62,1,ease(-.16,-.02,x))*(i===stations.length-1?.84:1);
  const top=zs.map(q=>{const a=Math.abs(q),r=.030,e=a-(hw-r);let y=y0+(g?.014*ease(.10,.19,a)*(1-front):.007*ease(.12,.19,a)),d=1;
   if(e>0)y-=r-Math.sqrt(Math.max(0,r*r-e*e));
   if(fine){const gr=Math.max(Math.max(0,1-Math.abs(x-cross)/.013)*(a<side?1:0),g?Math.max(0,1-Math.abs(a-side)/.013)*(x<cross+.02?1:.3):Math.max(0,1-Math.abs(a-flute)/.011),0);y+=.003-.0085*gr;d-=.34*gr;}
   return [x,y,z+q,dark*d*(e>.8*r?.82:1)];});
  return [...top,[x,base,z+hw,.55],[x,base-.006,z+hw-.03,.45],[x,base-.006,z-hw+.03,.45],[x,base,z-hw,.55]];}),{uv,cross:zs.length>>1});
}
/* Side of the ordinary seat, from 383_41 and 42 (camera solved on the wall and window): a slim arm on a pivot at its rear that
 * deepens towards the front, and a shell apart from it. The shell comes down behind the cushion as a broad post and runs forward,
 * rising a little, along the lower third of the cushion to a rounded nose; its foot stays clear of the pedestal. */
const ARM=[[-.170,.540],[-.184,.552],[-.187,.570],[-.180,.590],[-.160,.603],[.188,.606],[.1965,.600],[.1965,.535],[.190,.5205],[.176,.5165],[.118,.5170],[.092,.5235],[.052,.541],[.022,.546],[-.10,.541]];
const CAPLINE=[[-.1865,.578],[-.1800,.5955],[-.1640,.6080],[-.1250,.6140],[.0180,.6165],[.1120,.6165]];
const STEEL=[[.1135,.6172,.80],[.150,.6172,.88],[.1850,.6170,.92],[.1935,.6145,1.0],[.1978,.6080,.62],[.1985,.6000,.36],[.1985,.575,.20],[.1985,.548,.24],[.1982,.5280,.46],[.1950,.5200,.30],[.1850,.5150,.15]];
const SHELL=[[-.214,.530],[-.211,.546],[-.150,.548],[-.074,.541],[-.064,.528],[-.057,.470],[-.047,.418],[-.031,.385],[-.004,.370],[.060,.368],[.150,.379],[.232,.396],[.252,.394],[.262,.381],[.262,.360],[.250,.344],[.180,.322],[.080,.305],[-.02,.298],[-.122,.297],[-.146,.305],[-.160,.325],[-.180,.400],[-.202,.480]];
const EDGE=[[-.0635,.528,.8],[-.0565,.470,.85],[-.0465,.418,.95],[-.0305,.3855,1.1],[-.0035,.3705,1.25],[.060,.3685,1.2],[.150,.3795,1.1],[.232,.3965,1.1],[.2525,.3942,1],[.2625,.381,.8]];
/* Green (383_4, 7, 24 and Commons 72): a boxed arm with a framed field of moquette, a pad lying on it, polished steel over its
 * front corner, a ledge, and under that a plain skirt that narrows downwards. */
const CHEEK=[[-.205,.494],[-.205,.570],[-.194,.582],[.228,.588],[.242,.580],[.246,.568],[.246,.492],[.238,.482],[-.196,.482]],
 FIELD=[[-.184,.504],[-.184,.560],[-.176,.568],[.214,.573],[.224,.565],[.224,.504],[.216,.497],[-.176,.497]],
 SKIRT=[[-.196,.477],[.236,.477],[.228,.420],[.200,.330],[.176,.278],[.154,.264],[-.124,.264],[-.150,.280],[-.176,.350]],
 CORNER=[[.166,.5975,.82],[.205,.5975,.88],[.2330,.5968,.95],[.2435,.5920,1.0],[.2488,.5820,.66],[.2500,.5700,.38],[.2500,.5400,.21],[.2500,.5080,.24],[.2500,.4880,.50],[.2470,.4780,.35]];
/** Sheet metal bent along a side profile [x, y, shade] and wrapped a little round both flanks; polished steel mirrors light and
 * dark in bands along its length, which the shades stand for. */
function strap(b,key,c,line,z,w,t=.0035){const N=line.length,n=line.map((p,i)=>{const a=line[Math.max(0,i-1)],e=line[Math.min(N-1,i+1)],x=e[0]-a[0],y=e[1]-a[1],l=Math.hypot(x,y)||1;return [-y/l,x/l]});
 const h=w/2,sec=[[-t,-h],[-.0022,-h],[0,-h+.0022],[0,-h+.008],[0,h-.008],[0,h-.0022],[-.0022,h],[-t,h]];
 b.skin(key,c,line.map((p,i)=>sec.map(([o,q],k)=>[p[0]+n[i][0]*o,p[1]+n[i][1]*o,z+q,(p[2]??1)*(k===2||k===5?1.12:k<2||k>5?.7:1)])),{closed:true});}
const inset=(path,cx,cy,k)=>path.map(([x,y])=>[cx+(x-cx)*k,cy+(y-cy)*k]);
/** Ordinary: a fine slack net under an elastic cord. Green: a cloth bag with a hemmed window of net low down (383_10, 37). */
function pocket(b,seat,z,g){
 const w=g?.113:.142,top=g?.062:.295,base=g?-.012:.108,K=g?9:13,run=g?.045:.088,bow=g?.004:.014,x0=g?-.0985:-.0935;
 const sag=q=>(g?0:.006)*(1-(q/w)**2),at=(q,y,o=0)=>[x0-bow*Math.sin(Math.PI*Math.min(1,(y-base)/(top-base)))*(1-.5*(q/w)**2)-o,y-sag(q)*(y-base)/(top-base),z+q];
 if(g){
  // Moquette bag tied to the stays by its upper corners, so that its mouth hangs open between them; a net let into its foot (383_4, 16).
  const W=.143,bag=[-.042,-.012,.025,.062,.105,.145,.185,.216].map((y,i)=>[-1,-.94,-.7,-.35,0,.35,.7,.94,1].map(u=>{const v=(y+.042)/.258,m=(1-Math.abs(u)**2.2),droop=.046*m*v**2.5,wave=.0022*Math.sin(u*11+y*30)*v;return [-.0865-.0110*Math.sin(Math.PI*Math.min(1,v*1.05))*(1-Math.abs(u)**4)-.007*m*v**3-wave,y-droop,z+u*W*(1+.03*(1-v)),(i===7?1.06:1)-.10*Math.abs(Math.sin(u*7+y*22))*v-(Math.abs(u)>.93?.10:0)];}));
  b.skin(seat,0xf2f0ec,bag,{closed:false,uv:FABRIC[1],flip:false});
  b.pipe(seat,0xffffff,bag.at(-1).map(p=>[p[0]-.001,p[1],p[2]]),.0040,5,{uv:FABRIC[1]});
  // Dark mouth above the hem.
  b.skin('base',0x18202b,[0,1].map(j=>bag.at(-1).map(p=>[-.0815,p[1]+j*.030*(1-Math.abs((p[2]-z)/W)**3),p[2],j?1.9:1])),{closed:false,flip:false});
  b.plate('base',0x1d2530,-.0995,(top+base)/2,z,w*2+.004,top-base+.004,.0016,.006,[0,-Math.PI/2,0],{n:1,back:false});
  b.bezel(seat,0xc6c6c6,-.0998,(top+base)/2,z,w*2+.018,top-base+.018,.009,[[0,0],[.001,.0030],[.007,.0030],[.009,.001]],[0,-Math.PI/2,0],{n:1,uv:FABRIC[1]});
 }
 // Ordinary: the moquette seen through a fine black mesh, the coarse cords over it (383_33, 42).
 else b.skin(seat,0x8b8a88,[base,.140,.170,.2015,.235,.265,top].map(y=>[-1,-.66,-.33,0,.33,.66,1].map(u=>{const p=at(u*w,y,0);return [p[0]+.0020,p[1],p[2]];})),{closed:false,uv:FABRIC[0],flip:false});
 for(let j=0;j<=K;j++)for(const dir of [-1,1]){
  let q0=-w+j*2*w/K,q1=q0+dir*run*(top-base)/.15,y0=base,y1=top;if(Math.abs(q1)>w){const lim=q1<0?-w:w;y1=base+(top-base)*(lim-q0)/(q1-q0);q1=lim}
  if(y1<=y0+.008)continue;const t=g?.0007:.0010;
  const m=(u,o)=>at(lerp(q0,q1,u)+o,lerp(y0,y1,u),g?.0030:.0012);
  const thin=!g&&dir*Math.sign(z)>0?.55:1;for(const [a,e] of g?[[0,.5],[.5,1]]:[[0,.25],[.25,.5],[.5,.75],[.75,1]])b.quad('base',g?0x8f958c:thin<1?0x54564f:0x7d7f77,m(a,-t*thin),m(a,t*thin),m(e,t*thin),m(e,-t*thin));
 }
 if(!g){const n=6,q=i=>-w+2*w*i/n;b.pipe('base',0x2c2f2e,Array.from({length:n+1},(_,i)=>at(q(i),top,.001)),.0032,5);b.pipe('base',0x2c2f2e,[at(-w,base,.001),at(w,base,.001)],.0022,4);}
}
function handle(b,z,outer){
 // One moulded loop set over the outer shoulder: two bars side by side, their foot a solid plate.
 const path=[[.2155,.575],[.2150,.688],[.2075,.727],[.1860,.7465],[.1340,.7510]],row=x=>path.map(([q,y])=>[x,y,z+outer*q]);
 b.pipe('gloss',HANDLE,[...row(.022),...row(-.050).reverse()],[.0085,.0095],8,{closed:true,bend:.026,steps:4});
 b.plate('gloss',HANDLE,-.014,.562,z+outer*.2115,.088,.082,.018,.026,[0,outer>0?0:Math.PI,0],{n:3,bevel:.005});
}
const PLASTIC=0x4b4e50,CHEEKS=0x47494b,CAP=0x737b79,DARK=0x3f4245,SLATE=0x46505f,SHADE=0x4b515b,HANDLE=0x737771,STEELS=0xb5b2a8;
/** Across the car: middle of a pair from the centre line, half the spacing of its two seats, and its arms from its own middle.
 * The outer faces of the aisle arms lie .27 m (ordinary) and .23 m (Green) from the centre line in Commons 73 and 72. */
export const SEAT={ordinary:{z:.772,half:.230,arm:.474},green:{z:.740,half:.240,arm:.479},single:{z:1.022,arm:.236}};
/** The ordinary seat stands this much lower on its pedestal than first drawn (Commons 11 and 73 against window and waist). */
export const DROP=.055;
// Ordinary back, read off 383_33 with the width of the cover as the scale: the board ends .06 m under the hem and is
// .234 m high, its lowest .06 m narrower and hung .05 m below the ends of its stays; the pocket opens at .295 m.
// Green, read off 383_16 with the solved camera: the board all but spans the seat, .25 m high, its top just under the hood;
// the stays run up from the base rail inside the recess and end in slots in its lower edge.
const STAY=[{length:.380,lean:.715,base:.045},{length:.414,lean:.86,base:-.020}];
/** Reversible foot rest of the Green car, from its axle: painted cranks, a tube between them, a ribbed step on the left one, and a board with carpet on one face and moquette on the other (383_10, 11). */
function reversible(links,pad,z){
 const armX=-.202,armY=-.137,paint=0x66717d;
 for(const d of [-1,1]){const zz=z+d*.147;
  links.prism('gloss',paint,[[.010,.018],[-.014,.022],[-.050,-.010],[armX-.013,armY+.014],[armX-.020,armY-.004],[armX-.009,armY-.018],[armX+.012,armY-.017],[-.040,-.036],[.012,-.013]],zz,.012,{bevel:.002});
  links.rod('metal',0xa9aba3,armX,armY,zz-.014,armX,armY,zz+.014,.017,14);
  pad.box('gloss',paint,0,0,z+d*.147,.222,.031,.012);}
 links.rod('gloss',paint,-.052,-.018,z-.145,-.052,-.018,z+.145,.0095,10);links.rod('metal',0x6d7477,0,0,z-.16,0,0,z+.16,.013,8);
 links.prism('gloss',paint,[[-.004,.016],[-.060,.026],[-.110,.040],[-.118,.032],[-.112,.022],[-.060,.004],[-.012,-.010]],z-.147,.013,{bevel:.0015});
 for(let i=0;i<5;i++)links.box('base',0x8f959a,-.084-i*.0085,.0365+i*.0022,z-.147,.0050,.010,.046,0,0,-.25);
 pad.plate('gloss',0x7b858f,0,0,z,.212,.290,.026,.012,[-Math.PI/2,0,0],{n:2});for(const e of [-1,1])pad.box('metal',0xc2c5c2,e*.1035,0,z,.011,.029,.286);
 pad.box('floor1',0xffffff,0,.0145,z,.194,.005,.276);pad.box('fabric1',0xffffff,0,-.0145,z,.194,.005,.276);
}
function outlines(mat,green,single,fine,aux=false) {
 let store=memo.get(mat);
 if(!store)memo.set(mat,store=new Map());
 const key=[green,single,fine,aux].join('.');
 if(store.has(key))return store.get(key);
 const frame=new Batch(mat),rest=new Batch(mat),tray=new Batch(mat),stay=new Batch(mat),leg=new Batch(mat),links=new Batch(mat),pad=new Batch(mat);
 const g=green,seat='fabric'+Number(g),centers=single?[0]:g?[-SEAT.green.half,SEAT.green.half]:[-SEAT.ordinary.half,SEAT.ordinary.half],zw=single?SEAT.single.arm:SEAT[g?'green':'ordinary'].arm,W=single?.424:g?.431:.428;
 // Pedestal: a dark box set back from both ends, with the turning pedal on the aisle side.
 const cut=g?0:DROP;leg.box('base',g?SHADE:0x34383a,.012,.118-cut/2,0,.292,.196-cut,single?.27:.70);
 if(g&&fine)for(const e of [-1,1])leg.face('punched',0x8d93a0,.012+e*.1468,.118,0,.665,.158,e,0,[0,0,8,2]);
 if(fine){
  leg.box('base',0x2f3233,.012,.012,0,.33,.022,single?.31:.75);
  leg.box('metal',0x7d7f7c,.012,.221-cut,0,.24,.014,single?.24:.62);
  for(const d of single?[-1]:[-1,1]){const z=d*(single?.135:.35);
   leg.plate('base',0x23282c,.075,.075,z+d*.001,.058,.05,.004,.006,[0,d>0?0:Math.PI,0],{n:1,back:false});
   if(g||single)leg.pipe('base',0x4c4f4f,[[.075,.074,z],[.075,.070,z+d*.030]],.006,6);
   else leg.pipe('base',0x4c4f4f,[[.105,.135,z-d*.01],[.105,.135,z+d*.055],[.100,.128,z+d*.075]],.007,6);
   leg.plate('metal',0x555856,g||single?.075:.100,g||single?.068:.122,z+d*(g||single?.034:.088),.046,.040,.006,.006,[-Math.PI*.44,0,0],{n:1});}
  if(!g)for(const e of [-1,1])leg.pipe('metal',0xa6a9a6,[[.012+e*.140,.158,-.115],[.012+e*.215,.158,-.115],[.012+e*.215,.158,.115],[.012+e*.140,.158,.115]],.0042,6,{bend:.018});
  const shadowHalf=single?.285:.505;
  leg.quad('ao',0xffffff,[-.545,.001,-shadowHalf],[-.545,.001,shadowHalf],[.545,.001,shadowHalf],[.545,.001,-shadowHalf]);
 }
 // Swivelling frame, arms.
 frame.box('base',0x33373a,.045,g?.262:.306,0,.42,g?.050:.060,zw*1.80);if(!g)frame.box('base',0x2b2e31,.012,.258,0,.22,.050,zw*1.0);
 // Green: a broad rail across the foot of both backs, slotted for the arms of the foot rests.
 if(g){frame.plate('base',SHADE,-.2015,.253,0,.955,.104,.020,.012,[0,-Math.PI/2,0],{n:2});if(fine)for(const c of centers)for(const d of [-1,1])frame.box('base',0x24272c,-.2120,.222,c+d*.147,.0025,.042,.018);}
 for(const d of [-1,1]){
  const z=d*zw;
  if(aux&&d<0){
   // Tall box in place of one arm: painted shell, cloth inside, blue lid on top, release knob, white hinge at the front.
   const lid=0x2b3342;if(!fine){frame.box('base',SHADE,.02,.455,z,.47,.300,.056);frame.box('base',lid,.0,.612,z,.44,.030,.060);continue;}
   frame.prism('base',SHADE,[[-.212,.300],[-.212,.585],[-.200,.598],[.246,.598],[.258,.586],[.258,.330],[.236,.300]],z,.052,{bevel:.005});
   frame.prism('fabric0',0xe4dcc0,[[-.190,.360],[-.190,.575],[-.180,.583],[.225,.583],[.235,.573],[.235,.360]],z-d*.0275,.004,{bevel:.0015,uv:FABRIC[0]*1.7,plain:-d});
   frame.round('gloss',lid,-.004,.611,z,.430,.030,.062,.012,3);frame.round('gloss',0xcfd0c8,.2335,.606,z,.036,.016,.050,.007,3);frame.rod('metal',0x9fa19b,.2335,.6145,z-.018,.2335,.6145,z+.018,.0042,10);
   frame.rod('base',0x17191b,.206,.548,z-d*.029,.206,.548,z-d*.045,.0105,12);continue;
  }
  if(!fine){if(g){frame.box('base',SLATE,.0,.598,z,.42,.030,.054);frame.box('base',SHADE,.02,.534,z,.45,.100,.050);frame.box('base',SHADE,.015,.370,z,.37,.215,.040);}
   else{frame.box('base',CAP,.005,.608,z,.375,.018,.052);frame.box('base',CHEEKS,.010,.566,z,.370,.066,.048);frame.box('base',PLASTIC,-.130,.420,z,.150,.245,.036);frame.box('base',PLASTIC,.100,.350,z,.320,.055,.036);}continue;}
  if(g){
   frame.prism('base',SHADE,CHEEK,z,.050,{bevel:.005});
   for(const e of [-1,1]){frame.prism('base',0x3f454f,FIELD.map(([x,y])=>[x+(x>0?.005:-.005),y+(y>.53?.005:-.005)]),z+e*.0250,.0022,{bevel:.0008,plain:e});frame.prism(seat,0xdcdcd8,FIELD,z+e*.0258,.0036,{bevel:.0015,uv:FABRIC[1],plain:e});}
   frame.box('base',0x5d636c,.020,.479,z,.438,.007,.0535);
   frame.prism('base',SHADE,SKIRT,z,.044,{bevel:.005});
   frame.round('gloss',SLATE,-.008,.5985,z,.375,.030,.058,.016,4);
   strap(frame,'metal',STEELS,CORNER,z,.0575);
   frame.box('metal',0xa29f92,.186,.5990,z,.012,.005,.036);
  }else{
   frame.prism('base',PLASTIC,SHELL,z,.036,{bevel:.006});strap(frame,'gloss',0x5c5f5f,EDGE,z,.0335,.003);
   frame.prism('base',CHEEKS,ARM,z,.0495,{bevel:.004});strap(frame,'gloss',CAP,CAPLINE,z,.0560,.0095);
   strap(frame,'metal',STEELS,STEEL,z,.0560);
   for(const e of [-1,1]){frame.rod('base',0x33373a,-.156,.5665,z+e*.0245,-.156,.5665,z+e*.0258,.0150,16);frame.rod('metal',0x8f9290,-.156,.5665,z+e*.0250,-.156,.5665,z+e*.0275,.0098,14);}
   // Recliner button on the inner flank.
   frame.rod('base',0x1c1e20,.158,.5520,z-d*.0245,.158,.5520,z-d*.0350,.0105,12);
  }
 }
 if(!single){
  // Slim shared arm, hinged between the backs.
  if(g&&fine){frame.prism(seat,0xe6e6e2,[[-.16,.565],[.17,.572],[.20,.555],[.198,.520],[.172,.505],[-.10,.498],[-.16,.510]],0,.046,{bevel:.006,uv:FABRIC[1]});frame.round('gloss',SLATE,.018,.580,0,.39,.026,.052,.020,3);}
  else frame.round('base',g?SLATE:0x474b4b,.006,g?.572:.552,0,.35,.042,.042,.012,fine?3:1);
  if(fine)frame.box('base',0x2f3335,-.13,g?.49:.47,0,.06,.12,.030);
 }
 if(single&&fine){
  // Accessible place: lashing cord and its two clips, pictogram; towards the aisle when the seat faces away from the wall (383_41, 42).
  const z=zw+.018;
  frame.pipe('cover',0xd3c79b,[[-.150,.442,z+.012],[-.112,.428,z+.014],[-.020,.374,z+.014],[.088,.342,z+.012]],.0046,6,{bend:.05});
  frame.pipe('cover',0xc9cbc4,[[-.150,.442,z+.012],[-.168,.415,z+.014],[-.172,.350,z+.014],[-.178,.262,z+.012]],.0052,6,{bend:.02});
  frame.pipe('cover',0xd3c79b,[[-.178,.262,z+.012],[-.120,.222,z+.018],[-.010,.186,z+.020],[.054,.194,z+.018],[.090,.262,z+.014],[.098,.338,z+.012]],.0046,6,{bend:.05});
  for(const [x,y] of [[-.152,.450],[.096,.350]]){frame.plate('metal',0xb9bcb8,x,y,z+.0015,.036,.017,.003,.002,[0,0,0],{n:1,back:false});frame.rod('metal',0xb9bcb8,x,y-.006,z+.002,x,y-.006,z+.017,.0048,8);}
  frame.tag('wheelchairSeat',-.140,.492,z+.0010,.074,.074,0,1);
 }
 for(const z of centers) {
  const outer=single?1:Math.sign(z);
  cushion(frame,g,z,fine,W);
  upholster(rest,g,z,fine);
  antimacassar(rest,g,z,fine);
  const h=SHAPES[g?'green':'ordinary'].top;
  // Foot rests hang on the rear of the seat frame: a sprung bar in the ordinary cars, a two-faced board in the Green car.
  if(g){
   if(fine)reversible(links,pad,z);
   else pad.box('fabric1',0xb8b9b6,0,0,z,.211,.024,.291);
  }else{
   if(fine){
    for(const d of [-1,1]){const zz=z+d*.128;
     links.prism('base',0xa56a57,[[.022,.014],[-.004,.030],[-.118,.098],[-.134,.086],[-.120,.052],[-.060,-.006],[-.022,-.030],[.014,-.020]],zz,.010,{bevel:.002});}
    links.rod('metal',0x6d7477,0,0,z-.135,0,0,z+.135,.010,8);
    pad.plate('base',0x565242,0,0,z,.062,.272,.022,.010,[-Math.PI/2,0,0],{n:2,bevel:.005});
   }else pad.box('base',0x565242,0,0,z,.062,.022,.272);
  }
  // Table: board under a round latch, carried by two swinging stays.
  const tw=g?.442:.314,th=g?.250:.234,dn=g?.047:.051,L=STAY[+g].length,foot=STAY[+g].base,mid=th/2-dn;
  if(!fine){tray.box('base',0x747876,0,mid,z,.018,th,tw);
   if(g)rest.wire('base',PLASTIC,[[-.02,h-.01,z-.17],[-.02,h+.05,z-.14],[-.02,h+.05,z+.14],[-.02,h-.01,z+.17]],.012,4);
   else rest.wire('base',0x66706f,[[-.014,h+.018,z+outer*.16],[-.014,h-.01,z+outer*.215],[-.014,h-.24,z+outer*.224]],.016,4);
   continue;}
  if(g){
   tray.plate('base',0x6d716b,-.0045,mid,z,tw,th,.013,.016,[0,-Math.PI/2,0],{n:4});
   for(const d of [-1,1])tray.plate('base',0x23272b,-.0106,.006,z+d*.175,.019,.084,.0012,.004,[0,-Math.PI/2,0],{n:1,back:false});
   tray.plate('base',0xd6dacd,.0045,mid,z,tw-.004,th-.004,.009,.015,[0,Math.PI/2,0],{n:3});
  }else{
   tray.plate('base',0x696c66,-.0045,th-dn-.0865,z,tw,.173,.013,.015,[0,-Math.PI/2,0],{n:4});
   tray.plate('base',0x646761,-.0036,.020-dn+.030,z,.256,.100,.012,.006,[0,-Math.PI/2,0],{n:2});
   tray.plate('base',0x9d9e8c,.0045,th-dn-.0865,z,tw-.004,.169,.009,.014,[0,Math.PI/2,0],{n:4});
   tray.plate('base',0x9d9e8c,.0042,.020-dn+.030,z,.252,.096,.0086,.006,[0,Math.PI/2,0],{n:2});
  }
  tray.rod('base',g?0xc3c8ba:0x8b8c7b,.0088,th*.62,z+.105,.0094,th*.62,z+.105,.037,18);tray.rod('base',g?0xcdd2c4:0x969785,.0092,th*.62,z+.105,.0099,th*.62,z+.105,.032,18);
  tray.tag('order',-.0116,th-dn-(g?.054:.066),z-tw*.5+(g?.074:.076),.112,.057,-1,0);
  // Ordinary: the stays stand under the wide part of the board, close beside its narrow foot.
  for(const d of [-1,1]){const q=g?.175:.1425;
   if(g)stay.prism('base',0x3e4a57,[[-.010,-.012],[.009,-.010],[.007,L-.020],[.005,L+.002],[-.005,L+.005],[-.0125,L-.004],[-.0125,L-.020]],z+d*q,.012,{bevel:.002});
   else{const e=-.008;stay.prism('base',0x444545,[[-.010,-.012],[.010,-.010],[.011,L-.010+e],[.004,L+.012+e],[-.008,L+.010+e],[-.012,L-.012+e]],z+d*q,.013,{bevel:.003});stay.rod('metal',0x9b9e9b,0,L+e/2,z+d*(q-.013),0,L+e/2,z+d*(q+.007),.006,8);}}
  // Latch (Commons 12, 383_16, 33): a ring 67 mm across, its centre 13 mm above the edge of the board, which has a cup to match; an upright lever in it.
  {const top=foot+L-dn+th,R=.0290,c=.013,y=top+c,X=-.1082,q=Math.asin(c/R),ring=Array.from({length:15},(_,i)=>{const a=-q+(Math.PI+2*q)*i/14;return [X,y+R*Math.sin(a),z-R*Math.cos(a)];});
   rest.plate('base',0x4c4f49,-.0990,y,z,R*2,R*2,.0060,R-.001,[0,-Math.PI/2,0],{n:6,back:false});
   rest.pipe('gloss',0x70736c,ring,[.0045,.0046],8,{up:[1,0,0]});rest.plate('gloss',0x777a72,-.1128,y-.003,z,.0095,.047,.0065,.003,[0,-Math.PI/2,0],{n:2});
   const cup=[[0,.55],[.55,.62],[.82,.82],[.95,1.28],[1,1.02]].map(([k,v])=>Array.from({length:13},(_,i)=>{const a=q+(Math.PI-2*q)*i/12;return [-.0113,th-dn-.0004+k*Math.min(0,c-.0333*Math.sin(a)),z-k*.0333*Math.cos(a),v*(1-.10*Math.cos(a))];}));
   tray.skin('base',0x6d716b,cup,{closed:false,flip:true});}
  pocket(rest,seat,z,g);
  if(g){
   rest.pipe('gloss',0x68737a,[[.186,-.044],[.181,-.006],[.166,.032],[.147,.049],[.120,.0535],[0,.0545]].flatMap(([q,y],i,l)=>[[-(i<1?.022:i<2?.027:.032),h+y,z-q]]).concat([[.120,.0535],[.147,.049],[.166,.032],[.181,-.006],[.186,-.044]].map(([q,y],i)=>[-(i>3?.022:i>2?.027:.032),h+y,z+q])),[.0125,.0125],8,{bend:.02,steps:2,up:[1,0,0]});
   for(const q of [-1,1])rest.pipe('gloss',0x5f6a72,[[-.020,h-.050,z+q*.188],[-.024,h-.012,z+q*.1845],[-.029,h+.016,z+q*.174]],[.0165,.0165],8,{bend:.02,steps:2,up:[1,0,0]});
  }else for(const q of single?[-1,1]:[outer])handle(rest,z,q);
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
const step=x=>Math.max(0,Math.min(1,x));
/** Linkage and board of a foot rest from the frame of its seat. Green: turns over, carpet or cloth side up.
 * Ordinary: a sprung bar that lies under the back and is trodden down. */
function footrest(at,g,f){
 at.multiply(trans.makeTranslation(-.117,.263,0));if(!g)at.multiply(rot.makeRotationZ(1.18*f));
 footPlate.copy(at).multiply(trans.makeTranslation(g?-.202:-.126,g?-.137:.092,0)).multiply(rot.makeRotationZ(g?-.089+Math.PI*f:.87-1.75*f));
}
// The slide follows the larger upholstered crown into the cabin, then releases
// before the footboard crosses the aisle; it is a display cam, not a measured mechanism.
// The Green pair stands nearer to the aisle: across the car it draws back towards the wall instead.
const seatMotionShift=(a,g)=>(.006+.065*Math.cos(a)**10)*Math.sin(a)-(g?.044*Math.sin(a)**4+.031*Math.sin(2*a)**2:0);
function bank(rows,parent,mat,g,single,fine,aux=false) {
 const parts=outlines(mat,g,single,fine,aux),n=rows.length,id=(single?'accessible':aux?'pairbox':'pair')+(fine?'_hi':'_lo'),list=[];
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
   const {x,z,row,rows:count,hold}=rows[map[u]];
   if(changed)setLeg(u,trans.makeTranslation(x,0,z));
   const d=Math.sign(z),v=step(r*2-(row%2===1?0:1)),a=Math.PI*v*v*(3-2*v);
   const shift=single?.115*Math.sin(a):seatMotionShift(a,g);
   turn.makeRotationY(-d*a).setPosition(x,g?0:-DROP,z-d*shift);
   setFrame(u,turn);
   back.copy(turn).multiply(trans.makeTranslation(-.143,.433,0)).multiply(rot.makeRotationZ(phi));
   setBack(u,back);
   // The first row of either direction has a wall behind its back, and nobody to use the table there.
   // Behind the arm table of car 2 it stays folded: the two would share the same lap.
   const deploy=((r===0&&row===count)||(r===1&&row===1)||(hold&&r>.5))?0:t;
   // The stays swing out to 48 degrees while the board turns level at their ends (383_42, 43).
   stay.copy(back).multiply(trans.makeTranslation(-.101,STAY[+g].base,0)).multiply(rot.makeRotationZ((STAY[+g].lean-phi)*deploy));setStay(u,stay);
   tray.copy(stay).multiply(trans.makeTranslation(0,STAY[+g].length,0)).multiply(rot.makeRotationZ((Math.PI/2-STAY[+g].lean)*deploy));
   setTray(u,tray);
   // Keep all hinges above the floor. Green is a reversible board, not a height servo.
   // Standard simulates pressure applied to the sprung footboard; no lock-stop assumed.
   footrest(footArm.copy(turn),g,f);setLink(u,footArm);setPad(u,footPlate);
  }
  for(const m of list)m.instanceMatrix.needsUpdate=true;
 }
}

/** Tables that stand in the arms: both arms of every Green seat, and in car 2 one arm of the pair next to the accessible
 * place, which for that is a tall box with a blue lid; it is the window arm when the pair faces away from the wall (383_43, 44). Drawn as it lies ready in front of the arm; put away, it hangs
 * upright in the box. It rises, turns down and comes forward together: the way between is for show, not a measured hinge. */
const TABLE={l:.285,w:.212,front:.262};
function armTray(parent,mat,g,chairs) {
 const a=new Batch(mat),{l,w}=TABLE,x0=-.007,x1=x0+w,e=.012;
 // Light grey board with a raised rim, a cup ring near the arm and its far inner corner cut away.
 const top=[[x0+e,-.004],[x0,-.004-e],[x0,-l+e],[x0+e,-l],[x1-.062,-l],[x1-.006,-l+.052],[x1,-l+.066],[x1,-.004-e],[x1-e,-.004]],c=[(x0+x1)/2,-l/2];
 a.prism('base',g?0xd9d5c8:0xc9ccc8,top,.004,.014,{bevel:.004,flat:true});
 a.prism('base',g?0xcfcbbe:0xbfc3bf,top.map(([x,z])=>[c[0]+(x-c[0])*.955,c[1]+(z-c[1])*.965]),.0112,.0012,{bevel:.0005,flat:true});
 for(const [r,k,y] of [[.036,0xaeb1ad,.0121],[.031,0xc3c6c2,.0125]])a.rod('base',k,x1-.052,y-.0004,-.062,x1-.052,y,-.062,r,18);
 a.box('base',0xe2e0d6,x0+.012,.002,-.012,.050,.016,.024);
 const list=[],set=inst(parent,a.geometries('armtable'),chairs.length,list,'inarm');
 let key;
 return (r,t,k0,mask)=>{
  if(key===r+';'+t+';'+mask)return;key=r+';'+t+';'+mask;let u=0;
  for(let k=0;k<chairs.length;k++){
   const e=chairs[k];if(!(mask&(1<<(e.row-1))))continue;const dir=e.arm,open=t;
   const d=Math.sign(e.z),v=step(r*2-(e.row%2===1?0:1)),ang=-d*Math.PI*v*v*(3-2*v);
   turn.makeRotationY(ang).setPosition(e.x,g?0:-DROP,e.z-d*seatMotionShift(Math.abs(ang),g));
   const rise=step(open*2),fold=step(open*2-1),q=fold*fold*(3-2*fold);
   turn.multiply(trans.makeTranslation(-.055+(TABLE.front+.055)*q,lerp(.574+.262*rise,g?.612:.622,q),dir*((g?SEAT.green:SEAT.ordinary).arm-.020*q)));
   // Local negative Z is the fold-out axis. Rotate against the opposite edge without negative matrix scales.
   if(dir<0)turn.multiply(rot.makeRotationY(Math.PI)).multiply(trans.makeTranslation(-(x0+x1),0,0));
   turn.multiply(rot.makeRotationX(-Math.PI*.5*(1-q)));
   set(u++,turn);
  }
  for(const m of list){m.count=u;m.instanceMatrix.needsUpdate=true;}
 }
}
/** Moving halves of the wall tables: board on two hinges under its shelf, and the foot rests below it: ribbed bars on
 * cranks (table and nimotsu photographs, 383_41, od 28), in the Green car the same reversible pair as behind the seats. */
function wallEquipment(ctx,g){
 const {wallFits=[],wallFeet=[],mat,near}=ctx;if(!wallFits.length)return ()=>{};
 const list=[],n=wallFits.length,board=new Batch(mat),link=new Batch(mat),pad=new Batch(mat),{w,h,hinge}=g?DEEP:FIT;
 // Drawn with the wall behind them at +X, hanging or standing at rest.
 board.plate('base',g?0xdfe1da:0xc3c7b9,-.001,-h/2-.004,0,w-(g?.012:0),h,.014,.030,[0,-Math.PI/2,0],{n:4});
 board.bezel('metal',0xc3c4bf,-.002,-h/2-.004,0,w+(g?-.006:.006),h+.006,.032,[[0,-.007],[0,.007],[.003,.0085],[.007,.0075]],[0,-Math.PI/2,0],{n:4});
 if(g)for(const z of [-SEAT.green.half,SEAT.green.half])reversible(link,pad,z);
 else{
  for(const q of [-1,1]){const z=q*.138;link.prism('base',0xa56a57,[[.012,-.012],[-.010,-.014],[-.022,.012],[-.030,.070],[-.022,.098],[-.004,.096],[-.006,.050],[.008,.014]],z,.010,{bevel:.002});}
  link.plate('base',0x77735f,-.022,.070,0,.300,.066,.020,.010,[0,-Math.PI/2-.0,.0],{n:2,bevel:.005});
  for(let i=0;i<9;i++)link.box('base',0x8d8974,-.0325,.044+i*.0065,0,.0022,.0032,.288);
 }
 const feet=g?wallFeet:wallFits,setTables=inst(near,board.geometries('wall-table'),n,list,'bulkhead'),setBars=inst(near,link.geometries('wall-footbar'),feet.length,list,'bulkhead'),setPads=g&&inst(near,pad.geometries('wall-footboard'),feet.length,list,'bulkhead');
 let last='';
 return (f,t)=>{
  if(last===f+';'+t)return;last=f+';'+t;
  wallFits.forEach(({x,z,d},i)=>{turn.makeRotationY(d>0?Math.PI:0).setPosition(x+d*hinge[0],hinge[1],z).multiply(rot.makeRotationZ(-t*Math.PI*.5));setTables(i,turn);});
  feet.forEach(({x,z,d},i)=>{
   turn.makeRotationY(d>0?Math.PI:0);
   // `footrest` starts from the middle of a seat; its axle lies .117 m behind that.
   if(g){turn.setPosition(x+d*(DEEP.foot[0]-.117),0,z);footrest(footArm.copy(turn),true,f);setBars(i,footArm);setPads(i,footPlate);}
   else{turn.setPosition(x+d*FIT.pivot[0],FIT.pivot[1],z).multiply(rot.makeRotationZ(.10+f*1.22));setBars(i,turn);}
  });
  for(const o of list)o.instanceMatrix.needsUpdate=true;
 };
}
export function buildSeats(ctx){
 const {s,inside,mat}=ctx,chairs=[],special=[],boxed=[],arms=[];
 for(let row=1;row<=s.rows;row++)for(const d of [-1,1]){
  const single=s.no===2&&row===1&&d===1;
  const c={row,hold:s.no===2&&row===3&&d===1,x:s.row1-(row-1)*s.pitch,z:d*(single?SEAT.single:SEAT[s.green?'green':'ordinary']).z,single,rows:s.rows};
  const aux=s.no===2&&row===2&&d===1;(single?special:aux?boxed:chairs).push(c);
  if(s.green)for(const arm of single?[1]:[-1,1])arms.push({...c,arm});
  if(aux)arms.push({...c,aux:true,arm:-1});
 }
 const levels=[true,false].map(fine=>{
  const group0=group(inside,'seats-'+(fine?'detail':'silhouette')),updates=[bank(chairs,group0,mat,s.green,false,fine)];
  if(special.length)updates.push(bank(special,group0,mat,s.green,true,fine));
  if(boxed.length)updates.push(bank(boxed,group0,mat,s.green,false,fine,true));
  if(fine&&arms.length)updates.push(armTray(group0,mat,s.green,arms));
  return {node:group0,updates};
 });
 const moveWalls=wallEquipment(ctx,s.green);
 const ALL=(1<<s.rows)-1, cameraLocal=new T.Vector3();
 let hiMask=ALL;
 const detail={near:s.rows,far:0,rows:s.rows,mask:ALL,hardware:'shared instanced seat banks'};
 return {rows:[...chairs,...boxed,...special],count:(chairs.length+boxed.length)*2+special.length,levels,detail,update(motion,lod,next={}){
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
