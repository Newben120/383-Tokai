// Hand-drawn texels and seeded moquette; no photographic decals or network calls.
import * as T from 'three';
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
/** Repeats per metre of the cloths and floors: a check of the ordinary moquette is 5.2 mm, an island of the Green one about 15 mm. */
export const FABRIC=[3.0,3.4],CARPET=2,LINO=3.4;
const lerp=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t),ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// Both weaves are drawn from rules read off the photographs (size, order and share of the colours), never sampled from them.
function cloth(green) {
 const n=noise(383699);
 if(!green){
  // A checkerboard of raised cream knots; the gaps show coloured warp that runs in soft vertical bands:
  // red, green, and half cells of blue beside orange.
  const K=64,run=Array.from({length:K},()=>n()),odd=Array.from({length:K*K},()=>n()),lift=Array.from({length:K*K},()=>.90+.2*n());
  const red=[112,80,74],leaf=[74,94,80],blue=[70,92,106],amber=[126,108,78],cream=[158,163,147],gap=[50,55,49];
  return data('ordinary-checkerboard-knot-weave',512,(x,y,r)=>{
   const i=x>>3,j=y>>3,u=(x&7)/7,w=(y&7)/7,k=j*K+i,edge=Math.min(u,1-u,w,1-w);let c;
   if((i+j)&1){const dome=ease(-.16,.16,edge);c=lerp(gap,cream,dome);c=c.map(v=>v*lift[k]*(u>.38&&u<.6&&w>.5?.93:1));}
   else{const h=.55*run[i]+.45*odd[k];c=h<.34?leaf:h<.50?red:h<.62?leaf:(u<.55?blue:amber);c=lerp(gap,c,.62+.38*ease(0,.2,Math.min(u,1-u)));}
   const yarn=.95+.10*r();return c.map(v=>v*yarn);
  });
 }
 // Cut pile with fine upright ribs: small ragged lozenges of pale mauve grey strewn over blue, and dark slate shards between them.
 const layer=(N,share,lo,hi,tall)=>({N,t:Array.from({length:N*N},()=>[n(),n(),n()<share?lo+(hi-lo)*n():0,(n()<.5?-1:1)*(.10+.42*n()),n(),tall*(.8+.4*n())])});
 const isles=layer(17,1,.48,.74,1.05),shards=layer(17,.42,.26,.44,1.3),near=(L,X,Y,rag)=>{
  const U=X*L.N,V=Y*L.N,i=Math.floor(U),j=Math.floor(V);let hit=null,top=-1;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const t=L.t[(((j+dj)%L.N)+L.N)%L.N*L.N+(((i+di)%L.N)+L.N)%L.N];if(!t[2])continue;
   const dx=U-i-di-t[0],dy=V-j-dj-t[1],cs=Math.cos(t[3]),sn=Math.sin(t[3]),d=t[2]-(Math.abs(dx*cs+dy*sn)**1.35+(Math.abs(dy*cs-dx*sn)*t[5])**1.35)**.7407+rag;if(d>0&&t[4]>top){top=t[4];hit=[t,d]}}
  return hit;};
 const pale=[126,124,126],mauve=[118,109,107],blue=[92,102,114],mid=[72,77,89],teal=[70,81,90],navy=[58,60,69];
 return data('green-islands-ribbed-pile',512,(x,y,r)=>{
  const X=x/512,Y=y/512,rag=.075*Math.sin(y*1.1)+.07*Math.sin(x*.9+y*.4),rib=x%4<2,low=Math.sin((X*3+Y*2)*Math.PI*2)+Math.sin((X*2-Y*5)*Math.PI*2+1.3);
  let c=lerp(mid,teal,ease(-1,1,low));
  const h=near(isles,X,Y,rag);if(h){const q=h[0][4]<.36?mauve:h[0][4]<.66?blue:pale;c=lerp(c,q,(h[1]<.10&&!rib?.35:h[0][4]>.8&&!rib?.55:.92)*(.72+.28*(h[0][0]*7%1)));}
  const d=near(shards,X,Y,rag*.5);if(d&&!(h&&h[0][4]>.60))c=navy;
  const yarn=(rib?1.05:.93)*(.95+.1*r());return c.map(v=>v*yarn);
 });
}
function floor(green) {
 if(green){
  // Loop-pile tiles of half a metre with a visible joint: brown grey with rust, blue and pale flecks.
  return data('green-carpet-tile',512,(i,j,r)=>{
   const p=r(),c=p<.10?[92,98,112]:p<.20?[134,96,72]:p<.31?[146,136,120]:p<.45?[74,64,55]:[112,99,84],loop=((i>>1)+(j>>1))&1?6:-6,seam=Math.min(i,j)<2?-26:0,g=(r()-.5)*16;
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
   const a=dist<1?127:dist<2?148:dist<3?174:187+t+n;
   return [a,a+.6,a-2];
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
 add('base');add('metal',.356,.61);add('bright',.206,.83);add('velour',.926,.005);
 add('glass',.122,.146,{transparent:true,opacity:.176,depthWrite:false,side:T.DoubleSide});
 add('cabglass',.134,.18,{transparent:true,opacity:.065,depthWrite:false,side:T.DoubleSide});
 add('shelfwindow',.64,.04,{transparent:true,opacity:.53,depthWrite:false,side:T.DoubleSide});
 add('shelfpane',.16,.08);add('mirror',.093,.727);add('panel',.602,.11);add('tube',.48,0,{emissive:0xfff6de,emissiveIntensity:1.18});add('warm',.46,0,{emissive:0xffc880,emissiveIntensity:1.41});
 const tag=atlas(mat);add('tag',.56,.024,{map:tag});
 mat.sign=display();add('led',.42,.08,{map:mat.sign.tx,emissive:0xffffff,emissiveIntensity:.73,emissiveMap:mat.sign.tx});
 for(let i=0;i<=1;i++) {
  const a=cloth(i),b=floor(i);
  add('fabric'+i,.932,0,{map:a,bumpMap:a,bumpScale:.00027});
  add('floor'+i,i?.95:.46,0,{map:b,bumpMap:b,bumpScale:i?.0006:.00005})
 }
 const cotton=data('cotton',128,(i,j,r)=>{const k=222+Math.round(r()*16)+(i%2===0?7:0)+(j%3===0?8:0);return [k,k,k]});
 // Ordinary: rows of salmon chevrons that close into scales with a small lozenge inside. Green: triangles between level lines.
 for(const green of [false,true]){
  const textile=data('curtain-'+(green?'cool-triangles':'salmon-scales'),256,(i,j,r)=>{
   const x=i/256,y=j/256;let c;
   if(green){const row=y*8,v=row-Math.floor(row),u=x*8+(Math.floor(row)%2)*.5,t=Math.abs(2*(u-Math.floor(u))-1);c=v<.13?[158,161,170]:Math.abs(v-.13-.87*(1-t))<.13?[166,169,178]:v<.13+.87*(1-t)?[204,205,209]:[190,192,198];}
   else{const a=(x+y)*8+16,b=(y-x)*8+16,f=a-Math.floor(a),g=b-Math.floor(b),e=Math.min(f,g),q=Math.min(f,g,1-f,1-g);c=e<.16?[172,142,132]:Math.min(1-f,1-g)<.10?[204,195,186]:Math.abs(q-.33)<.05?[194,186,177]:[182,175,167];}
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
 const vinyl=data('door-stroked-laminate',256,(i,j,r)=>{
  let best=9,q=null;const U=i/16,V=j/16,a=Math.floor(U),b=Math.floor(V);
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const t=patch[(((b+dj)%16+16)%16)*16+((a+di)%16+16)%16],dx=U-a-di-t[0],dy=V-b-dj-t[1],d=dx*dx+dy*dy;if(d<best){best=d;q=t}}
  const w=(i*Math.cos(q[2])+j*Math.sin(q[2]))*1.25,l=.80+.055*Math.sin(w)+.15*(q[3]-.5)+.05*(r()-.5);
  return [214*l,222*l,208*l];
 });
 add('doorFace',.60,.04,{map:vinyl,bumpMap:vinyl,bumpScale:.00006});
 // Wall laminate: a very faint speckle, enough to keep large plain panels from reading as paint.
 const speck=data('wall-laminate',128,(i,j,r)=>{const l=243+7*(fieldAt(i/4,j/4,32)-.5)+9*(r()-.5);return [l,l,l]});
 add('laminate',.52,.02,{map:speck});
 add('gloss',.27,.03);
 const lino=mat.floor0.map;add('aisle',.24,.0,{map:lino});
 const paint=data('fine-hammered-cab-enamel',128,(x,y,r)=>{
  let l=240+12*(r()+r()-1)+6*(fieldAt(x/4,y/4,32)-.5);return [l,l,l];
 });
 add('cabTop',.40,.10,{map:paint,bumpMap:paint,bumpScale:.00016});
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
 add('cover',.88,0,{map:cotton,bumpMap:cotton,bumpScale:.00019});
 const shadow=data('penumbra',64,(i,j)=>{const k=255*Math.pow(Math.max(0,1-((i-31.5)**2+(j-31.5)**2)/1024),1.54);return [k,k,k]});
 shadow.colorSpace=T.NoColorSpace;
 mat.ao=new T.MeshBasicMaterial({color:0x17191e,vertexColors:true,alphaMap:shadow,transparent:true,opacity:.37,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 mat.ao.name='C.contact-proxy';
 // Seen exactly edge-on, the end of a partition 10 cm inside the body leaked through the skin as a
 // one-pixel line (interpolated depth of a sliver). A slope-scaled offset pushes only such faces back.
 Object.assign(mat.base,{polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:0});
 cache.set(shared,mat);return mat;
}

