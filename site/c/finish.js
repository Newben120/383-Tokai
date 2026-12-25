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
// Pattern is drawn from an original repeat, using the observed size hierarchy (tesserae,
// petit-point and yarn) rather than sampling or shipping source photography.
function cloth(green) {
 const n=noise(383699),N=10,tiles=Array.from({length:N*N},()=>[.17+n()*.66,.15+n()*.69,n(),n(),n()]);
 const sw=[[82,112,129],[93,128,148],[118,139,160],[137,134,151],[159,164,171],[82,101,123]];
 const chart=[
  '03140314','62456125','23502150','75367536','40134013','15621562','50235023','36753675'
 ], yarn=[[85,110,109],[100,133,124],[144,137,103],[155,109,75],
  [121,138,120],[139,144,128],[85,112,129],[148,126,99]];
 const tint=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);
 return data(green?'green-ink-islands-cut-pile':'ordinary-coloured-thread-microcheck',512,(x,y,r)=>{
  const u=x/512,w=y/512;
  if(!green){
   // Tiny paired multi-colour tufts with a darker thread between tiles, lined
   // up in rows (photographic evidence 383_93), not a scattered confetti noise.
   const U=x/5.33333333333333+0.105*Math.sin(w*2*Math.PI*8),Y=y/5.33333333333333;
   let i=Math.floor(U),j=Math.floor(Y);const dx=U-i,dy=Y-j,m=Number(chart[j%8][(i+8)%8]);
   const c=yarn[m],cross=(dx<.12?-.17:dx>.7?.083:0)+(dy<.1?-.17:dy>.79?.05:.023),
    bias=.99+cross+(r()+r()-1)*.172+.050*Math.sin((x+(y%3))*Math.PI*.7),highlight=dx>.47&&dx<.76&&dy>.32&&dy<.72?8:0;
   return c.map((v,k)=>v*bias+highlight+(k===0?4:7));
  }
  // Layer two irregular ink-island scales into an original periodical jacquard.
  // Broad angular/slightly curved facets have vertical mixed-colour pile, not
  // thousands of identical diamonds. No source texels are sampled.
  const U=u*N+.19*Math.sin(w*Math.PI*6)+.113*Math.sin((u+w)*Math.PI*8),
   Y=w*N+.197*Math.sin(u*Math.PI*6)-.11*Math.sin((w-u)*Math.PI*10),i=Math.floor(U),j=Math.floor(Y);
  let best=1e9,next=1e9,pivot=null,ax=0,ay=0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
   const a=i+di,b=j+dj,h=tiles[(((b%N)+N)%N)*N+((a%N)+N)%N],dx=U-a-h[0],dy=Y-b-h[1],
   d=.86*dx*dx+dy*dy+.17*dx*dy;
   if(d<best){next=best;best=d;pivot=h;ax=dx;ay=dy}else if(d<next)next=d;
  }
  const edge=Math.min(1,(next-best)*3.8),bias=pivot[2],
   inner=.48+ax*.63-ay*.9+.24*Math.sin((ax+ay)*7.6+pivot[4]*5.6),
   t=Math.max(0,Math.min(1,(inner-.23)*1.84)),
   A=bias>.77?sw[3]:bias>.54?sw[0]:bias>.23?sw[1]:sw[5],
   B=bias>.78?sw[4]:bias>.49?sw[2]:pivot[3]>.54?sw[3]:sw[2];
  let c=tint(A,B,t*t*(3-2*t));c=tint(c,sw[bias>.62?2:1],.35*(1-edge));
  const pileFactor=.95+(r()+r()-1)*.114+((x+(y>>4))%4===0?-.078:.032)+((y+(x>>3))%9===0?.037:0);
  return c.map(k=>k*pileFactor+6);
 });
}
function floor(green) {
 return data(green?'green-woven-multicolour-carpet':'nonslip-linoleum',256,(i,j,r)=>{
  if(green){
   const grain=(r()+r()+r()-1.5)*20+.8*Math.cos(i*.4-j*.9),
    ix=(i>>1)+(j>>2), iy=j>>1, p=(ix*97+iy*53+((ix*19)^(iy*13)))%211,
    yarn=(p<44?[120,115,119]:p<83?[107,119,127]:p<109?[151,123,101]:p<147?[139,124,106]:[125,119,112]),
    rib=i%2===j%2?4:-6;
   return yarn.map(c=>c+grain+rib);
  }
  const g=(r()+r()+r()-1.5)*23+Math.cos((i+j)*.1718058)*2.3;
  return [214+g,213+g,211+g];
 });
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
 add('mirror',.093,.727);add('panel',.602,.11);add('tube',.48,0,{emissive:0xfff6de,emissiveIntensity:1.18});add('warm',.46,0,{emissive:0xffc880,emissiveIntensity:1.41});
 const tag=labels(mat);add('tag',.56,.024,{map:tag});
 mat.sign=passengerLED();add('led',.42,.08,{map:mat.sign.tx,emissive:0xffffff,emissiveIntensity:.73,emissiveMap:mat.sign.tx});
 for(let i=0;i<=1;i++) {
  const a=cloth(i),b=floor(i);
  add('fabric'+i,.932,0,{map:a,bumpMap:a,bumpScale:.00027});
  add('floor'+i,i?.949:.627,0,{map:b,bumpMap:b,bumpScale:.00031})
 }
 const cotton=data('cotton',128,(i,j,r)=>{const k=222+Math.round(r()*16)+(i%2===0?7:0)+(j%3===0?8:0);return [k,k,k]});
 // Two independent woven patterns matching the observed construction rather
 // than a shared generic diamond tattoo. Keep all photo use reference-only.
 for(const green of [false,true]){
  const textile=data('curtain-'+(green?'cool-argyle':'pink-zigzag'),256,(i,j,r)=>{
   const x=i/256,y=j/256;let c;
   if(green){
    const u=(x+y*1.5)*4,v=(x-y*1.5)*4,ed=(a)=>Math.min(a-Math.floor(a),Math.ceil(a)-a);
    const line=Math.min(ed(u),ed(v));const horizontal=ed(y*6);
    c=line<.033?[173,180,185]:horizontal<.036?[166,173,178]:[212,213,211];
   }else{
    const tri=1-Math.abs(2*((x*4)%1)-1),v=(y*6+.71*tri)%1,lo=(i>>3)+(j>>3),t=((lo%2)===0?3:-1);
    c=v<.16?[169+t,129+t,125+t]:v<.23?[190,150,147]:v<.4?[185,155,151]:[201,183,178];
   }
   const yarn=1+(r()+r()-1)*.09+(i%3===0?-.037:.008)+(j%3===0?.029:0);return c.map(k=>k*yarn);
  });
  add(green?'curtain1':'curtain',.98,0,{map:textile,bumpMap:textile,bumpScale:.00016});
 }
 const key=noise(383007),field=Array.from({length:4096},()=>key());
 const fieldAt=(x,y,n)=>{
  const xx=Math.floor(x),yy=Math.floor(y),u=x-xx,v=y-yy,Q=(i,j)=>field[(((j%n+n)%n)<<6)+((i%n+n)%n)];
  return (Q(xx,yy)*(1-u)+Q(xx+1,yy)*u)*(1-v)+(Q(xx,yy+1)*(1-u)+Q(xx+1,yy+1)*u)*v;
 };
 const vinyl=data('partition-mottled-veneer',256,(i,j,r)=>{
  const A=fieldAt(i/32,j/32,8)-.5,B=fieldAt((i+j)/8,(j-i)/8,32)-.5,C=fieldAt(i/4,j/4,64)-.5;
  const t=146+24*A+20*B+12*C+(r()+r()-1)*6;return [t,t+1,t-6];
 });
 add('doorFace',.69,.07,{map:vinyl,bumpMap:vinyl,bumpScale:.00008});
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

