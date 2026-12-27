// Hand-drawn texels and seeded moquette; no photographic decals or network calls.
import * as T from 'three';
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
function canvas(w,h){if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function texture(ctx,name){
 if(!ctx)return null;const tx=new T.CanvasTexture(ctx.canvas);tx.colorSpace=T.SRGBColorSpace;tx.name='C.'+name;tx.anisotropy=4;return tx
}
const font='"Noto Sans CJK JP","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif';
function labels(mat) {
 const w=2048,h=1536,g=canvas(w,h);
 mat.rect={};
 const label=(id,x,y,l,k,fill,draw)=>{
  x+=3;y+=3;l-=6;k-=6;mat.rect[id]=[x/w,1-(y+k)/h,(x+l)/w,1-y/h];
  if(!g)return;
  g.save();g.translate(x,y);g.beginPath();g.rect(-2,-2,l+4,k+4);g.clip();g.fillStyle=fill;g.fillRect(-2,-2,l+4,k+4);g.textAlign='center';g.textBaseline='middle';
  function txt(t,f,px=.5,py=.5,c='#282b2e',weight='bold',max=.95){
   g.fillStyle=c;g.font=weight+' '+Math.floor(f*k)+'px '+font;g.fillText(t,px*l,py*k,l*max)
  }
  draw(txt,l,k);g.restore()
 }
 for(let i=1;i<=17;i++)for(let b=0;b<2;b++){
  const ix=(i-1)*2+b;
  label('row'+i+b,ix%8*256,Math.floor(ix/8)*72,256,72,'#25282c',(t,w,h)=>{
   const list=b?[['C','通路側','Aisle'],['D','窓 側','Window']]:[['A','窓 側','Window'],['B','通路側','Aisle']];
   list.forEach(([letter,jp,en],j)=>{
    const u=.245+j*.51;
    t(i+letter,.69,u-.034,.509,'#f8f7ed','bold',.256);
    t(jp,.255,u+.143,.374,'#f8f7ed','bold',.177);
    t(en,.178,u+.142,.665,'#f8f7ed','bold',.163);
   });
  });
 }
 for(let i=1;i<=6;i++){
  label('car'+i,(i-1)*128,376,128,128,'#1a242d',t=>t(i,.97,.5,.55,'#f7f8fc'));
  label('carNo'+i,(i-1)*320,513,320,76,'#e9e6d9',t=>t(['クロ','モハ','サハ','モハ','サハ','クモハ'][i-1]+'383-'+(i===4||i===5?104:4),.67));
 }
 const labels = [
  ['reserved','指定席','RESERVED','#143654','#fff'],['green','グリーン車','GREEN CAR','#166944','#fff'],
  ['open','開　↔','OPEN','#e4e4dc','#252a30'],['cab','乗務員室','CREW ONLY','#e3dfd2','#2c3437'],
  ['wc','お手洗い','TOILET','#f3f1e8','#233a6a'],['men','男性用','MEN','#254772','#fff'],
  ['wash','洗 面 所','LAVATORY','#eeeae3','#284361'],['free','自由席','NON-RESERVED','#223143','#fff'],
  ['caution','ドアにご注意','CAUTION','#f6d977','#443520'],['fire','消火器','FIRE EXTINGUISHER','#ab2f24','#fff'],
  ['exit','非常口','EMERGENCY EXIT','#288356','#fff'],['door','自動ドア','AUTOMATIC DOOR','#ccd8d8','#293735'],
  ['water','飲用できません','NOT FOR DRINKING','#f9f5e9','#8b3130'],['sos','非常通報','SOS','#bc3930','#fff'],
  ['occupied','使用中','OCCUPIED','#232526','#ed622d'],['baggage','荷物置場','LUGGAGE','#324b59','#fff'],
 ];
 labels.forEach(([id,jp,en,bg,fg],i)=>label(id,(i%8)*256,606+(i>>3)*104,256,104,bg,t=>{t(jp,.506,.50,.32,fg);t(en,.213,.50,.801,fg)}))
 label('nosmoke',800,375,128,128,'#f4f3eb',(t,w,h)=>{
  g.lineWidth=11;g.strokeStyle='#be2926';g.beginPath();g.arc(w/2,h/2,w*.432,0,Math.PI*2);g.stroke();g.fillStyle='#303539';g.fillRect(w*.21,h*.53,w*.51,h*.076);g.fillRect(w*.735,h*.53,w*.03,h*.076);
  g.beginPath();g.moveTo(27,29);g.lineTo(w-26,h-27);g.stroke()
 });
 label('wheelchair',945,375,128,128,'#2d608f',(t,w,h)=>{
  g.lineWidth=10;g.lineCap='round';g.strokeStyle='#fff';g.fillStyle='#fff';
  g.beginPath();g.arc(47,20,12,0,Math.PI*2);g.fill();
  g.beginPath();g.moveTo(47,37);g.lineTo(54,68);g.lineTo(81,68);g.lineTo(96,96);g.lineTo(110,90);g.moveTo(50,48);g.lineTo(74,48);g.stroke();
  g.beginPath();g.arc(45,80,28,.17,4.32);g.stroke()
 });
 label('greenmark',1086,375,128,128,'#f5f6ea',(t,w,h)=>{
  g.fillStyle='#159658';g.translate(w*.5,h*.5);for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(-2,-4);g.quadraticCurveTo(-16,-35,-5,-54);g.lineTo(-46,-54);g.quadraticCurveTo(-64,-51,-53,-12);g.quadraticCurveTo(-21,-25,-2,-4);g.fill()}
 });
 for(let i=0;i<3;i++)label('dial'+i,i*320,839,320,320,'#1a2228',(t,w,h)=>{
  const max=[160,1000,100][i];g.fillStyle=i?'#d6d6cd':'#e2e2db';g.beginPath();g.arc(w*.5,h*.5,w*.477,0,Math.PI*2);g.fill();
  const ink=i?'#263330':'#252722';
  for(let k=0;k<=40;k++){const a=(k/40*1.5-.75)*Math.PI;g.save();g.translate(w*.5,h*.5);g.rotate(a);g.fillStyle=ink;g.fillRect(-1.8,-h*.448,3.7,k%5?10:20);g.restore();
    if(k%5===0)t(String(Math.round(k/40*max)),.084,.5+.319*Math.sin(a),.5-.319*Math.cos(a),ink,'normal',.215)}
  t(['km/h','kPa','％'][i],.086,.5,.643,ink);
  if(i){g.save();g.translate(w*.5,h*.5);g.rotate(i===1?-.34:-2.12);g.fillStyle='#ad3b22';g.fillRect(-3,-h*.346,6,h*.39);g.restore()}
 })
 label('switches',976,849,720,220,'#373f42',(t,w,h)=>{
  g.strokeStyle='#b1c0b8';g.lineWidth=3;g.strokeRect(9,9,w-18,h-18);
  [['電源','準備','常用','非常'],['戸閉','制動','運転','空転']].forEach((row,j)=>row.forEach((str,i)=>{
    g.fillStyle=i===0&&j?'#be7732':'#202529';g.fillRect((i+.087)*w*.25,(j+.123)*h*.5,w*.207,h*.38);t(str,.217,(i+.5)/4,(j+.49)/2,'#e0e5e2','bold',.191)
  }))
 });
 label('chart',1710,846,310,636,'#e3e0d1',(t,w,h)=>{
  t('し な の',.056,.5,.076,'#263642');g.fillStyle='#799298';for(let i=0;i<=16;i++)g.fillRect(19,80+i*32,w-38,1);
  for(let i=0;i<=4;i++)g.fillRect(19+i*66,80,1,512);g.fillStyle='#6a6b69';for(let i=0;i<15;i++)for(let j=0;j<4;j++){g.fillRect(27+j*66,89+i*32,29+(7*i+5*j)%20,4);g.fillRect(29+j*66,99+i*32,22,2)}
 });
 label('window',0,1180,640,144,'#eae7d8',t=>{t('窓ガラスにご注意',.446,.5,.34);t('PLEASE BE CAREFUL',.22,.5,.8)});
 label('sheet',660,1180,640,310,'#f4f2ea',(t,w,h)=>{
  t('車内のご案内',.12,.5,.15);g.fillStyle='#d5712d';g.fillRect(0,76,w,7);
  for(let i=0;i<6;i++){const x=(i+.24)*w/6;g.strokeStyle='#525d62';g.lineWidth=3;g.strokeRect(x,135,w*.118,49);t(String(i+1),.109,(x+w*.059)/w,.512)}
  t('1号車　グリーン車　　　2～6号車　普通車',.081,.5,.806);
 });
 label('pedal',1310,1180,360,126,'#9f916d',t=>{t('土 足 禁 止',.39,.5,.31,'#f9f4da');t('NO SHOES',.21,.5,.763,'#fff')});
 label('cabmonitor',1320,1320,370,200,'#181e22',(t,w,h)=>{
  g.fillStyle='#193868';g.fillRect(4,4,w-8,h-8);g.fillStyle='#2959a2';g.fillRect(8,6,w-16,15);g.fillStyle='#222c32';g.fillRect(8,23,w-16,h-44);
  for(let j=0;j<6;j++)for(let i=0;i<9;i++){
   const y=29+i*16,x=12+j*58;
   g.fillStyle=i===2&&j===4?'#a95a50':i===3&&j===4?'#7c9a70':i===6&&j>2?'#dbb76b':'#c2ccc6';
   const words=(i+j)%3+1;
   for(let n=0;n<words;n++){
    g.fillRect(x+n*8,y,5,5);g.fillRect(x+n*8,y+7,4+(n%2),2);
   }
   if(j>2){g.fillStyle=i===0?'#80adba':i===2?'#984c4b':'#6e8b87';g.fillRect(x+words*8+2,y+1,45-words*8,6)}
  }
  g.fillStyle='#b4c3c7';for(let i=0;i<9;i++)g.fillRect(13+i*31,11,15,3);
  g.fillStyle='#315ba1';g.fillRect(10,h-24,w-20,13);g.fillStyle='#dbd1ad';g.fillRect(w*.49,h-21,w*.23,6);
  // Marks suggest the observed coloured status matrix; operational text is not inferred.
 });
 label('buzzer',1341,1101,342,63,'#e4e2ce',t=>t('ブザー確認',.77,.5,.52,'#2b2d29','bold',.933));
 label('cabmodule',1710,1494,308,42,'#50585b',(t,w,h)=>{
   g.fillStyle='#8a9797';g.fillRect(3,3,w*.39,h-6);g.fillStyle='#b74639';g.beginPath();g.arc(43,19,12,0,Math.PI*2);g.fill();g.fillStyle='#273338';g.fillRect(37,15,13,7);
   for(let j=0;j<2;j++)for(let i=0;i<8;i++){g.fillStyle=(i+j)%4===0?'#c9b78c':'#8f9b94';g.fillRect(w*(.42+i*.065),4+j*18,11,10)}
 });
 return texture(g,'interior-placards')
}
function passengerLED(){
 const g=canvas(1152,120),mask=canvas(192,20);
 const tx=texture(g,'saloon-information-LED');
 let last=-1;
 function set(i=0){
  if(!g||i===last)return;last=i;mask.clearRect(0,0,192,20);
  const str=['特急 しなの　長野 行','特急 しなの　名古屋 行','回　送'][i]||'';
  mask.fillStyle='white';mask.textAlign='center';mask.font='bold 16px '+font;mask.textBaseline='middle';mask.fillText(str,96,10.15,186);
  const p=mask.getImageData(0,0,192,20).data;
  g.fillStyle='#121a1e';g.fillRect(0,0,1152,120);
  for(let k=0;k<3840;k++){
   const x=k%192,y=(k/192)|0,on=p[4*k+3]>=107;
   g.fillStyle=on?(x<61?'#f1781c':'#f7af38'):'#303932';g.beginPath();g.arc(x*6+3,y*6+3,on?2.46:1.85,0,2*Math.PI);g.fill();
  }
  tx.needsUpdate=true;
 }
 set(0);return {tx,set}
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
 const tag=labels(mat);add('tag',.56,.024,{map:tag});
 mat.sign=passengerLED();add('led',.42,.08,{map:mat.sign.tx,emissive:0xffffff,emissiveIntensity:.73,emissiveMap:mat.sign.tx});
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
 add('cabTop',.46,.24,{map:paint,bumpMap:paint,bumpScale:.00016});
 const drv=data('driverseat-charcoal-speckled-weave',256,(i,j,r)=>{
   let l=(r()+r()-1)*23+(fieldAt(i/2,j/2,64)-.5)*21+(i%3===0?4:0);
   return [83+l,85+l,91+l];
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

