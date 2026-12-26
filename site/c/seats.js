import * as T from 'three';
import {Batch,group} from './mesh.js';
const memo=new WeakMap();
// One continuous loose antimacassar: front, crest and short return. The rail is
// separate, not a fake white "head cushion". Coordinates follow the seat profile.
function antimacassar(b,green,z,W,h,profile){
 const span=(green?.557:.652)*W,rows=[
  [green?.495:.502,'f',.006],[.523,'f',.006],[.583,'f',.009],[.641,'f',.012],
  [h-.057,'f',.013],[h-.026,'f',.013],[h-.012,'f',.010],
  [h+.009,'t',.037],[h+.010,'t',.015],[h+.010,'t',-.014],[h+.009,'t',-.037],
  [h-.004,'b',.009],[h-(green?.016:.038),'b',.010],[h-(green?.024:.078),'b',.011]
 ];
 const P=[],I=[],UV=[],V=[],N=18,hand=z<0?-1:1;
 function edge(y,sign){
  let j=1;while(j<profile.length-1&&y>profile[j][0])j++;
  const l=profile[j-1],u=profile[j],t=Math.max(0,Math.min(1,(y-l[0])/(u[0]-l[0])));
  return (l[1]+sign*.5*l[2])*(1-t)+(u[1]+sign*.5*u[2])*t;
 }
 for(let i=0;i<rows.length;i++)for(let j=0;j<=N;j++){
  const [y,side,p]=rows[i],u=2*j/N-1,sideWave=.5+.5*Math.cos(u*8.8+(green?.3:-.4)),edgeU=Math.abs(u);
  const crest=Math.exp(-Math.pow((y-(h-.05))/.09,2)),f=side==='f',v=Math.max(0,Math.min(1,(y-.49)/(.26)));
  const lip=(u*hand*.53+.5),free=Math.pow(1-v,1.8),
   line1=v-(.38+hand*u*.175),line2=v-(.62-hand*u*.084),
   tuck=f?(green?1:.63)*(.0062*Math.exp(-line1*line1/.0018)*(.48+.5*lip)
                        -.0016*Math.exp(-Math.pow(line1-.056,2)/.0013) + .0028*Math.exp(-line2*line2/.0014)):0;
  const x=side==='t'?p:edge(y,f?1:-1)+(f?1:-1)*(p+.003*sideWave+.006*crest*sideWave+tuck+(f?free*(.013+.010*lip+.006*Math.cos(u*4.2)):0));
  const width=span*(1-.046*(1-y/h))*(i===0?.976:1),roundoff=(i===0?.013*Math.pow(edgeU,9):i===1?.003*Math.pow(edgeU,10):0),
   droop=i<2?(.0067*(u*u-1)+.0036*Math.sin(u*3.3+hand*.39))*(i===0?1:.3):0,
   yy=y+droop+roundoff+(.004*sideWave-.001)*(i<2?.41:crest);
  P.push(x,yy,z+.5*width*u);UV.push(j/N,1-i/(rows.length-1));
  const valley=f?-.032*Math.exp(-Math.pow(line1-.058,2)/.0029)-.015*Math.exp(-Math.pow(line2+.038,2)/.0017):-.022,
    hemdark=i===0?-.035:edgeU>.96?-.017:0,shade=.99+valley+hemdark;
  V.push(shade,shade,shade*.991);
  if(i&&j){const k=i*(N+1)+j,l=k-N-1;I.push(l-1,k-1,k,l-1,k,l)}
 }
 // A narrow sewn return has a real bottom edge: the crown is continuous,
 // and the front lip casts a restrained contact shadow on the upholstery.
 for(let j=0;j<=N;j++){
  const k=j*3,ii=P.length/3;P.push(P[k]-.0072,P[k+1]+.0025,P[k+2]);V.push(.79,.787,.76);UV.push(j/N,.992);
  if(j){const old=ii-1;I.push(j-1,j,ii,j-1,ii,old);}
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(P,3));geom.setAttribute('uv',new T.Float32BufferAttribute(UV,2));geom.setAttribute('color',new T.Float32BufferAttribute(V,3));geom.setIndex(I);geom.computeVertexNormals();
 b.geo('cover',0xfffcec,geom,new T.Matrix4());geom.dispose();
}
// Folded injection-moulded arm shrouds, closed solids with UVs in metres.
// Path is expressed as local [X,Y], repeated template per paired seat.
function shroud(batch,key,tint,z,path,w,freq=2.5){
 const flip=path.reduce((a,p,j)=>{const q=path[(j+1)%path.length];return a+p[0]*q[1]-q[0]*p[1]},0)<0,
 pts=(flip?[...path].reverse():path),geo=new T.BufferGeometry(),P=[],U=[],I=[];
 for(const d of [-1,1])for(const [x,y] of pts){P.push(x,y,z+d*w/2);U.push(x*freq,y*freq)}
 const n=pts.length,faces=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[]);
 for(const [a,b,c] of faces){I.push(c,b,a,n+a,n+b,n+c)}
 for(let j=0;j<n;j++){
  const q=(j+1)%n;const base=P.length/3;
  for(const [k,d] of [[j,-1],[q,-1],[q,1],[j,1]]){P.push(pts[k][0],pts[k][1],z+d*w/2);U.push(pts[k][0]*freq,pts[k][1]*freq)}
  I.push(base,base+1,base+2,base,base+2,base+3)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(I);geo.computeVertexNormals();batch.geo(key,tint,geo,new T.Matrix4());geo.dispose();
}
function pocket(batch,seat,z,green){
 const w=green?.174:.156,top=.177,base=.026,low=.005;
 // Coarse x/y perspective mesh threads, real see-through diamonds backed
 // by the pocket liner (not a transparent black box or dozens of cylinders).
 for(let j=0;j<=15;j++)for(const dir of [-1,1]){
  let z0=-w+j*(2*w/15),z1=z0+dir*.053,y0=base,y1=top;
  if(Math.abs(z1)>w){y1=base+(top-base)*((z1<0?-w:w)-z0)/(z1-z0);z1=z1<0?-w:w}
  if(y1<=y0+.007)continue;
  const pos=(u,bias)=>{let q=z0+(z1-z0)*u;return [-.116-.016*Math.sin(Math.PI*u)+.003*q/w, y0+(y1-y0)*u,z+q+bias]};
  for(const [a,b] of [[0,.5],[.5,1]])batch.quad('base',dir>0?0x47494d:0x565658,pos(a,-.00145),pos(a,.00145),pos(b,.00145),pos(b,-.00145));
 }
 for(const sign of [-1,1]){
  const x=-.111;
  batch.wire('base',0x505659,[[x,low,z+sign*(w-.014)],[x-.015,top-.039,z+sign*w],[x-.019,top+.009,z+sign*(w-.007)]],.0036,5);
 }
 // Fabric lip sags in the middle; ordinary pockets have more exposed mesh.
 const m=6,row=[-1,-.66,-.33,0,.33,.66,1],stripe=green?.056:.025;
 for(let i=0;i<m;i++){
  const p=(u,k)=>[-.135-.012*(1-u*u),top-.037*(1-u*u)+k,z+w*u];
  batch.quad(seat,0xf3f4f2,p(row[i],-stripe),p(row[i+1],-stripe),p(row[i+1],0),p(row[i],0),[i*.154,0,(i+1)*.154,.18]);
  batch.wire('base',0x53575c,[p(row[i],.001),p(row[i+1],.001)],.0032,5)
 }
}
function outlines(mat,green,single,fine) {
 let store=memo.get(mat);
 if(!store)memo.set(mat,store=new Map());
 const key=[green,single,fine].join('.');
 if(store.has(key))return store.get(key);
 const frame=new Batch(mat),back=new Batch(mat),tray=new Batch(mat),leg=new Batch(mat),links=new Batch(mat),pad=new Batch(mat);
 const g=green,seat='fabric'+Number(g),cover=0xfffdf8,base=g?0x776f62:0x999899,shell=g?0xc3b59f:0xb8b4ae,grip=0x8d9699,fabric=0xffffff,black=0x3c3935,border=g?0x445576:0x68736e;
 const centers=single?[0]:[-.245,.245],zw=single?.246:.491;
 const W=single?.426:g?.431:.434;
 if(fine) {
  leg.round('base',0x474441,0,.022,0,.384,.042,single?.31:.682,.018,1);
  leg.rod('metal',0x766e66,0,.025,0,0,.173,0,.116,12);
  leg.rod('base',0x605d58,0,.153,0,0,.179,0,.142,14);
  for(const d of [-1,1])leg.box('base',0x494845,0,.102,d*(single?.11:.303),.271,.145,.049,0,0,.116);
  // A contact-shadow stamp follows the smaller accessible seat; a two-seat stamp leaks through the exterior.
  const shadowHalf=single?.285:.505;
  leg.quad('ao',0xffffff,[-.545,.001,-shadowHalf],[-.545,.001,shadowHalf],[.545,.001,shadowHalf],[.545,.001,-shadowHalf]);
  frame.rod('base',black,0,.176,0,0,.213,0,.147,14);
  frame.box('metal',0x68605a,.02,.222,0,.322,.066,zw*1.86);
  frame.box('base',0x5b5857,.058,.284,0,.416,.084,zw*1.94);
  for(const d of [-1,1]){
   const z=d*(zw-.026);
   if(g)frame.box('base',base,.02,.419,z,.364,.281,.041,0,0,.183);
   else {
    // One-piece C-profile shell. The negative space under the arm is physical.
    shroud(frame,'base',0x8d9290,d*(zw-.024),[[-.21,.546],[-.172,.576],[.198,.578],[.241,.591],[.257,.574],[.247,.526],[.135,.517],[.09,.54],[-.06,.54],[-.08,.48],[-.058,.427],[-.014,.398],[.20,.396],[.255,.418],[.257,.383],[.218,.363],[-.133,.342],[-.176,.362],[-.212,.438]],.038);
   }
   if(g)frame.box('base',0x665f54,-.08,.41,z,.188,.232,.049,0,0,-.34);
   if(g)frame.round('base',base,.028,.555,z,.477,.061,.054,.025,2);
   frame.round('base',g?0x586575:0x606663,.035,.591,z,.463,.039,.054,.015,2);
   frame.rod('metal',0xbfc0bb,.191,.549,z-d*.027,.191,.549,z-d*.032,.013,8);
   frame.rod('metal',0x8f8f8a,-.122,.423,z-d*.028,-.122,.423,z+d*.032,.029,8);
   frame.rod('base',0xcab8a6,-.122,.423,z+d*.032,-.122,.423,z+d*.033,.021,8);
   frame.wire('metal',0x77716c,[[.078,.255,z-d*.05],[.078,.197,z-d*.05],[.172,.129,z-d*.05]],.009);
   frame.box('base',0x35322e,.183,.13,z-d*.05,.062,.016,.054,0,0,.24);
  }
  if(g){
   for(const d of [-1,1]){
    const zz=d*(zw-.004);
    shroud(frame,'base',0x788084,zz-d*.009,[[-.226,.525],[-.211,.549],[.215,.549],[.245,.522],[.242,.437],[.202,.272],[.151,.237],[-.09,.264],[-.174,.329],[-.217,.43]],.025);
    shroud(frame,'metal',0xaeb0a2,zz+d*.007,[[-.214,.532],[.215,.532],[.227,.515],[.221,.447],[-.205,.447],[-.218,.463]],.011);
    shroud(frame,'base',0x535b5c,zz+d*.014,[[-.21,.525],[.213,.525],[.219,.514],[.215,.452],[-.203,.452],[-.214,.464]],.004);
    shroud(frame,seat,0xf2f2f3,zz+d*.017,[[-.201,.519],[.206,.519],[.211,.511],[.208,.458],[-.197,.458],[-.206,.466]],.0026,3.72);
    frame.round('metal',0xbdbaaa,.242,.551,d*(zw-.026),.047,.068,.054,.014,3);
   }
   frame.round('base',0x778491,-.178,.351,0,.056,.166,zw*1.95,.02,2);
   for(const zz of [-.247,.247]){
    frame.box('metal',0x858a82,-.103,.178,zz,.06,.171,.352);
    for(let j=0;j<5;j++)for(let i=0;i<6;i++)frame.face('base',0x464b4b,-.134,.126+j*.022,zz+(i-2.5)*.047+(j%2)*.008,.031,.006,-1,0);
    frame.box('base',0x5a5d5e,.144,.172,zz,.155,.178,.319);
    for(let j=0;j<5;j++)for(let i=0;i<5;i++)frame.face('base',0x383e3e,.2221,.125+j*.018,zz+(i-2)*.042+(j%2)*.008,.033,.006,1,0);
   }
  }
  if(!single){
   frame.box('base',base,-.037,.504,0,.198,.119,.047);
   frame.round('base',g?0x707479:0x555555,.037,.577,0,.442,.048,.056,.018,2);
   frame.box('base',black,.10,.548,0,.17,.012,.039);
  }
 } else {
  frame.box('base',0x4e4c48,.019,.174,0,.277,.315,zw*1.51);
  for(const d of [-1,1])frame.box('base',base,.037,.567,d*(zw-.024),.438,.074,.048);
 }
 for(const z of centers) {
  const outer=Math.sign(z)||1;
  // Mounts are on the BACK of the preceding seat, not the passenger's own cushion.
  // Two-sided footboard on green seats; ordinary has a sprung drop plate.
  const armX=g?-.202:-.149,armY=g?-.137:-.112;
  if(fine){
   frame.rod('metal',0x797a76,-.117,.263,z-.160,-.117,.263,z+.160,.015,9);
   for(const d of [-1,1]){
    const zz=z+d*.147;
    shroud(links,'metal',g?0x949b9a:0x7e817c,zz,[[.008,.019],[-.014,.021],[armX-.013,armY+.012],[armX-.018,armY-.006],[armX-.009,armY-.018],[armX+.012,armY-.017],[.011,-.012]],.014);
    if(g&&d===1)links.box('metal',0x9c9e96,-.034,.012,zz+.013,.059,.009,.035,0,0,.4);
    links.rod('metal',0xa9aba3,0,0,zz-.015,0,0,zz+.015,.022,10);
    links.rod('metal',0x8c8c85,armX,armY,zz-.013,armX,armY,zz+.013,.019,9);
   }
   links.rod('metal',0xa9aca3,armX*.42,armY*.42,z-.148,armX*.42,armY*.42,z+.148,.009,8);
   links.rod('metal',0x90938b,armX,armY,z-.158,armX,armY,z+.158,.010,8);
   pad.round('base',g?0x807d71:0x535452,0,0,z,g?.218:.154,.031,.304,.011,2);
   if(g){
    // Shoe side: floor-carpet texture. Shoe-off side: exposed blue seat textile.
    pad.box('floor1',0xb9b9ae,0,.0164,z,.195,.008,.278);
    pad.box('fabric1',0xe6e8e9,0,-.0174,z,.198,.008,.281);
   }else{
    for(let v=0;v<7;v++)pad.box('base',0x757774,-.063+v*.021,.0182,z,.006,.005,.272);
   }
  }else{
   pad.box('base',0x5f605a,0,0,z,g?.211:.148,.024,.291);
   if(g)pad.box('fabric1',0xd6d7d4,0,-.014,z,.195,.003,.275);
  }
  if(!fine) {
   // Medium/far silhouette keeps a shaped shoulder, distinct class pattern and
   // hollow head rail even after the detailed recliner jets/mesh pocket drop out.
   frame.loft(seat,0xebebeb,z,[[.313,.033,.401,W-.039,.025],[.395,.049,.476,W,.04],[.435,.057,.431,W-.027,.041]],1,true,3.72,1);
   const h=g?.744:.726,Q=g?1.086:.988;
   const rows=[[-.016,0,.135,W*.85,.022],[.23,.013,.172,W,.033],[.505,.002,.171,W*Q,.037],
    [.654,.001,.145,W*Q,.036],[h-.037,-.003,.116,W*.979,.028],[h,-.006,.084,W*.763,.025]];
   back.loft(seat,0xf6f6f4,z,rows,1,true,3.72);
   const w=W*(g?.553:.65),px=(y,a=1)=>{let i=1;while(i<rows.length-1&&y>rows[i][0])i++;const l=rows[i-1],r=rows[i],v=Math.min(1,Math.max(0,(y-l[0])/(r[0]-l[0])));return (l[1]+a*l[2]/2)*(1-v)+(r[1]+a*r[2]/2)*v+a*.006};
   const path=[[px(.496),.496],[px(.641),.641],[px(h-.034),h-.034],[.039,h+.004],[-.046,h+.004],[px(h-(g?.025:.071),-1),h-(g?.025:.071)]];
   for(let i=1;i<path.length;i++){const [a,e]=path[i-1],[f,u]=path[i];back.quad('cover',cover,[a,e,z+w/2],[a,e,z-w/2],[f,u,z-w/2],[f,u,z+w/2]);}
   if(g)back.wire('base',0x5d646c,[[-.01,h-.006,z-.142],[-.018,h+.046,z-.124],[-.018,h+.046,z+.124],[-.01,h-.006,z+.142]],.011,4);
   else back.wire('metal',0xa3aaa5,[[-.035,.653,z+outer*.184],[-.057,.71,z+outer*.197],[-.042,.68,z+outer*.219],[.015,.551,z+outer*.218]],.009,4);
   tray.box('base',0x626463,0,.126,z,.023,.245,.369);
   continue;
  }
  // Cushion edge seam, anti-slip bolster and a different lumbar profile per class.
  frame.loft(seat,fabric,z,g?
   [[.31,.034,.423,W-.051,.036,0,.58],[.341,.044,.471,W-.012,.048,0,.82],[.399,.054,.491,W,.057],[.438,.06,.473,W-.01,.069],[.45,.072,.391,W-.064,.065]]:
   [[.307,.045,.402,W-.06,.04,0,.54],[.328,.049,.459,W-.027,.041,0,.7],[.389,.057,.481,W,.042],[.427,.061,.462,W-.018,.051],[.438,.069,.37,W-.048,.058]],3,true,3.72,1);
  frame.wire('base',border,[[.223,.358,z-W*.484],[.281,.358,z-W*.401],[.296,.358,z+W*.388],[.255,.358,z+W*.47]],.0023,5);
  if(g)for(const side of [-1,1])frame.loft(seat,0xfdfdfd,z+side*.181,[[.413,.03,.402,.052,.018],[.446,.032,.381,.073,.024],[.461,.035,.331,.051,.022]],2,true,3.72,1);
  const profile=g?
   [[-.021,.004,.104,W*.81,.034,0,.56],[.029,.011,.15,W*.96,.037,0,.66],[.132,.019,.19,W,.047],[.237,.018,.184,W*.975,.053],[.352,.003,.158,W*.977,.046],[.49,.003,.176,W*1.022,.048],[.572,.002,.171,W*1.094,.058],[.65,-.003,.160,W*1.109,.063],[.69,-.005,.144,W*1.053,.051],[.728,-.008,.11,W*.911,.044],[.744,-.008,.084,W*.75,.033]]:
   [[-.02,0,.105,W*.861,.036,0,.6],[.02,.009,.15,W*.974,.039,0,.7],[.164,.011,.165,W,.048],[.355,.001,.147,W*.98,.043],[.463,.005,.153,W,.049],[.543,.007,.163,W*.99,.038],[.671,.002,.146,W*.977,.05],[.712,-.001,.115,W*.895,.046],[.726,-.001,.093,W*.759,.04]];
  back.loft(seat,fabric,z,profile,3,true,3.72);
  for(const d of [-1,1]){
   back.wire('base',border,[[.055,.036,z+d*.185],[.087,.159,z+d*.17],[.065,.354,z+d*.182],[.076,.489,z+d*.162]],.0022,5);
   if(g)back.loft(seat,0xf7f7f7,z+d*.175,[
    [.067,.065,.023,.058,.01],[.16,.075,.049,.075,.018],[.28,.066,.043,.083,.019],[.41,.059,.026,.075,.012],
    [.49,.066,.034,.083,.016],[.54,.078,.078,.103,.033],[.596,.084,.104,.121,.04],[.65,.072,.102,.13,.041],
    [.699,.051,.088,.115,.039],[.729,.030,.062,.09,.026],[.746,.012,.04,.052,.017]],3,true,3.72);
  }
  // Both backs retain upholstery around the table; do not add a full beige shell.
  // The broad upholstered back already provides the rear surface; do not build a second intersecting shell.
  const h=profile[profile.length-1][0];
  antimacassar(back,g,z,W,h,profile);
  if(!g){
   // The ordinary backs and pads have stitched longitudinal channels crossed by one waist seam.
   for(const q of [-.060,.060]){
    back.wire('base',0x69726f,[[.093,.036,z+q],[.097,.164,z+q],[.076,.351,z+q],[.084,.462,z+q],[.087,.536,z+q]],.00185,4);
    frame.wire('base',0x69726f,[[.285,.404,z+q],[.24,.428,z+q],[.205,.434,z+q],[.12,.44,z+q],[-.02,.438,z+q]],.00185,4);
   }
   back.wire('base',0x66716c,[[.067,.335,z-.190],[.077,.329,z-.12],[.079,.326,z],[.077,.329,z+.12],[.067,.335,z+.19]],.0023,4);
  }
  back.box('base',0x545656,-.09,.376,z,.010,.289,.367);
  back.rod('base',0x5b605f,-.103,.537,z,-.13,.537,z,.034,14);
  back.rod('metal',0x8a8b84,-.13,.537,z,-.132,.537,z,.024,14);
  back.round('base',0x626863,-.138,.537,z,.023,.057,.012,.005,1);
  // Reading handle, raised hook, rear pocket and stretched mesh.
  if(g){
   // Green car: broad dark arch spans the crest. Slightly flattened bend, open silhouette.
   const r=.012;
   back.wire('base',0x5d646c,[[-.008,h-.015,z-.166],[-.012,h+.018,z-.159],[-.016,h+.046,z-.143],[-.018,h+.050,z-.12],[-.018,h+.050,z+.12],[-.016,h+.046,z+.143],[-.012,h+.018,z+.159],[-.008,h-.015,z+.166]],r,8);
  }else{
   // Standard: narrow shoulder handles on the aisle and window ends of each seat pair.
   const zz=q=>z+outer*q;
   back.wire('metal',0x8f9795,[[-.059,.686,zz(.156)],[-.084,.711,zz(.176)],[-.085,.719,zz(.199)],[-.077,.713,zz(.215)],[-.053,.687,zz(.227)],[-.025,.620,zz(.227)],[.010,.555,zz(.222)],[.035,.54,zz(.211)]],.010,8);
  }
  pocket(back,seat,z,g);
  // Fold-down tray with recessed rim and a steel pivot at each side.
  tray.round('base',0x555b5d,0,.13,z,.023,.256,.381,.01,2);
  tray.box('base',0xb1aba0,.0123,.13,z,.003,.232,.362);
  tray.box('base',0x666c6d,-.0125,.13,z,.003,.225,.359);
  tray.box('base',0xc3824c,-.0151,.205,z-.088,.0018,.040,.105);
  tray.box('base',0xe0ddd2,-.0165,.202,z-.088,.001,.030,.098);
  for(let k=-1;k<=1;k++)tray.box('base',0x84857e,-.0173,.203,z-.088+k*.027,.0008,.018,.018);
  for(const d of [-1,1]){
   tray.box('base',0x727575,-.008,.117,z+d*.173,.023,.199,.021,0,0,.024);
   tray.rod('metal',0x9e9d95,0,.008,z+d*.147,0,.008,z+d*.189,.013,8);
   back.box('base',0x6a6b65,-.103,.276,z+d*.172,.065,.043,.021,0,0,.08);
   back.box('base',0x5d6061,-.103,.156,z+d*.171,.018,.243,.016,0,0,-.026);
  }
  // The front of this tray (local +X) faces upward when folded out.
  const cxz=z+outer*.104;
  tray.rod('base',0xbcb7a9,.014,.183,cxz,.015,.183,cxz,.047,20);
  tray.rod('base',0xcac1b3,.015,.183,cxz,.016,.183,cxz,.043,20);
  if(g){
   frame.box('base',0x786753,.147,.546,z+outer*.218,.151,.031,.017);
   frame.box('base',0xe2d2ab,.136,.543,z+outer*.228,.048,.011,.004);
  }
 }
 const out={frame:frame.geometries('seat-base'),leg:leg.geometries('seat-pedestal'),back:back.geometries('recliner'),tray:tray.geometries('table'),links:links.geometries('footrest-linkage'),pad:pad.geometries('footrest-footboard')};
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
const M=T.Matrix4,turn=new M(),back=new M(),tray=new M(),trans=new M(),rot=new M(),footArm=new M(),footPlate=new M();
const step=x=>Math.max(0,Math.min(1,x));
// The slide follows the larger upholstered crown into the cabin, then releases
// before the footboard crosses the aisle; it is a display cam, not a measured mechanism.
const seatMotionShift=a=>(.006+.065*Math.cos(a)**10)*Math.sin(a);
function bank(rows,parent,mat,g,single,fine) {
 const parts=outlines(mat,g,single,fine),n=rows.length,id=(single?'accessible':'pair')+(fine?'_hi':'_lo'),list=[];
 const setLeg=inst(parent,parts.leg,n,list,id),setFrame=inst(parent,parts.frame,n,list,id),setBack=inst(parent,parts.back,n,list,id),setTray=inst(parent,parts.tray,n,list,id);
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
   tray.copy(back).multiply(trans.makeTranslation(-.130,.267,0)).multiply(rot.makeRotationZ((Math.PI/2-phi)*deploy));
   setTray(u,tray);
   // Keep all hinges above the floor. Green is a reversible board, not a height servo.
   // Standard simulates pressure applied to the sprung footboard; no lock-stop assumed.
   footArm.copy(turn).multiply(trans.makeTranslation(-.117,.263,0));
   if(!g)footArm.multiply(rot.makeRotationZ(-.44+.43*f));
   setLink(u,footArm);
   footPlate.copy(footArm).multiply(trans.makeTranslation(g?-.202:-.149,g?-.137:-.112,0))
            .multiply(rot.makeRotationZ(g?-.089+Math.PI*f:-.132+.33*f));
   setPad(u,footPlate);
  }
  for(const m of list)m.instanceMatrix.needsUpdate=true;
 }
}

function armTray(parent,mat,g,chairs) {
 const a=new Batch(mat);
 a.round('base',0xb8b0a7,.105,.002,-.16,.24,.023,.298,.009,2);
 a.box('base',0xd5c8b5,.106,.015,-.163,.213,.003,.275);
 a.rod('metal',0x94958d,0,0,0,.215,0,0,.011,8);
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
   footArm.makeRotationY(a).setPosition(x+d*.113,.263,z);
   if(!g)footArm.multiply(rot.makeRotationZ(-.44+.43*f));
   setArms(i,footArm);
   footPlate.copy(footArm).multiply(trans.makeTranslation(g?-.202:-.149,g?-.137:-.112,0))
           .multiply(rot.makeRotationZ(g?-.089+Math.PI*f:-.132+.33*f));setPlates(i,footPlate);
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
