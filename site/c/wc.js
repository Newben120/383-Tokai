import {Batch} from './mesh.js';
// 1/5: sit-down; 3: Japanese type. Compartments are photo-proportioned, not measured CAD.
const wall=0xe3dfd2,cream=0xf3f1e4,ceramic=0xf4f3e8,rail=0xbab19d,metal=0xc0c4bc;
function pedestal(ctx){
 const {hi,s}=ctx,{door:x,side}=s.wc,z=.896;
 const tx=x-.41;
 if(s.no===3){
  // Brushed bowl and a raised bone-coloured surround, with two flat
  // gritty anti-slip treads. There is no upright ceramic splash tower.
  const bx=x-.225;
  for(const d of [-1,1]){
   hi.box('base',0x797a70,bx,.093,z+d*.31,.817,.184,.036);
   hi.box('base',0x838478,bx+d*.393,.092,z,.036,.183,.592);
  }
  hi.round('base',0x686e68,bx,.012,z,.778,.017,.624,.008,2);
  hi.loft('base',0xa1a395,z,[[.162,bx,.76,.377,.14],[.214,bx,.76,.384,.164],[.227,bx,.716,.374,.165],
   [.229,bx,.629,.301,.144],[.212,bx,.609,.289,.13]],6,false);
  hi.loft('metal',0xb7b8ac,z,[[.215,bx,.619,.291,.139],[.194,bx,.577,.264,.126],
   [.12,bx+.015,.528,.224,.104],[.057,bx+.043,.385,.137,.066,0,.73],[.045,bx+.079,.132,.063,.03,0,.48]],7,false);
  hi.round('base',0x373d3c,bx+.083,.043,z,.131,.006,.063,.026,3);
  for(const d of [-1,1]){
   hi.round('base',0x939386,bx,.195,z+d*.240,.712,.026,.167,.011,3);
   hi.quad('tread',0xf1f2ef,[bx-.341,.211,z+d*.242-.071],[bx-.341,.211,z+d*.242+.071],[bx+.341,.211,z+d*.242+.071],[bx+.341,.211,z+d*.242-.071],[0,0,.43,1.58]);
  }
  hi.wire('bright',metal,[[x-.727,.56,z-.245],[x-.646,.56,z-.245],[x-.646,.56,z+.245],[x-.727,.56,z+.245]],.018,10);
 } else {
  const cx=tx-.038;
  hi.loft('panel',ceramic,z,[[.01,cx-.03,.372,.259,.115,0,.65],[.104,cx-.04,.307,.224,.099,0,.77],[.249,cx,.415,.297,.126],[.317,cx+.042,.523,.352,.158],[.382,cx+.049,.54,.36,.167],[.407,cx+.049,.515,.347,.162],[.412,cx+.049,.459,.284,.131],[.393,cx+.049,.411,.24,.115],[.317,cx+.041,.348,.189,.089,0,.75],[.233,cx,.207,.151,.072,0,.38]],6,false);
  hi.loft('panel',0xe9e7da,z,[[.409,cx+.056,.492,.353,.167],[.437,cx+.056,.499,.36,.169],[.457,cx+.056,.482,.341,.157],[.457,cx+.056,.377,.24,.119],[.438,cx+.056,.372,.234,.116],[.411,cx+.056,.373,.24,.12]],6,false);
  hi.round('metal',0x777d79,cx,.221,z,.23,.018,.146,.071,4);
  hi.rod('base',0x393e3e,cx+.013,.228,z,cx+.013,.235,z,.029,14);
  hi.box('base',0x9f9f93,cx-.244,.218,z,.102,.436,.392);
  // No invented full-size open lid: short folded rim and hinge in 2026 interior photos.
  hi.round('panel',0xe4e0d3,cx-.167,.455,z,.086,.025,.298,.012,2);
  hi.rod('panel',0xd5d3c7,cx-.18,.461,z-.125,cx-.18,.461,z+.125,.015,11);
  for(const d of [-1,1]){
   const zz=z+d*.285;
   hi.wire('bright',rail,[[cx-.22,.724,zz],[cx+.221,.724,zz],[cx+.242,.717,zz],[cx+.249,.688,zz],[cx+.249,.604,zz],[cx+.219,.574,zz],[cx-.231,.574,zz]],.018,10);
   hi.rod('metal',metal,cx-.208,.566,zz,cx-.208,.747,zz,.029,10);
  }
 }
 // Rectangular recessed steel escutcheon, closed paper dispenser and run of support rail.
 // Not the two exposed household rolls used by the recovered model.
 const paperX=x-.114,paperY=s.no===3?.91:.896,paperZ=1.273;
 hi.box('metal',0x777970,paperX,paperY,paperZ,.398,.41,.035);
 hi.box('base',0xc6c4b6,paperX,paperY,paperZ-.021,.364,.381,.011);
 hi.round('base',s.no===3?0xd3bc85:0xe2ded2,paperX-.048,paperY+.026,paperZ-.080,.168,.238,.117,.026,3);
 hi.round('base',s.no===3?0xc8ad76:0xcaccc5,paperX-.048,paperY+.082,paperZ-.121,.159,.099,.059,.02,2);
 hi.box('base',0x4e514d,paperX-.048,paperY-.048,paperZ-.144,.113,.022,.007);
 hi.box('base',0xe4e3d9,paperX-.048,paperY-.064,paperZ-.147,.081,.022,.003);
 if(s.no!==3){
  hi.round('base',0xb9b5a5,paperX+.053,paperY+.293,paperZ-.034,.246,.148,.079,.01,2);
  hi.box('base',0x606360,paperX+.053,paperY+.292,paperZ-.077,.189,.082,.011);
  hi.box('base',0xdedbcf,paperX+.053,paperY+.284,paperZ-.084,.165,.057,.004);
  hi.wire('bright',metal,[[paperX-.196,.629,1.28],[paperX-.196,.629,1.204],[paperX-.171,.629,1.182],[paperX+.162,.629,1.182],[paperX+.191,.629,1.204],[paperX+.191,.629,1.28]],.015,10);
 }
 hi.box('base',0x7e9aad,x+.166,1.173,1.294,.071,.091,.024);
 hi.box('base',0x465b6c,x+.166,1.173,1.277,.019,.049,.009);
 hi.tag('wc',x+.167,1.252,1.281,.062,.039,0,-1);
 hi.tag('sos',x-.337,1.373,1.282,.079,.036,0,-1);
 hi.box('base',0xcdc8b5,x-.337,1.285,1.289,.043,.084,.021);
 hi.rod('base',0x916b56,x-.337,1.28,1.276,x-.337,1.28,1.271,.0095,9);
 if(s.no===3)hi.wire('bright',rail,[[x+.251,.674,1.313],[x+.251,.674,1.23],[x+.251,.693,1.211],[x+.251,1.369,1.211],[x+.251,1.389,1.234],[x+.251,1.389,1.311]],.016,10);
 else if(s.green)hi.wire('bright',rail,[[x+.268,.681,1.312],[x+.268,.681,1.229],[x+.268,.698,1.212],[x+.268,1.345,1.212],[x+.268,1.365,1.231],[x+.268,1.365,1.308]],.015,10);
 // All three enclosed sit/squat compartments have a folding changing shelf;
 // shown stowed, so no fictitious interactive control is exposed.
 const xp=s.wc.start-.041,ww=s.green?.66:.58;
 hi.round('base',0xbfbbae,xp-.024,.855,.895,.043,.773,ww,.019,2);
 hi.round('base',0xe0dacb,xp-.053,.842,.895,.029,.731,ww-.038,.013,3);
 hi.box('base',0x696963,xp-.071,1.181,.894,.015,.022,.141);
 hi.rod('metal',0xb7b5a7,xp-.066,.482,.895-ww*.43,xp-.066,.482,.895+ww*.43,.025,12);
 // The tiny in-compartment counter is distinct from the larger washstand across
 // the aisle. Displayed contour/scale/photo-side position are estimates.
 const sx=x+.319,sw=s.green?.34:.30;
 insetSink(ctx,sx,1.191,1,sw);
 const cabLo=sx+sw*.47,cabHi=s.wc.start-.052,cabW=cabHi-cabLo;
 if(cabW>.06){
  const c=(cabLo+cabHi)/2;
  hi.box('metal',0x9e9f92,c,.325,1.169,cabW,.648,.267);
  hi.box('panel',0xe1dccc,c,.658,1.162,cabW+.005,.026,.282);
  hi.box('base',0x77776b,c,.375,1.028,cabW*.79,.21,.012);
  hi.box('metal',0xaaaba0,c,.374,1.017,cabW*.75,.188,.01);
  hi.box('base',0x555951,c,.403,1.009,cabW*.46,.039,.007);
 }

}
function insetSink({b,hi},x,z,d,w){
 const ww=w*.5;
 hi.round('metal',0x777b73,x,.323,z,w,.646,.207,.017,2);
 hi.box('base',0x60645d,x,.186,z-d*.109,w-.051,.279,.006);
 hi.round('base',0xd9d6c9,x,.757,z+d*.081,w-.005,.239,.038,.012,2);
 // Rolled perimeter plus interior section: avoid a white solid decal across the opening.
 const cy=.663;
 hi.loft('panel',0xe9e6da,z-d*.018,[[cy-.04,x,w*.966,.187,.051],[cy,x,w,.219,.061],
  [cy+.009,x,w*.939,.201,.057],[cy+.009,x,w*.735,.149,.060],[cy-.013,x,w*.709,.139,.055],
  [cy-.051,x,w*.493,.081,.036],[cy-.061,x,w*.358,.05,.022,0,.79]],4,false);
 hi.round('panel',0xb8beb5,x,cy-.064,z-d*.018,w*.379,.009,.063,.012,2);
 hi.rod('bright',0x7d827b,x,cy-.062,z,x,cy-.056,z,.011,10);
 hi.wire('bright',0xc0c3bb,[[x+.046,cy+.016,z+d*.071],[x+.046,cy+.069,z+d*.066],[x+.03,cy+.076,z+d*.024],[x+.018,cy+.070,z-.005*d]],.008,8);
 hi.box('base',0xa6a9a3,x+.019,cy+.082,z+.053*d,.038,.025,.046);
 hi.box('base',0x494e51,x+.019,cy+.077,z+.029*d,.023,.006,.009);
}
function wetFloor({hi},a,b0,z0,z1){
 const S=2.25,y=.0048; // 4 tiles/repeat → approx 11 cm, photo estimate.
 hi.quad('lavFloor',0xf2f2ee,[a,y,z0],[a,y,z1],[b0,y,z1],[b0,y,z0],[z0*S,a*S,z1*S,b0*S]);
 const x=a+.161,z=z0+.096;
 hi.box('base',0x9b9e96,x,.0073,z,.068,.0039,.065);
 for(let j=0;j<4;j++)hi.box('base',0x585b56,x-.019+j*.012,.0098,z,.004,.001,.047);
}
function wash(ctx){
 const {hi,s}=ctx,{wash:x,side}=s.wc,L=s.green?1.023:.926,z=-1.039;
 hi.box('base',0xb8b4a7,x,.334,-1.18,L,.668,.253);
 hi.round('panel',0xebe9de,x,.569,-1.082,L-.023,.276,.445,.042,4);
 hi.loft('panel',ceramic,z,[[.583,x,.458,.292,.126],[.691,x,.555,.379,.165],[.788,x,.631,.464,.193],[.811,x,.631,.459,.183],[.821,x,.57,.402,.161],[.809,x,.525,.353,.154],[.675,x,.429,.229,.107],[.638,x,.336,.149,.068,0,.7]],5,false);
 hi.round('panel',0xd4d5cb,x,.634,z,.349,.018,.171,.081,4);
 hi.rod('bright',0x858990,x,.632,z,x,.649,z,.026,9);
 for(const d of [-1,1])hi.round('panel',0xeae8df,x+d*.376,.749,z,.146,.139,.529,.041,3);
 hi.rod('bright',0xc4c5bd,x,.811,-1.246,x,.923,-1.246,.025,12);
 hi.wire('bright',0xd7d3c4,[[x,.903,-1.24],[x,.935,-1.218],[x,.936,-1.092],[x,.909,-1.068],[x,.884,-1.067]],.017,10);
 hi.rod('base',0x65615c,x,.883,-1.067,x,.889,-1.067,.017,8);
 hi.box('base',0xc9c3b3,x,1.017,-1.294,L-.024,.372,.056);
 hi.box('base',0xd6ceaa,x,1.173,-1.253,L-.028,.039,.127);
 hi.tag('water',x+.245,1.023,-1.262,.178,.063,0,1);
 hi.box('metal',metal,x,1.469,-1.281,L-.027,.652,.044);
 hi.box('mirror',0xacc1c7,x,1.463,-1.254,L-.063,.609,.018);
 hi.box('tube',0xfff1cc,x,1.815,-1.179,L-.083,.046,.17);
 hi.box('base',0xa69e87,x,1.842,-1.171,L-.023,.023,.235);
 for(const d of [-1,1]){
  const z0=-(side+.164),x0=x+d*.422;
  hi.wire('bright',rail,[[x0,.722,-1.316],[x0,.722,z0-.075],[x0,.722,z0],[x0,.753,z0+.034],[x0,.798,z0+.045],[x0,1.392,z0+.045],[x0,1.434,z0+.029],[x0,1.45,z0-.034],[x0,1.45,-1.326]],.018,9);
  hi.box('metal',metal,x0,.802,-.94,.023,.056,.048);
 }
}
function men(ctx){
 const {s,b,hi,near,mat,slides}=ctx,{men:x,side}=s.wc,d=s.green?1:-1,z=d*.986,w=.585;
 const p=x-w*.5;
 // The tiny hand basin is a separate stainless pedestal beside the ceramic
 // urinal. The car 1 layout is mirrored as a display inference.
 const sx=x-d*.303,sz=1.152;
 hi.round('metal',0x92958e,sx,.322,d*sz,.239,.634,.261,.043,4);
 hi.round('base',0x737771,sx,.31,d*1.016,.201,.553,.012,.006,2);
 hi.rod('bright',0xb7b6ac,sx+.045,.302,d*1.006,sx+.045,.302,d*.997,.012,9);
 // Countertop pouring around the circular bowl. The inset opening is NOT
 // closed with a solid top / decal.
 const gx=(j,a,b,ry,rad)=>[sx+a*Math.sin(j),ry,d*(sz+b*Math.cos(j))];
 for(let k=0;k<36;k++){
  const a=k*Math.PI/18,e=(k+1)*Math.PI/18;
  const Pt=(q,y)=>{const X=Math.sin(q),Z=Math.cos(q),r=Math.min(.130/Math.max(.0001,Math.abs(X)),.146/Math.max(.0001,Math.abs(Z)));return [sx+r*X,y,d*(sz+r*Z)];};
  function band(mat,c,u,v,t,j){const V=[u,v,t,j];if(d<0)V.reverse();hi.quad(mat,c,...V)}
  band('base',0x878c7f,Pt(a,.655),Pt(e,.655),gx(e,.085,.093,.655),gx(a,.085,.093,.655));
  band('base',0x73776b,Pt(a,.621),Pt(e,.621),Pt(e,.655),Pt(a,.655));
  band('panel',0xe1e1d2,gx(a,.086,.094,.655),gx(e,.086,.094,.655),gx(e,.068,.074,.615),gx(a,.068,.074,.615));
  band('panel',0xd9dacc,gx(a,.068,.074,.615),gx(e,.068,.074,.615),gx(e,.018,.021,.581),gx(a,.018,.021,.581));
 }
 hi.rod('metal',0x808982,sx,.575,d*sz,sx,.583,d*sz,.020,14);
 hi.round('metal',0xb1b3a8,sx-d*.063,.686,d*(sz+.091),.064,.074,.071,.023,3);
 hi.round('bright',0xbfc1b5,sx-d*.051,.713,d*(sz+.057),.079,.025,.091,.012,3);
 hi.box('base',0x555e57,sx-d*.051,.697,d*(sz+.027),.024,.011,.014);
 hi.box('metal',0xa5a597,x, .772,d*1.299,.402,1.509,.025);
 hi.box('base',0xbdbaaa,x,1.469,d*1.265,.421,.035,.073);
 hi.box('base',0xe2e0d2,sx,1.059,d*1.302,.333,.409,.014);
 hi.rod('base',0x454e4b,sx+d*.133,1.017,d*1.289,sx+d*.133,1.017,d*1.284,.012,8);
 for(const [a,r] of [[s.wc.end,p],[p+w,s.wc.bulk]]){
  b.box('base',wall,(a+r)*.5,.958,d*side,r-a,1.916,.047);
  b.box('base',0x858377,(a+r)*.5,.078,d*(side-.006),r-a,.145,.045)
 }
 b.box('base',0xcacaba,x,1.826,d*side,w,.198,.061);
 b.box('base',wall,x,1.933,d*side,w,.105,.056);
 const panel=new Batch(mat);
 panel.box('base',0xc1bbae,w*.5,.875,0,w-.01,1.725,.037);
 panel.box('base',0xb3a79b,w*.49,.178,0,w-.026,.34,.045);
 panel.tag('men',w*.5,1.444,-d*.022,.144,.068,0,-d);
 panel.box('metal',metal,w-.073,.946,-d*.027,.088,.167,.024);
 panel.rod('bright',metal,w-.075,.916,-d*.035,w-.075,.916,-d*.058,.03);
 const e=panel.finish(near,'men-door');e.position.set(p,0,d*side);slides.push(m=>{e.rotation.y=-d*1.376*(m.wc??0)});
 // 383_58 / 383_59: a wall-hung, single continuous hood; sloping bowl
 // falls to its visible drain. No household cistern or separate upright block.
 const zFront=(ca,si)=>1.006+.115*(ca*.5+.5)-.04*(1-ca*ca)-.058*Math.max(0,-ca);
 const rings=[
  [ .573,.304,.141,0,1.275,.0,0xe6e5d6],
  [ .573,.312,.161,.21,1.21,.0,0xf1eee1],
  [ .572,.314,.177,.59,1.153,.0,0xf6f1e6],
  [ .570,.309,.181,1,0,.0,0xf5f0e4],
  [ .565,.27,.145,1,0,.004,0xf9f4e7],
  [ .554,.231,.132,.88,1.212,.0,0xeee9d9],
  [ .488,.162,.121,.63,1.238,.0,0xe8e4d4],
  [ .410,.085,.088,.38,1.12,.0,0xe8e2cf],
  [ .375,.026,.032,0,1.044,.003,0xe0dccc],
 ];
 function pos(k,j){const [yc,ry,rx,t,zr,off]=rings[k],ca=Math.cos(j),si=Math.sin(j);
  const rounded=Math.sign(si)*Math.abs(si)**(.91),X=rx*rounded*(1-.07*ca),Y=yc+ry*ca;
  return [x+X,Y,d*((1-t)*zr+t*zFront(ca,si)+off)];}
 for(let k=1;k<rings.length;k++)for(let i=0;i<44;i++){
  const a=i*Math.PI/22,e=(i+1)*Math.PI/22,V=[pos(k-1,a),pos(k-1,e),pos(k,e),pos(k,a)];
  const nrm=(u,j)=>{
   const A=pos(u,j+.021),B=pos(u,j-.021),P=pos(Math.min(rings.length-1,u+1),j),Q=pos(Math.max(0,u-1),j);
   const a=A.map((x,k)=>x-B[k]),b=P.map((x,k)=>x-Q[k]),t=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...t);
   return t.map(c=>d*c/l);
  };
  const N=[nrm(k-1,a),nrm(k-1,e),nrm(k,e),nrm(k,a)];
  if(d<0){V.reverse();N.reverse()}hi.quad('panel',rings[k][6],...V);
  const normals=hi.use('panel').n,offset=normals.length-12;
  for(let j=0;j<4;j++)for(let l=0;l<3;l++)normals[offset+3*j+l]=N[j][l];

 }
 hi.rod('metal',0xb4b1a4,x,.366,d*1.047,x,.374,d*1.043,.034,16);
 hi.rod('base',0x66695e,x,.374,d*1.043,x,.378,d*1.04,.016,13);
 hi.box('metal',0xb8b8ae,x,1.232,d*1.265,.155,.143,.062);
 hi.box('base',0xd9dacd,x,1.234,d*1.230,.133,.121,.012);
 hi.box('base',0x353b3a,x,1.234,d*1.222,.058,.022,.005);
 hi.rod('bright',metal,x,.995,d*1.284,x,.995,d*1.238,.036,13);
 hi.wire('bright',metal,[[x,.995,d*1.247],[x,.989,d*1.21],[x,.978,d*1.196],[x,.906,d*1.164],[x,.884,d*1.16]],.010,10);
 hi.rod('bright',metal,x,.873,d*1.156,x,.884,d*1.156,.022,12);
 // Wall rail on the side opposite the small basin, anchored back into the lining.
 const wallX=x+d*.394;
 hi.wire('bright',metal,[[wallX,.54,d*.876],[wallX-d*.053,.54,d*.876],[wallX-d*.063,.554,d*.876],[wallX-d*.063,1.447,d*.876],[wallX-d*.048,1.462,d*.876],[wallX,1.462,d*.876]],.014,9);
}
export function bathroom(ctx){
 const {s,b,hi,near,mat,slides}=ctx;if(!s.wc)return;
 const {end,start,bulk,side,door,width,wash:w}=s.wc,d=s.green?1:-1;
 const roomLo=s.green?bulk:end;
 wetFloor(ctx,roomLo+.024,start-.023,side+.026,1.309);
 if(s.green)wetFloor(ctx,end+.025,bulk-.024,side+.026,1.309);
 else wetFloor(ctx,end+.025,bulk-.024,-1.309,-side-.026);
 for(const x of [end,start])for(const i of [-1,1]){
  b.box('base',wall,x,.958,i*(1.317+side)*.5,.047,1.916,1.317-side);
  hi.box('base',0xb2ad9f,x,.073,i*(1.317+side)*.5,.055,.144,1.317-side);
 }
 b.box('base',wall,bulk,.959,d*(1.318+side)*.5,.042,1.918,1.318-side);
 if(s.green){
  b.box('base',wall,bulk,.951,-.893,.047,1.902,.847);
  b.box('base',0xdedbd1,(bulk+start)*.5,.953,-side,start-bulk,1.906,.038);
  hi.box('base',0xc4beac,start-.557,.917,-side+.028,.717,1.823,.018);
  hi.box('base',wall,start-.557,.918,-side+.04,.681,1.78,.012);
  hi.box('metal',metal,start-.311,.956,-side+.055,.099,.138,.018);
  hi.rod('bright',metal,start-.315,.948,-side+.073,start-.315,.948,-side+.059,.033,8);
 }
 // Full-width lavatory pocket plus unobstructed through aisle.
 for(const [a,r] of [[s.green?bulk:end,door-width*.5],[door+width*.5,start]]){
  b.box('base',wall,(a+r)*.5,.951,side,r-a,1.902,.047);
  hi.box('base',0xa49c8f,(a+r)*.5,.073,side-.007,r-a,.143,.051)
 }
 b.box('base',0xc6c4b8,door,1.846,side,width,.144,.063);
 hi.box('base',0xf1eddb,door,1.921,side-.019,width+.186,.083,.087);
 hi.tag('wc',door,1.926,side-.065,.15,.062,0,-1);
 const panel=new Batch(mat);
 panel.box('base',0xc7c3b8,0,.894,0,width+.026,1.762,.03);
 panel.box('base',0xafa999,0,.116,-.006,width+.026,.211,.024);
 panel.box('base',0x969284,width*.5-.028,.886,-.012,.026,1.721,.027);
 panel.tag('wc',0,1.352,-.017,.237,.107,0,-1);
 if(s.green)panel.tag('wheelchair',0,1.527,-.017,.121,.121,0,-1);
 panel.box('metal',metal,width*.5-.095,1.0,-.02,.074,.214,.014);
 panel.rod('bright',rail,width*.5-.094,.919,-.048,width*.5-.094,1.098,-.048,.012);
 for(const h of [.928,1.095])panel.rod('bright',rail,width*.5-.094,h,-.024,width*.5-.094,h,-.048,.012);
 const leaf=panel.finish(near,'wc-door');leaf.position.set(door,0,side-.009);slides.push(m=>{leaf.position.x=door-(width+.037)*(m.wc??0)});
 for(const sgn of [-1,1]){
  hi.box('base',cream,(start+end)*.5,1.943,.871*sgn,start-end,.054,.829);
  hi.box('tube',0xfff4dd,door-.117,1.903,.876*sgn,.734,.036,.153);
 }
 hi.box('base',wall,w,1.799,-side,.816,.169,.066);
 hi.tag('wash',w,1.818,-side+.035,.184,.078,0,1);
 hi.rod('bright',metal,w-.435,1.717,-side+.01,w+.435,1.717,-side+.01,.013);
 for(let k=0;k<4;k++)hi.box('velour',k%2?0xc7b8aa:0xcbbdae,w-.391+k*.03,.974,-side+.013+.018*(k%2),.037,1.491,.017);
 pedestal(ctx);wash(ctx);men(ctx);
}

