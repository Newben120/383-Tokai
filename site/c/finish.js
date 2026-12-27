// Hand-drawn texels and seeded moquette; no photographic decals or network calls.
import * as T from 'three';
import {reflective} from './mirror.js';
import {lamplit} from './lamplight.js';
import {atlas,display} from './signs.js';
function noise(seed) {
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
function data(name,size,fn) {
 const buf=new Uint8Array(size*size*4),r=noise(0x383017+size);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const rgb=fn(i,j,r),offset=(j*size+i)*4;
  for(let k=0;k<3;k++)buf[offset+k]=Math.max(0,Math.min(255,rgb[k]));
  buf[offset+3]=255;
 }
 const tx=new T.DataTexture(buf,size,size,T.RGBAFormat);
 tx.name='C.'+name;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;
 tx.minFilter=T.LinearMipMapLinearFilter;tx.magFilter=T.LinearFilter;tx.generateMipmaps=true;tx.anisotropy=4;tx.needsUpdate=true;return tx;
}
/** Repeats per metre of the cloths and floors: a knot cell of the ordinary moquette is 4.3 mm, a diamond of the Green one about 16 mm. */
export const FABRIC=[3.634,3.75],CARPET=2,LINO=3.4;
const lerp=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t),ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// Both weaves are drawn from rules read off the photographs (size, order and share of the colours), never sampled from them.
function cloth(green) {
 const n=noise(383699);
 if(!green){
  // Rows of broad cream knots set brickwise (Commons 11 and 12). Below every knot the warp shows as two strands, and each
  // column keeps its pair of colours for a hand's breadth: teal, maroon, leaf green or amber, over a dark ground.
  const K=64,N=n,col=Array.from({length:K*8},()=>[n(),n()]),lift=Array.from({length:K*K},()=>[.84+.26*n(),(n()-.5)*.9,n()]);
  const teal=[62,104,124],maroon=[126,70,66],leaf=[66,104,76],amber=[156,114,62],slate=[74,80,84],cream=[164,163,152],gap=[44,47,47];
  const pick=v=>v<.27?teal:v<.52?maroon:v<.76?leaf:v<.86?amber:slate;void N;
  return data('ordinary-knotted-weave',512,(x,y,r)=>{
   const i=x>>3,j=y>>3,u=(x&7)+.5,w=(y&7)+.5,[a,o,q]=lift[j*K+i];let c;
   if((i+j)&1){
    // Knot: broad at the head, drawn in to three threads at the foot.
    const half=w<4.6?3.9:3.2,e=Math.abs(u-4-o*.3),body=ease(half+.35,half-.75,e)*ease(-.2,1.2,w)*(w>5?.55+.45*Math.cos((u-4)*2.1)**2:1)*ease(8.6,6.4,w);
    c=lerp(gap,cream.map(v=>v*a),body);
   }else{const band=((y>>6)+(i*5>>2))&7,[p,t]=col[(i%K)*8+band],s=u<4?pick((p+q*.16)%1):pick((t+q*.16)%1),d=Math.abs(u<4?u-2.1:u-5.9);c=lerp(gap,s,(.25+.75*ease(1.9,.7,d))*(.80+.20*Math.cos(w*.8)));}
   const yarn=.94+.12*r();return c.map(v=>v*yarn);
  });
 }
 // Cut pile with fine upright ribs. Round-cornered diamonds about 16 mm wide lie close together in staggered rows: pale grey
 // lilac ones on top, blue and teal ones between, and dark slate ones that mostly show as a hook under a paler neighbour. Along
 // some edges the ribs run on into the patch like the teeth of a comb (383_90, 10 and 4, Commons 72).
 const W=512,C=16,R=32,cell=W/C,kind=new Uint8Array(W*W),tone=[[92,106,132],
  [133,135,149],[139,136,148],[122,130,148],[129,134,151],[104,118,142],[101,121,140],[112,121,143],[92,98,121],[99,100,120]];
 const patches=[];for(let j=0;j<R;j++)for(let i=0;i<C;i++){const v=n();patches.push({x:(i+(j&1)*.5+.5+(n()-.5)*.42)*cell,y:(j+.5+(n()-.5)*.75)*W/R,a:cell*(.40+.17*n()),b:cell*(.38+.16*n()),lean:(n()-.5)*.5,comb:n(),rank:v<.13?0:v<.44?1:2,pick:n()});}
 patches.sort((p,q)=>p.rank-q.rank||p.pick-q.pick);
 for(const p of patches){const c=p.rank===2?1+Math.floor(p.pick*3.99):p.rank===1?5+Math.floor(p.pick*2.99):8+Math.floor(p.pick*1.99);
  const grow=p.rank?1:1.25,A=p.a*grow,B=p.b*grow;
  for(let x=Math.floor(p.x-A);x<=p.x+A;x++){const rib=x>>1,tooth=(Math.sin(rib*12.9898+p.pick*78.2)*43758.5453)%1,dx=Math.abs(x+.5-p.x)/A;if(dx>=1)continue;
   const h=(1-dx**1.35)**(1/1.35)*B,my=p.y+p.lean*(x-p.x),up=h*(1+.16*tooth),dn=h*(1-.16*tooth),open=p.comb<.42&&(rib&1);
   for(let y=Math.floor(my-up);y<=my+dn;y++){if(open&&(p.comb<.21?y<my+.15*h:y>my-.15*h)&&dx<.86)continue;kind[((y%W+W)%W)*W+((x%W)+W)%W]=c;}}}
 return data('green-diamonds-ribbed-pile',512,(x,y,r)=>{
  const X=x/512,Y=y/512,rib=x%4<2,k=kind[((y+Math.floor(r()*5)-2+W)%W)*W+(x+Math.floor(r()*3)-1+W)%W],low=1+.04*Math.sin((X*3+Y*2)*Math.PI*2)+.03*Math.sin((X*2-Y*5)*Math.PI*2+1.3);
  const c=k?tone[k]:rib?[112,121,142]:[80,96,126],yarn=(k?(rib?1.045:.945):1)*low*(.90+.20*r());return c.map(v=>v*yarn);
 });
}
function floor(green) {
 if(green){
  // Loop-pile tiles of half a metre with a visible joint: brown grey with rust, blue and pale flecks.
  return data('green-carpet-tile',512,(i,j,r)=>{
   const p=r(),c=p<.10?[88,92,103]:p<.20?[114,98,87]:p<.31?[132,127,122]:p<.45?[69,64,62]:[98,91,86],loop=((i>>1)+(j>>1))&1?6:-6,seam=Math.min(i,j)<2?-26:0,g=(r()-.5)*16;
   return c.map(v=>v+loop+g+seam);
  });
 }
 // Marbled sheet, neutral: the same print is nearly black green under the seats and terracotta along the aisle.
 const n=noise(38355),F=Array.from({length:4096},()=>n()),at=(x,y,m)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,Q=(p,q)=>F[((q%m+m)%m)*64+(p%m+m)%m];return (Q(a,b)*(1-u)+Q(a+1,b)*u)*(1-v)+(Q(a,b+1)*(1-u)+Q(a+1,b+1)*u)*v};
 return data('marbled-floor-sheet',256,(i,j,r)=>{const g=212+46*(at(i/8,j/8,32)-.5)+22*(at((i+j)/16+3,(j-i)/16,16)-.5)+(r()-.5)*30;return [g,g,g]});
}
function wcTile(){
 return data('lavatory-mosaic',256,(i,j,r)=>{
   const X=i%64,Y=j%64,dist=Math.min(X,63-X,Y,63-Y),t=((i>>6)*37+(j>>6)*13)%7-3,n=(r()+r()-1)*8;
   const a=dist<1?74:dist<2?96:dist<3?168:226+3*t+3*n;
   return dist<2?[a,a*.90,a*.80]:[a,a,a];
 });
}
const cache=new WeakMap();
export function palette(shared) {
 if(cache.has(shared))return cache.get(shared);
 const mat={};
 function add(key,roughness=.67,metalness=.02,params={}) {
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,...params});
  m.name='C.'+key; m.userData.cabin=true;mat[key]=m;return m
 }
 add('base');add('frame');add('metal',.356,.61);add('bright',.206,.83);add('velour',.926,.005);
 add('glass',.122,.146,{transparent:true,opacity:.176,depthWrite:false,side:T.DoubleSide});
 add('cabglass',.134,.18,{transparent:true,opacity:.065,depthWrite:false,side:T.DoubleSide});
 add('shelfwindow',.64,.04,{transparent:true,opacity:.53,depthWrite:false,side:T.DoubleSide});
 add('shelfpane',.16,.08);add('mirror',.093,.30);reflective(mat.mirror);add('panel',.602,.11);add('tube',.48,0,{emissive:0xfff6de,emissiveIntensity:1.18});add('warm',.46,0,{emissive:0xffc880,emissiveIntensity:1.41});add('footlamp',.5,0,{emissive:0xf2ec5a,emissiveIntensity:1.0});add('amber',.50,0,{emissive:0xffd47a,emissiveIntensity:1.20});
 const tag=atlas(mat);add('tag',.56,.024,{map:tag});
 mat.sign=display();add('led',.42,.08,{map:mat.sign.tx,emissive:0xffffff,emissiveIntensity:.73,emissiveMap:mat.sign.tx});
 for(let i=0;i<=1;i++) {
  const a=cloth(i),b=floor(i);
  add('fabric'+i,.932,0,{map:a,bumpMap:a,bumpScale:.00027});
  add('floor'+i,i?.95:.46,0,{map:b,bumpMap:b,bumpScale:i?.0006:.00005})
 }
 const cotton=data('cotton',128,(i,j,r)=>{const k=234+Math.round(r()*7)+((i+j)&1?4:0);return [k,k,k-1]});
 // Pedestal of the Green seats: staggered slots punched in sheet metal (383_10). One tile is 8 slots by 8 rows.
 const punched=data('punched-slots',128,(i,j)=>{const row=j>>4,u=((i+(row&1)*8)%16+.5)/16,v=((j&15)+.5)/16,q=Math.max(0,Math.abs(u-.5)-.24),d=Math.hypot(q,(v-.5)*.9);return d<.17?[34,37,42]:d<.24?[120,125,132]:[206,210,214]});
 add('punched',.55,.12,{map:punched});
 // Ordinary: rows of salmon chevrons that close into scales with a small lozenge inside. Green: triangles between level lines.
 for(const green of [false,true]){
  const textile=data('curtain-'+(green?'grey-triangles':'rose-scales'),256,(i,j,r)=>{
   const x=i/256,y=j/256;let c;
   if(green){const row=y*8,v=row-Math.floor(row),u=x*8+(Math.floor(row)%2)*.5,t=Math.abs(2*(u-Math.floor(u))-1);c=v<.14?[164,164,164]:Math.abs(v-.14-.86*(1-t))<.13?[172,172,172]:v<.14+.86*(1-t)?[206,205,203]:[190,189,187];}
   else{
    // Overlapping scales: rows of arches in dusty rose, the ground pale, each arch with a paler core.
    const row=y*8,k=Math.floor(row),v=row-k,u=x*8+(k&1)*.5,q=2*(u-Math.floor(u))-1,arch=.92-.62*q*q,e=v-arch;c=Math.abs(e)<.13?[174,152,149]:Math.abs(e+.34)<.09?[180,160,156]:v<.10?[176,155,151]:[197,186,179];}
   const yarn=1+(r()+r()-1)*.07+(i%3===0?-.03:.01)+(j%3===0?.02:0);return c.map(k=>k*yarn);
  });
  add(green?'curtain1':'curtain',.98,0,{map:textile,bumpMap:textile,bumpScale:.00016,side:T.DoubleSide});
 }
 const key=noise(383007),field=Array.from({length:4096},()=>key());
 const fieldAt=(x,y,n)=>{
  const xx=Math.floor(x),yy=Math.floor(y),u=x-xx,v=y-yy,Q=(i,j)=>field[(((j%n+n)%n)<<6)+((i%n+n)%n)];
  return (Q(xx,yy)*(1-u)+Q(xx+1,yy)*u)*(1-v)+(Q(xx,yy+1)*(1-u)+Q(xx+1,yy+1)*u)*v;
 };
 // Door laminate: patches of short parallel strokes, each patch at its own slant.
 const patch=Array.from({length:256},()=>[key(),key(),key()*Math.PI,key()]);
 const vinyl=data('door-stroked-laminate',512,(i,j,r)=>{
  let best=9,q=null;const U=i*16/512,V=j*16/512,a=Math.floor(U),b=Math.floor(V);
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const t=patch[(((b+dj)%16+16)%16)*16+((a+di)%16+16)%16],dx=U-a-di-t[0],dy=V-b-dj-t[1],d=dx*dx+dy*dy;if(d<best){best=d;q=t}}
  const w=(i*Math.cos(q[2])+j*Math.sin(q[2]))*1.02+1.4*fieldAt(i/3,j/3,43),l=.80+.085*Math.sin(w+1.8*fieldAt(i/6,j/6,43))+.045*(q[3]-.5)+.07*(fieldAt(i/9,j/9,29)-.5)+.11*(r()-.5);
  return [163*l,166*l,153*l];
 });
 add('doorFace',.60,.04,{map:vinyl,bumpMap:vinyl,bumpScale:.00006});
 // Wall laminate: a very faint speckle, enough to keep large plain panels from reading as paint.
 const speck=data('wall-laminate',128,(i,j,r)=>{const l=243+7*(fieldAt(i/4,j/4,32)-.5)+9*(r()-.5);return [l,l,l]});
 add('laminate',.52,.02,{map:speck});
 // Mottled decorative sheet of the lavatory doors, counters and columns: flakes of 3 to 8 mm in close tones.
 const flakes=data('mottled-stone-laminate',256,(i,j,r)=>{const u=i/256,v=j/256,q=fieldAt(i/5,j/5,51)-.5,w=fieldAt(i/11+9,j/11+3,23)-.5,l=226+30*q+16*w+20*(r()-.5);return [l+1,l,l-3]});
 add('stone',.55,.02,{map:flakes});
 add('gloss',.27,.03);
 // Satin metal sheet of the Green car's vestibule: fine pearly grain, soft vertical lights on the curves.
 const pearl=data('satin-metal-sheet',128,(i,j,r)=>{const l=238+9*(r()+r()-1)+8*(fieldAt(i/3,j/3,43)-.5);return [l,l,l]});
 add('satin',.40,.42,{map:pearl});lamplit(mat.satin,{pool:1.9,spot:3.3,blur:.13,metal:1});
 add('passage',.40,.05,{map:speck});lamplit(mat.passage,{pool:.52,spot:2.4,blur:.12});
 // Vestibule sheet: pale grey beige under a hard polish, pebbled a few millimetres deep in tone only.
 const pebble=data('vestibule-sheet',128,(i,j,r)=>{const l=232+26*(fieldAt(i/3,j/3,43)-.5)+14*(r()-.5);return [l,l,l]});
 add('deckFloor',.30,.0,{map:pebble});lamplit(mat.deckFloor,{pool:.46,spot:9,blur:.036});
 const lino=mat.floor0.map;add('aisle',.24,.0,{map:lino});
 const paint=data('fine-hammered-cab-enamel',128,(x,y,r)=>{
  let l=243+7*(r()+r()-1);return [l,l,l];
 });
 add('cabTop',.205,.12,{map:paint,bumpMap:paint,bumpScale:.00016});
 // Driver's seat: blue grey pile with small curled patches a shade darker (Commons 67).
 const curls=Array.from({length:400},()=>[key(),key(),key()*Math.PI,.22+.22*key()]);
 const drv=data('driverseat-mottled-pile',256,(i,j,r)=>{
   const U=i/256*20,V=j/256*20,a=Math.floor(U),b=Math.floor(V);let m=0;
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const t=curls[((b+dj+20)%20)*20+(a+di+20)%20],dx=U-a-di-t[0],dy=V-b-dj-t[1],c=Math.cos(t[2]),q=Math.sin(t[2]),d=Math.hypot((dx*c+dy*q)/(t[3]*1.9),(dy*c-dx*q)/t[3]);m=Math.max(m,1-ease(.65,1.05,d));}
   const l=(r()+r()-1)*12+(i%3===0?3:0);return lerp([97,103,117],[76,82,97],m*.7).map(v=>v+l);
 });
 drv.repeat.set(1.9,1.9);
 add('driverFabric',.94,.005,{map:drv,bumpMap:drv,bumpScale:.00025});
 const grit=data('wet-room-nonslip-grit',128,(i,j,r)=>{
  const hash=(17*i+71*j)%11,grain=(r()+r()-1)*31+(hash===1?15:hash===2?-12:0);
  return [78+grain,78+grain,73+grain];
 });
 add('tread',.91,.025,{map:grit,bumpMap:grit,bumpScale:.00055});
 const tiles=wcTile();add('lavFloor',.71,0,{map:tiles,bumpMap:tiles,bumpScale:.0004});
 add('cover',.90,0,{map:cotton,bumpMap:cotton,bumpScale:.00006});
 const shadow=data('penumbra',64,(i,j)=>{const k=255*Math.pow(Math.max(0,1-((i-31.5)**2+(j-31.5)**2)/1024),1.54);return [k,k,k]});
 shadow.colorSpace=T.NoColorSpace;
 mat.ao=new T.MeshBasicMaterial({color:0x17191e,vertexColors:true,alphaMap:shadow,transparent:true,opacity:.37,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 mat.ao.name='C.contact-proxy';
 // Seen exactly edge-on, the end of a partition 10 cm inside the body leaked through the skin as a
 // one-pixel line (interpolated depth of a sliver). A slope-scaled offset pushes only such faces back.
 Object.assign(mat.base,{polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:0});
 cache.set(shared,mat);return mat;
}

