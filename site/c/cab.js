import {Batch,group} from './mesh.js';
import {station} from '../a/stations.js';
// Display cab only. Gauges and apparatus are approximated from exterior photographs.
const lead=0x383e42,base=0x4b4d48,trim=0x77776a,edge=0xa09e8b,paint=0xd7d8ca,metal=0xbdbfb3;
function partition(ctx){
 const {s,b,hi}=ctx,{partition:x}=s.cab,d=s.green?1:-1;
 // Panoramic full-width transparent screen and green car shelf.
 if(s.green){
  b.box('base',0x938b7e,x,.356,0,.102,.712,2.65);
  b.box('base',0x64665f,x,.713,0,.169,.082,2.646);
  b.box('base',0xa4a59e,x-.067,.748,0,.22,.034,2.633);
  b.box('base',0xe7e5d9,x,1.893,0,.096,.156,2.5);
  b.box('base',0xdcddd4,x,2.008,0,.098,.13,2.185);
  for(const z of [-1.297,-.305,.286,1.297]){
   const outer=Math.abs(z)>1;
   b.box('base',outer?0x646a67:0x909795,x,1.286,z,outer?.054:.018,1.09,outer?.033:.009);
   hi.box('metal',0xb8b8af,x-(outer?.028:.01),1.284,z,.003,1.079,.005)
  }
  for(const [a,r] of [[-1.283,-.308],[-.302,.283],[.289,1.283]])b.face('cabglass',0xfdffff,x,1.281,(a+r)*.5,r-a,1.052,-1,0);
  b.box('base',0x3c4241,x,1.805,0,.066,.065,2.58);
  hi.box('metal',0xcdc8bc,x-.049,1.797,0,.021,.019,2.589);
  for(const v of [-1,1]){
   hi.box('base',0xb8b5a6,x-.056,.352,v*.716,.015,.639,1.062);
   hi.box('base',0x8e8a83,x-.063,.653,v*.714,.015,.022,1.042);
   hi.tag('window',x-.067,.443,v*.765,.352,.08,-1,0)
  }
  // The panorama has a central glass crew door with a low louvre, chrome
  // handle and an elongated passenger sign above, not a tiny crew plaque.
  // Front-row equipment on the two fixed cab bulkheads, not on the central door.
  // Individual hinge dimensions/paint sample are estimates from the passenger photograph.
  for(const side of [-1,1]){
   const zz=side*.777,xt=x-.094;
   hi.round('base',0xb4b5a8,xt,.289,zz,.11,.171,.939,.019,3);
   ctx.wallFits.push({x:xt-.002,z:zz,d:-1});
  }
  hi.box('base',0x8f948e,x-.056,.355,0,.014,.697,.579);
  hi.box('base',0xc1bdb1,x-.067,.361,0,.011,.669,.548);
  hi.box('metal',0xe4e4d9,x-.08,.214,0,.018,.341,.371);
  hi.box('base',0xb6b7aa,x-.091,.213,0,.006,.314,.342);
  for(let j=0;j<15;j++)hi.box('base',0xe7e6d9,x-.097,.068+j*.0207,0,.015,.013,.325,0,0,.23);
  hi.rod('metal',0xb5b4a9,x-.072,.555,-.204,x-.098,.555,-.204,.023,12);
  hi.wire('bright',metal,[[x-.092,.555,-.204],[x-.129,.548,-.204],[x-.13,.545,-.185],[x-.13,.545,-.092]],.0095,9);
  hi.box('base',0xc4c4b7,x-.057,1.910,0,.033,.162,1.497);
  hi.box('base',0x34383a,x-.077,1.912,0,.009,.132,1.455);
  hi.face('led',0xffffff,x-.083,1.915,.156,.935,.103,-1,0);
  hi.tag('car1',x-.083,1.915,-.621,.11,.11,-1,0);
  hi.tag('reserved',x-.083,1.915,-.477,.122,.086,-1,0);
  hi.tag('nosmoke',x-.083,1.915,-.349,.088,.088,-1,0);
  for(const side of [-1,1]){
   const points=[[.713,.089],[.846,.05],[.967,.027],[1.057,.021],[1.282,.053],[1.574,.105],[1.79,.163]];
   for(let i=1;i<points.length;i++)for(let j=0;j<9;j++){
    function v(a,j){const t=j/9,[Y,w]=points[a];return [x-.064-.025*(j%2)-.031*t,Y,side*(1.295-t*w)];}
    const G=[v(i-1,j),v(i-1,j+1),v(i,j+1),v(i,j)];if(side<0)G.reverse();
    hi.quad('curtain1',j%2?0xd1d6ce:0xe4e5da,...G,[j*.245,points[i-1][0]*9,(j+1)*.245,points[i][0]*9])
   }
   hi.box('base',0xa2a59c,x-.084,1.051,side*1.274,.085,.031,.066);
   hi.box('base',0xe7e3d2,x+.287,1.946,side*.84,.081,.172,.549);
   hi.box('base',0xaaa997,x+.24,1.918,side*.84,.015,.067,.207);
   hi.rod('metal',0xbcbcb7,x+.137,1.787,.461*side,x+.137,1.787,1.263*side,.017,12)
  }
 }else{
  // At the Nagoya end the passenger still looks through a deck, not into a second open observation car.
  b.box('base',paint,x,.395,0,.082,.79,2.65);
  b.box('base',paint,x,1.795,0,.082,.245,2.511);
  b.box('base',paint,x,1.976,0,.082,.189,2.063);
  for(const z of [-1.251,-.408,.408,1.251])b.box('base',paint,x,1.225,z,.079,.947,.15);
  for(const z of [-.807,0,.807]){
   const w=z===0?.61:.663;
   for(const dz of [-1,1])b.box('base',0x474847,x,1.223,z+dz*w*.5,.094,.949,.029);
   for(const y of [.762,1.672])b.box('base',0x414750,x,y,z,.093,.031,w);
   b.face('cabglass',0xd9e4e2,x,1.227,z,w,.879,1,0);
  }
  for(const dz of [-1,1])b.box('metal',metal,x,.947,dz*.347,.092,1.89,.013);
  hi.tag('cab',x+.048,.611,0,.276,.108,1,0);
  hi.tag('nosmoke',x+.048,1.79,.523,.1,.101,1,0);
  hi.box('metal',0xb1a897,x+.052,.891,-.376,.031,.201,.061);
 }
}
function floor(ctx){
 const {s,b,hi}=ctx,green=s.green;
 const edges=green?[[s.right,1.314],[9.48,1.296],[9.83,1.240],[10.29,1.055]]:[[-10.45,.75],[-10.35,.92],[-10.24,1.045],[-10.08,1.150],[-9.90,1.205],[s.left,1.238]];
 // Low side boards; on the gangway car they step round the lamp housings.
 const boards=green?edges:[[-10.45,.53],[-10.262,.55],[-10.25,1.035],...edges.slice(3)];
 for(let i=1;i<edges.length;i++){const [a,l]=edges[i-1],[q,r]=edges[i];b.quad('base',0x6b6a64,[a,0,-l],[a,0,l],[q,0,r],[q,0,-r]);}
 for(let i=1;i<boards.length;i++){
  const [a,l]=boards[i-1],[q,r]=boards[i];
  for(const d of [-1,1]){
   const a0=[a,0,d*l],a1=[q,0,d*r],a2=[q,.612,d*r],a3=[a,.612,d*l],ring=[a0,a1,a2,a3];
   if(d===1)ring.reverse();
   b.quad('base',0x9ea097,...ring);
  }
 }
 const u=green?10.285:-10.259;
 b.box('base',0x848781,u,.375,0,.032,.75,green?2.057:1.845);
 if(!green){
  for(const d of [-1,1]){
   b.box('base',0xaaa99f,-9.855,.39,d*.411,.828,.766,.061);
   b.box('base',0x686c68,-10.258,1.264,d*.389,.107,.978,.077);
   b.box('base',0xaca999,-10.165,1.868,d*.405,.312,.205,.105)
  }
  // Passage behind the gangway doors (A101, A6, A1 through the glass): a pale rail
  // 20-25 cm in, 2.14-2.19 m above the rail, a grey board below it, cream side
  // walls from floor to ceiling that shut off the driver's compartment.
  b.box('base',0x7c807f,-10.258,.892,0,.030,.300,.800);
  b.box('base',0xb4b5ad,-10.262,1.042,0,.046,.050,.806);
  b.box('base',0x565d5d,-10.262,1.44,0,.040,.76,.040);
  b.box('base',0x989c90,-10.245,1.909,0,.078,.266,.776);
  for(const d of [-1,1]){
   b.box('base',0xc4bca9,-9.915,1.44,d*.418,.735,1.34,.042);
   hi.box('base',0x9b978b,-9.552,1.40,d*.418,.012,1.42,.052);
  }
 }
}
// Photograph: 2023-07-11, panoramic lead cab, 快速踊り子, Wikimedia Commons
// (source credited in qa/f/real-photos/cab.json). Devices are visual props;
// analogue legends, screen content and this model's alignment are not operating instructions.
// Heights of the hood and of this wing were read through the glass on A2 (broadside), A7
// and A9 (head-on): the top is level at 2.15-2.17 m above the rail and pale grey.
const lowered=(o,d)=>({
 box:(k,c,x,y,...r)=>o.box(k,c,x,y+d,...r),round:(k,c,x,y,...r)=>o.round(k,c,x,y+d,...r),
 rod:(k,c,x,y,z,X,Y,...r)=>o.rod(k,c,x,y+d,z,X,Y+d,...r),wire:(k,c,p,...r)=>o.wire(k,c,p.map(q=>[q[0],q[1]+d,q[2]]),...r),
 quad:(k,c,...q)=>o.quad(k,c,...q.map((v,i)=>i<4?[v[0],v[1]+d,v[2]]:v)),tag:(id,x,y,...r)=>o.tag(id,x,y+d,...r),tagdisc:(id,x,y,...r)=>o.tagdisc(id,x,y+d,...r)
});
const SINK=-.170,hood=0xa3a197;
function panoramaWing(ctx){
 const {s}=ctx,hi=lowered(ctx.hi,SINK),b=lowered(ctx.b,SINK);
 const front=9.633,back=8.537,L=front-back,xc=.5*(front+back),zl=.025,zface=-.102,
  shell=hood,panel=0x909395,chrom=0xbbbbb2;
 // Front right elbow sweeps rearward toward the driver's right hand.
 b.round('cabTop',shell,xc,.547,zl+.086,L+.083,.744,.346,.066,4);
 b.round('metal',0x545b5c,xc,.812,zl+.019,L+.093,.069,.392,.027,4);
 b.box('base',0x373e3d,xc,.629,zface-.014,L-.041,.021,.028);
 const xs=[[back,-.069,.839,1.074],[back+.035,-.082,.821,1.124],
   [back+.131,-.095,.817,1.174],[front-.107,-.112,.824,1.208],[front-.027,-.109,.827,1.202],[front,-.086,.835,1.169]];
 for(let j=1;j<xs.length;j++){
  const [a,z0,b0,t0]=xs[j-1],[c,z1,b1,t1]=xs[j],topZ=.121;
  // Left-facing panel and dark rounding on the top/two ends.
  b.quad('cabTop',panel,[a,b0,z0],[a,t0,z0+.022],[c,t1,z1+.022],[c,b1,z1],[a*1.6,0,c*1.6,1]);
  b.quad('cabTop',0x8f8e86,[a,t0,z0+.022],[a,t0+.012,topZ],[c,t1+.012,topZ],[c,t1,z1+.022]);
  b.quad('base',hood,[a,t0+.012,topZ],[a,b0,topZ+.018],[c,b1,topZ+.018],[c,t1+.012,topZ]);
 }
 for(const [i,dir] of [[0,-1],[xs.length-1,1]]){
  const [x,z,b0,t]=xs[i],q=[[x,b0,z],[x,b0,.14],[x,t+.012,.121],[x,t,z+.022]];
  if(dir>0)q.reverse();b.quad('cabTop',shell,...q);
 }
 hi.box('base',0x464a49,xc,.493,zface-.016,L-.065,.609,.012);
 hi.box('cabTop',0x767a79,xc,.493,zface-.027,L-.095,.565,.018);
 for(const x of [back+.227,back+.598,front-.055])hi.box('base',0x555b5b,x,.493,zface-.038,.006,.563,.004);
 for(const [x,h] of [[back+.073,.507],[back+.392,.556]]){
  hi.box('metal',0x747975,x,h,zface-.043,.066,.173,.014);
  hi.box('base',0x34393a,x,h,zface-.053,.045,.145,.012);
  hi.box('base',0xae975e,x,h+.051,zface-.06,.027,.017,.002);
 }
 // Both dials sit NEAR the elbow in the side wing, not all four across the front.
 for(const [x,r,i] of [[front-.227,.053,1],[front-.366,.052,2]]){
  hi.rod('base',0x252c2d,x,1.043,zface+.033,x,1.043,zface-.003,r+.008,24);
  hi.rod('metal',0xaaa99f,x,1.043,zface-.004,x,1.043,zface-.01,r+.002,24);
  hi.tagdisc('dial'+i,x,1.043,zface-.012,r,0,-1);
 }
 hi.box('base',0x434847,front-.263,.93,zface-.004,.251,.148,.021);
 hi.tag('cabmodule',front-.263,.929,zface-.017,.24,.129,0,-1);
 for(let i=0;i<7;i++){
  const x=back+.313+i*.056;
  hi.box('base',0x343a3b,x,1.054,zface+.003,.038,.079,.015);
  hi.rod('metal',0xc5c3b4,x,1.058,zface-.006,x-.004,1.073,zface-.027,.0038,7);
  hi.box('base',0x383d3e,x,.996,zface-.001,.052,.023,.009);
  hi.box('base',0x9ea39d,x,1.005,zface-.008,.022,.005,.002);
 }
 hi.box('base',0xd2ad4f,front-.225,.925,zface-.021,.098,.013,.005);
 hi.box('base',0x9f5955,back+.372,.929,zface-.019,.024,.072,.006);
 for(const x of [back+.048,front-.071])for(const y of [.862,1.048])hi.rod('metal',0xaeb4ae,x,y,zface+.011,x,y,zface+.002,.0058,8);
 // Intercom handset remains stowed. Its hanging coil is physical, not a
 // printed zig-zag or an interactive real-world communications interface.
 const px=back+.108,z=zface-.029,cy=.946;
 hi.round('base',0x646b69,px,cy,z,.113,.202,.018,.009,2);
 hi.round('base',0x414748,px,cy,z-.018,.039,.146,.035,.016,3);
 for(const dir of [-1,1])hi.round('base',0x343a3a,px,cy+dir*.066,z-.032,.056,.035,.034,.012,3);
 const points=[];
 for(let i=0;i<=108;i++){
  const u=i/108,theta=i*2*Math.PI/6,zbase=z-.042-.024*Math.sin(Math.PI*u);
  points.push([px+.008+.111*u+.008*Math.cos(theta),cy-.085-.101*Math.sin(Math.PI*u),zbase+.008*Math.sin(theta)]);
 }
 hi.wire('base',0x333b3c,points,.0029,5);
 hi.box('metal',chrom,px+.122,cy-.064,z-.027,.026,.021,.015);
 // Vertical desk divider and narrow slotted frame are visible even from 1C.
 const pano=front-.219,Z=-.162;
 b.round('base',0x3f4546,pano,1.109,Z-.127,.068,.385,.049,.015,2);
 hi.box('cabTop',0x454c4b,pano-.043,1.123,Z-.123,.066,.454,.155,0,.16,-.151);
 hi.box('metal',0x6b7270,pano-.086,1.117,Z-.119,.008,.412,.129,0,.16,-.151);
 // Perforated upright: the openings are visible from a passenger's perspective.
 const frameX=pano-.058,frameZ=Z-.069,top=1.377,base=1.302;
 for(const y of [base,top])hi.box('metal',0x41494b,frameX,y,frameZ,.026,.015,.217,0,0,-.093);
 for(let k=0;k<4;k++)hi.box('metal',0x485153,frameX,(base+top)*.5,frameZ-.1+k*.0667,.024,top-base,.015,0,0,-.093);
 for(let k=0;k<3;k++){
  const Y=1.024+k*.116,px=pano-.095+(Y-1.14)*.15;
  hi.rod('base',0x282a29,px,Y,Z-.123,px-.017,Y,Z-.123,.023,13);
  hi.rod('base',0x3c4140,px-.017,Y+.001,Z-.123,px-.037,Y+.008,Z-.123,.014,13);
 }
 for(const y of [.956,1.312])for(const dz of [-.047,.047])hi.rod('metal',0x9b9b91,pano-.073,y,Z-.122+dz,pano-.09,y,Z-.122+dz,.0055,9);

}
function operator(ctx){
 const {s,b,hi,mat,inside,slides}=ctx,g=s.green,d=g?1:-1,zz=g?-.622:.817,seat=g?8.89:-9.273,edgeX=g?9.368:-9.697;
 const x=t=>edgeX+t*d,z=t=>zz+t*d;
 // Housings are not mirrored via a negative determinant; controls face the driver on each end.
 b.rod('metal',0x787875,seat,.016,zz,seat,.449,zz,.061,10);
 hi.rod('base',0x363d41,seat,.005,zz,seat,.043,zz,.214,15);
 if(g){
  b.round('driverFabric',0xefefec,seat,.481,zz,.466,.135,.527,.058,4);
  b.loft('driverFabric',0xf3f3f1,zz,[[.40,seat-.156,.108,.491,.035],[.508,seat-.163,.114,.512,.037],[.667,seat-.202,.115,.543,.047],
   [.872,seat-.221,.117,.532,.071],[.943,seat-.244,.113,.51,.061],[.968,seat-.243,.076,.481,.042]],4);
  for(const sign of [-1,1])hi.wire('velour',0xa1a6a4,[[seat-.214,.43,zz+sign*.198],[seat-.222,.529,zz+sign*.197],[seat-.262,.67,zz+sign*.195],[seat-.28,.86,zz+sign*.192],[seat-.302,.943,zz+sign*.193],[seat-.28,.959,zz+sign*.194]],.0025,6);
  hi.box('base',0x353b3d,seat-.209,.372,zz,.074,.059,.506);
 }else b.round('velour',0x3a4242,seat,.49,zz,.451,.144,.447,.057,3);
 if(!g)b.round('velour',0x434946,seat-d*.196,.786,zz,.142,.604,.441,.058,3);
 for(const k of [-1,1]){
  hi.rod('metal',0x767b73,seat-.182*d,.371,z(k*.206),seat-.182*d,.691,z(k*.206),.014);
  hi.round('base',lead,seat-.033*d,.68,z(k*.216),.316,.059,.047,.026);
  hi.box('base',0x464744,x(.212),.133,z(k*.113),.147,.028,.13,0,0,.244*d);
 }
 const width=g?1.158:.749,center=g?z(.071):zz;
 if(g)b.box('base',base,x(.329),.373,center,.704,.746,width);
 else{
  // The forward outside corner follows the moulded cab nose. A box whose
  // corner is ahead of the lining protrudes through the white body.
  const pts=[[-10.177,.442],[-10.177,1.046],[-10.061,1.141],[-9.85,1.18],[-9.772,1.17],[-9.772,.442]];
  const shape=(y,i)=>[pts[i][0],y,pts[i][1]];
  for(let i=0;i<pts.length;i++){const n=(i+1)%pts.length;b.quad('base',0x7b867f,shape(.012,i),shape(.805,i),shape(.805,n),shape(.012,n));}
  for(let i=1;i<pts.length-1;i++)b.quad('base',0x7b867f,shape(.805,0),shape(.805,i),shape(.805,i+1),shape(.805,i+1));
 }
 b.round('cabTop',g?0x797b79:0x68736d,x(.193),.797,g?-.661:center,g?.706:.586,.085,g?.884:width+.035,.035,2);
 hi.box('cabTop',g?0x909491:0x6d7772,x(.032),.851,g?-.661:center,.38,.061,g?.858:width-.026);
 if(g){
  for(const u of [-.396,.397])hi.box('metal',0xb1b3a9,x(.025),.881,z(u-.036),.352,.007,.011);
  hi.box('base',0x383d3e,x(-.16),.817,-.661,.018,.098,.838);
  hi.rod('base',0x882e3e,x(-.168),.813,z(-.038),x(-.179),.813,z(-.038),.015,11);
 }
 // Shallow hood shading scale face, meter surrounds, timeline holder, mimic indicator banks.
 const drop=g?.085:.098;
 if(g)b.round('cabTop',hood,9.737,.885,-.655,.506,.330,1.030,.070,4);
 else b.box('base',0x84908a,x(.262),.888,center,.220,.170,width-.009);
 if(g){
  // Narrow rounded metal brow continuous with the two side wraps, not a thick hanging visor.
  b.round('cabTop',hood,x(.200),1.036,-.655,.300,.028,1.040,.012,3);
  for(const k of [-1,1])hi.box('cabTop',0x8f8e86,x(.180),.940,-.655+.512*k,.150,.190,.016);
 }else{
  // Grey-green hood, 2.10 m above the rail at the glass and 2.18 m at the driver's side.
  b.box('base',0x86918b,x(.262),1.022,center,.262,.022,width+.012,0,0,.345);
  for(const k of [-1,1])b.box('base',0x7b8680,x(.262),.955,center+k*(width*.5-.004),.216,.150,.012);
  hi.box('base',0x3a4142,x(.146),1.055,center,.020,.026,width+.012);
 }
 b.box('cabTop',g?0x838582:0x545955,x(.162),g?.945:.922,g?-.655:center,.032,g?.190:.232,g?1.010:width-.017);
 const gauges=g?[[-.227,.048,1],[-.051,.05,0]]:[[-.201,.068,1],[0,.087,0]];
 for(const [u,r,i] of gauges){
  const y=1.024-drop;
  hi.rod('base',0x272826,x(.118),y,z(u),x(.159),y,z(u),r+.009,24);
  hi.rod('metal',0xb0aba0,x(.115),y,z(u),x(.118),y,z(u),r+.005,24);
  hi.tagdisc('dial'+i,x(.111),y,z(u),r,-d,0);
  if(i===0){
   const n=new Batch(mat);
   n.box('base',0x303331,0,0,-d*r*.346,.002,.005,r*.751);
   n.rod('base',0xe3ded4,-.003,0,0,.003,0,0,.011,12);
   const needle=n.finish(inside,'speed-pointer');needle.position.set(station(s.no,x(.103)),y,z(u));
   slides.push(m=>{needle.rotation.x=d*(.5+((m.speed||0)/160*1.5-.75))*Math.PI});
  }
 }
 if(g){
  panoramaWing(ctx);
  hi.box('base',0x23282d,x(.114),.945,z(.167),.044,.150,.186);
  hi.tag('cabmonitor',x(.09),.945,z(.167),.156,.128,-1,0);
  // The tiny dark telltale high between the gauges is not a large white placard.
  hi.box('base',0x353736,x(.139),1.010,z(.036),.018,.030,.046);
  hi.box('base',0x542c32,x(.127),1.010,z(.036),.003,.018,.024);
  hi.box('base',0x3e4140,x(.138),.950,z(-.355),.013,.120,.068);
  hi.box('base',0x2e3031,x(.13),.950,z(-.354),.003,.100,.051);

  hi.tag('switches',x(.107),.859,z(.32),.169,.042,-1,0);
  // Sustained green lamp between the dials, two rows of amber annunciator covers above.
  hi.box('base',0x272f2e,x(.131),1.011,z(-.139),.025,.034,.277);
  for(let i=0;i<7;i++)for(let j=0;j<2;j++)hi.box('base',j?0x7e6b50:0x6d5743,x(.116),1.003+j*.016,z(-.25+i*.037),.003,.012,.03);
  hi.rod('metal',0x94958c,x(.126),.930,z(-.139),x(.11),.930,z(-.139),.024,16);
  hi.rod('cabTop',0x2c6947,x(.108),.930,z(-.139),x(.103),.930,z(-.139),.020,16);
  // Short left-hand return of the wraparound desk at the window, unlike the long right cabinet.
  b.loft('cabTop',hood,-1.110,[[.760,9.293,.560,.146,.031],[.830,9.28,.580,.148,.032],[.920,9.27,.560,.145,.039],[1.010,9.31,.480,.151,.043],[1.045,9.35,.38,.146,.047]],4);
  hi.box('cabTop',0x606664,9.282,.870,-1.028,.444,.081,.011);
  for(let k=0;k<4;k++){const ux=9.178+k*.047;
   hi.box('base',0x343a3c,ux,.945,-1.030,.031,.050,.016);
   hi.rod('metal',0xa5a69e,ux,.945,-1.020,ux+.006,.961,-1.009,.004,6);
  }
  hi.box('cabTop',0x484f50,x(-.01),.920,z(-.505),.36,.160,.040,0,0,-.06);
  for(let k=0;k<4;k++)hi.box('base',0x252c2d,x(-.09+k*.036),.935,z(-.481),.017,.043,.012,0,0,-.13);
  for(let j=0;j<2;j++)hi.box('base',0x9c9f94,x(-.084),.851,z(-.269+j*.11),.114,.013,.059);
  hi.box('base',0xa75249,x(-.146),.805,z(-.002),.006,.016,.017);
 }else{
  hi.box('base',0x252c2c,x(.121),1.012-drop,z(.171),.042,.19,.149);
  hi.tag('cabmonitor',x(.095),1.013-drop,z(.171),.139,.141,-d,0);
  hi.tag('switches',x(.142),.847,z(.062),.315,.073,-d,0);
  hi.tag('chart',x(.116),1.011-drop,z(.291),.103,.202,-d,0)
 }
 if(g){
  // Distinct shapes: a short longitudinal hand control on the left and a low
  // horizontal black grip on the right. They are display geometry, not driving instructions.
  hi.round('metal',0x9e9e91,x(-.018),.887,z(-.285),.166,.014,.111,.006,2);
  hi.box('base',0x343938,x(-.018),.896,z(-.285),.141,.008,.075);
  hi.box('base',0x68716a,x(-.017),.901,z(-.283),.117,.005,.014);
  hi.rod('metal',0x888c84,x(-.048),.902,z(-.283),x(.001),.954,z(-.283),.014,10);
  hi.round('base',0x3b4241,x(.003),.956,z(-.283),.041,.026,.055,.012,4);
  hi.round('metal',0xb4b5a8,x(-.013),.888,z(.248),.147,.014,.21,.006,2);
  hi.box('base',0x323738,x(-.012),.898,z(.249),.118,.011,.169);
  hi.rod('metal',0x767b75,x(.008),.9,z(.255),x(.014),.932,z(.262),.016,11);
  hi.round('base',0x303736,x(.007),.938,z(.24),.055,.034,.172,.015,4);
  for(const [u,y,q] of [[-.395,.915,.017],[-.362,.895,.009],[-.128,.907,.014],[.042,.922,.023],[.14,.905,.013]]){
   hi.rod('metal',0xa9aca1,x(.042),.882,z(u),x(.044),y,z(u),q,10);
   hi.rod('base',u<0?0x404340:0xc4b66a,x(.044),y,z(u),x(.044),y+.006,z(u),q*.74,10);
  }
  for(let j=0;j<5;j++)hi.box('base',j===2?0xf5ecbb:0xc1c5bb,x(-.043+j*.013),.902,z(-.218),.009,.002,.032);
 }else for(const k of [-1,1]){
  const u=k*.252;
  hi.box('base',0x232827,x(-.021),.891,z(u),.203,.046,.132);
  hi.rod('metal',0xaca995,x(-.008),.899,z(u),x(-.064),1.005,z(u),.015,10);
  hi.rod('base',0x212224,x(-.064),1.005,z(u-.066),x(-.064),1.005,z(u+.066),.023,10);
  hi.rod('base',k===-1?0x945632:0x832f21,x(-.044),.903,z(u+k*.098),x(-.044),.933,z(u+k*.098),.017,9)
 }
 for(let k=0;k<(g?5:9);k++){
  const u=g?(-.157+.071*k):.038*(k-4);
  hi.box('base',g?0x6e7371:0x282a29,x(.074),.886,z(u),.037,.013,.028);
  hi.rod('base',[0x9a9582,0x978f77,0x586f58][k%3],x(.059),.896,z(u),x(.065),.91,z(u),.008,7);
 }
 // Right-side inactive cabinet, divider rails and blinds differ between the two ends.
 if(g){
  // From 1C the black assistant's-side ledge is continuous to the glazing:
  // front and side counters enclose a recessed access bay. Keep the false
  // free-standing tall railing from the recovered prototype out of this view.
  const raw=0x545c5d,lip=0x333b3e,deck=0x6e7875;
  // It ends ahead of the crew door on that side (opening 8.05-8.61): the way in stays clear to the floor.
  const x0=8.70,x1=10.25,x2=9.26,x3=9.82,z0=.001,z1=1.16,z2=.196,z3=.985,cy=.786;
  b.box('base',0x727a76,(x0+10.085)/2,.322,.567,10.085-x0,.644,1.176);
  b.box('base',0x69716e,x0+.012,.704,(z0+z1)/2,.024,.122,z1-z0);
  function panel(a,c,l,r){if(c>a&&r>l)b.box('cabTop',0x69716e,(a+c)/2,cy,(l+r)/2,c-a,.046,r-l)}
  panel(x0,x2,z0,z1);panel(x3,x1,z0,z1);panel(x2,x3,z0,z2);panel(x2,x3,z3,z1);
  for(const x of [x2,x3])b.box('base',lip,x,.732,(z2+z3)/2,.022,.126,z3-z2+.014);
  for(const z of [z2,z3])b.box('base',raw,(x2+x3)/2,.732,z,x3-x2,.126,.017);
  b.box('base',0x454d50,(x2+x3)/2,.665,(z2+z3)/2,x3-x2,.017,z3-z2);
  hi.box('metal',0x7e8682,x0+.115,cy+.025,(z0+z1)/2,.008,.003,z1-z0-.015);
  for(const x of [x2,x3])hi.box('metal',0x626965,x,cy+.025,(z2+z3)/2,.014,.005,z3-z2+.019);
  hi.box('base',0x444343,9.135,1.700,-.584,.047,.18,.900,0,0,.068);
  hi.rod('metal',0x67665b,9.114,1.597,-1.040,9.114,1.597,-.125,.016,12);
  // Locker between the partition and the crew door, clear of its opening (from x = 8.05).
  hi.box('base',0x818680,7.690,.467,-1.153,.600,.927,.333);
  hi.box('base',0xaba897,7.690,.936,-1.144,.640,.052,.349)
 }else{
  b.round('base',0x898d89,-9.935,.376,-.784,.481,.734,.636,.048,4);
  b.round('base',0x4b5153,-9.913,.773,-.779,.546,.071,.667,.031,3);
  hi.rod('metal',0x93958b,-9.62,.222,-.469,-9.62,1.779,-.469,.019,8);
  hi.box('base',0x4b4842,-9.987,1.791,.757,.038,.135,.637)
 }
}
export function cockpit(ctx) {
 if(!ctx.s.cab)return;
 partition(ctx);floor(ctx);operator(ctx)
}

