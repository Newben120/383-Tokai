import {Batch} from './mesh.js';
import {doorTravel} from './layout.js';
const wall=0xe7e7e1,base=0xcac7bf,steel=0xb4b1a9,matte=0x8e8f8d,edge=0x5e6367;
function portal(ctx,p,i){
 const {s,b,hi,mat,near,slides}=ctx,{x,w,end,front,side}=p;
 const throughView=s.no===6&&!end&&!front;
 const h=end?1.848:1.783,face=front?-1:1,sheet=new Batch(mat),W=w+.011,k=W*.5;
 for(const d of [-1,1]){
  const L=1.32-w*.5;
  if(throughView){
   const z0=w*.5,z1=1.32,u=z0+.042,v=1.267,bot=.763,top=1.699;
   const panel=(a,b0,lo,hi0)=>b.box('base',0xe1e2d5,x,(lo+hi0)/2,d*(a+b0)/2,.071,hi0-lo,b0-a);
   panel(z0,z1,0,bot);panel(z0,z1,top,1.8);panel(z0,u,bot,top);panel(v,z1,bot,top);
   for(const z of [u,v])b.box('metal',0xb8b8a6,x,(top+bot)*.5,d*z,.079,top-bot,.021);
   for(const y of [bot,top])b.box('metal',0xb9bbaa,x,y,d*(u+v)*.5,.082,.019,v-u+.023);
   b.face('cabglass',0xe8eeee,x,(top+bot)/2,d*(u+v)/2,v-u,top-bot,1,0);
   const z=d*.777,xt=x+.047;
   hi.round('base',0xbebdad,xt,.282,z,.091,.164,.916,.017,2);
   ctx.wallFits.push({x:xt,z,d:1});
  }else b.box('base',wall,x,.9,d*(1.32-L*.5),.071,1.8,L);
  b.box('base',0xd6d5d0,x,1.884,d*(1.24-.5*(L-.08)),.07,.168,L-.08);
  b.box('base',0xc6c5be,x,.073,d*(1.32-L*.5),.083,.146,L);
  b.box('metal',steel,x,.918,d*w*.5,.089,1.836,.024);
  hi.box('base',0x868887,x,.91,d*(w*.5-.012),.059,1.82,.007);
  hi.box('base',0xaca99f,x+.0369,.943,d*(w*.5+.135),.002,1.565,.0032);
  hi.box('base',0xaca99f,x-.0369,.943,d*(w*.5+.135),.002,1.565,.0032);
 }
 b.box('base',wall,x,(h+2.077)*.5,0,.078,2.077-h,1.982);
 b.box('base',0xd4d0ca,x,(h+1.99)*.5,0,.079,1.99-h,2.372);
 b.box('base',0x5c6061,x,h-.013,0,.062,.025,w);
 b.box('metal',steel,x,.005,0,.094,.01,w+.008);
 // Independent pocket leaf: clear vertical slit and pull on end-of-car pass doors.
 const pane=throughView?.653:end?.323:.286,low=throughView?.766:end?.74:.284,high=throughView?1.692:end?1.615:1.682,zc=end?0:-side*.021;
 const color=end?0xc6c4b9:s.green?0xa7b1a5:0xffffff;
 if(end||throughView){
  const skin=throughView?'doorFace':'base';
  sheet.box(skin,color,0,low*.5,0,.024,low,W);
  sheet.box(skin,color,0,(high+h)*.5,0,.024,h-high,W);
  for(const d of [-1,1]){
   const z0=zc+d*pane*.5,z1=d*k,zi=(z0+z1)*.5;
   sheet.box(skin,color,0,(low+high)*.5,zi,.024,high-low,Math.abs(z0-z1));
   sheet.box('metal',steel,0,(low+high)*.5,z0,.035,high-low,.026);
   sheet.box('base',0x5a5852,0,(low+high)*.5,z0-d*.014,.036,high-low,.005);
  }
  for(const y of [low,high])sheet.box('metal',steel,0,y,zc,.034,.022,pane+.027);
  sheet.face('glass',0xbbc5bb,0,(low+high)*.5,zc,pane,high-low,1,0);
 }else{
  // Genuine capsule aperture: no opaque box under the glass. Short strips form
  // a continuous pressed sheet with real thickness, silver extrusion and gasket.
  const R=pane*.5,N=10,ys=[{y:0,w:0},{y:low,w:0}],sides=[[],[]];
  for(let i=1;i<=N;i++){const t=Math.PI*.5*i/N;ys.push({y:low+R*(1-Math.cos(t)),w:R*Math.sin(t)})}
  for(let i=0;i<=N;i++){const t=Math.PI*.5*i/N;ys.push({y:high-R+R*Math.sin(t),w:R*Math.cos(t)})}
  ys.push({y:h,w:0});
  for(let i=1;i<ys.length;i++){
   const l=ys[i-1],u=ys[i];
   for(const d of [-1,1]){
    const a=zc+d*l.w,z=zc+d*u.w,ex=d*k;
    for(const f of [-1,1]){
     const x=f*.014;
     const q=[[x,l.y,a],[x,l.y,ex],[x,u.y,ex],[x,u.y,z]];
     // For +Z strip, z increases first => -X; reverse as needed.
     if(d===f)q.reverse();
     sheet.quad(s.green?'base':'doorFace',color,...q,[a*1.88,l.y*1.88,ex*1.88,u.y*1.88]);
    }
    if(i>1&&i<ys.length-1){
     sheet.rod('metal',0xc5c8bd,0,l.y,a,0,u.y,z,.013,9);
     sheet.rod('base',0x575955,0,l.y,a-d*.006,0,u.y,z-d*.006,.008,6);
    }
   }
   if(u.w||l.w)sheet.quad('glass',0x9fadb0,[0,l.y,zc+l.w],[0,l.y,zc-l.w],[0,u.y,zc-u.w],[0,u.y,zc+u.w]);
  }
 }
 for(const d of [-1,1])sheet.box('metal',0x717675,0,h*.5,d*k,.031,h,.009);
 sheet.box('metal',steel,0,.08,0,.028,.158,W-.012);
 if(s.green&&!end)for(const d of [-1,1])sheet.tag('greenmark',d*.01485,.905,.247,.12,.12,d,0);
 if(end)for(const d of [-1,1]){
  const z=-side*(w*.5-.093);
  sheet.box('base',0x7a7b75,d*.014,.947,z,.006,.295,.075);
  sheet.rod('metal',0xdcdcd0,.018*d,.82,z,.018*d,1.076,z,.009);
 }
 const door=sheet.finish(near,'door-'+(end?'through':'saloon')+i);door.position.x=x;
 slides.push(m=>{door.position.z=side*doorTravel(w)*(m.saloon??1)});
 if(!end){
  // Passenger-information LED is not a rollsign. Independent example text, never mapped to historical headmarks.
  b.box('base',0x767b77,x+face*.05,1.896,0,.036,.194,1.572);
  b.box('base',0x202628,x+face*.071,1.896,0,.013,.173,1.542);
  b.box('base',0x323a40,x+face*.079,1.91,0,.004,.136,1.124);
  hi.face('led',0xffffff,x+face*.083,1.913,0,1.082,.111,face,0);
  hi.tag('car'+s.no,x+face*.081,1.897,face*.655,.148,.146,face,0);
  hi.tag('nosmoke',x+face*.081,1.9,-face*.657,.102,.101,face,0);
  hi.face('glass',0xa0b4c0,x+face*.086,1.918,0,1.502,.137,face,0);
  for(let k=-2;k<=2;k++)hi.rod('metal',0x88837a,x+face*.062,1.778,k*.174,x+face*.068,1.778,k*.174,.006);
  if(!throughView)hi.tag('carNo'+s.no,x+face*.041,1.68,-face*.873,.283,.064,face,0);
  if(!throughView)hi.tag('sheet',x+face*.041,1.423,face*.896,.407,.198,face,0);
  if(s.no===2&&front)hi.tag('wheelchair',x+face*.042,1.584,.713,.1,.1,face,0);
  for(const d of [-1,1]){
   const z=d*(w*.5+.064);
   hi.wire('metal',0xc0bdb4,[[x+face*.038,.841,z],[x+face*.082,.86,z],[x+face*.082,1.394,z],[x+face*.038,1.41,z]],.014,8);
  }
 } else {
  hi.tag('car'+s.no,x+face*.042,1.904,0,.104,.104,face,0)
 }
}
function baggage(ctx){
 const {s,hi,b,near,mat,slides}=ctx,{at,in:d,l}=s.baggage,x=at+d*.5*l;
 for(const side of [-1,1]){
  const z=side*.889;
  // Floor-height bay and one removable intermediate shelf; open to the aisle,
  // with the thin partition protecting the adjacent seat row.
  b.box('base',0xd9d8ca,x,.037,z,l,.069,.84);
  b.box('base',0x777871,x,.075,z,l-.026,.008,.823);
  b.round('base',0xcac8ba,x,.884,z,l-.02,.03,.793,.012,2);
  hi.box('metal',0xa3a199,x,.875,z-side*.395,l-.02,.018,.012);
  const X=at+d*(l-.014);
  b.box('base',0xd8d8cd,X,.807,z,.031,1.611,.845);
  hi.box('metal',0xa7aaa4,X,.808,z-side*.424,.037,1.615,.008);
  for(const q of [-1,1])hi.box('metal',0x727875,at+d*.025,.86,z+q*.31,.059,.036,.062);
  for(const h of [.284,1.266])hi.wire('base',0x8e8c7e,[[X-d*.022,h,z-.10],[X-d*.04,h-.054,z-.124],[X-d*.044,h-.155,z-.111],[X-d*.030,h-.197,z-.1],[X-d*.021,h-.203,z-.098]],.006,5);
  // The wall equipment now uses the same independently pivoting plates
  // as the passenger seats, rather than a fixed brown box.
  const zz=side*.777,xt=X+d*.027;
  hi.round('base',0xbdbbb0,xt,.286,zz,.088,.168,.923,.017,2);
  ctx.wallFits.push({x:xt,z:zz,d});

 }
}
function office(ctx,x0,x1,d,counter,serviceWindow=false){
 const {b,hi}=ctx,L=x1-x0,mid=(x0+x1)*.5;
 b.box('base',0xe0e1db,mid,.442,d*.48,L,.884,.054);
 b.box('base',0xc2c2ba,mid,.067,d*.48,L,.134,.071);
 b.box('base',0xe8e7df,mid,1.89,d*.48,L,.198,.054);
 for(const x of [x0,x1]){
  b.box('base',0xdedfd9,x,.917,d*.895,.044,1.834,.834);
  b.box('base',0xcfcec8,x,1.885,d*.835,.044,.104,.705);
 }
 const start=serviceWindow?x0+.125:x0+.12,end=serviceWindow?x1-.764:x1-.108;
 const side=counter?0xe4e3dd:0xd9d7d1;
 b.box('base',side,mid,1.331,d*.48,L,.936,.049);
 if(counter){
  b.box('base',0xd8d5cc,(start+end)*.5,.919,d*.426,end-start,.047,.144);
  b.box('base',0xdad9ce,(start+end)*.5,1.289,d*.451,end-start,.665,.017);
  for(const x of [start,end])b.box('metal',0x69665d,x,1.29,d*.438,.025,.73,.025);
  for(const h of [.937,1.642])b.box('metal',0x74716a,(start+end)*.5,h,d*.437,end-start+.02,.026,.026);
  for(let j=0;j<15;j++)hi.box('base',0xc2c1b7,(start+end)*.5,1.004+j*.041,d*.441,end-start-.02,.003,.008);
 }
 const xdoor=serviceWindow?x1-.36:mid;
 if(!counter||serviceWindow){
  b.box('base',0xa5a49e,xdoor,.95,d*.446,.58,1.79,.021);
  b.box('base',0xe3e1db,xdoor,.951,d*.43,.552,1.764,.022);
  hi.box('metal',0xaaaca8,xdoor-.196,1.052,d*.409,.047,.159,.03);
  hi.box('metal',0xe5d7bb,xdoor-.154,1.053,d*.381,.121,.022,.031)
 }
}
// Vehicle 2, Nagano end. The photographer looks toward the gangway, with
// the former mobile-sales counter on the left and the empty public-phone
// alcove on the right. See 383_76 and 383_55. External passenger view only.
function formerSalesAndPhone(ctx){
 const {b,hi}=ctx,x0=8.429,x1=9.387,wall=0xd5d5cc,ss=0xa6aaa2,top=0x77776d,xx=x0+.027,inner=.472;
 const r=.255,side=1.319,cx=x0+r,cz=-inner-r,arc=[];
 for(let i=0;i<=13;i++){const a=Math.PI-i*Math.PI/26;arc.push([cx+r*Math.cos(a),cz+r*Math.sin(a)]);}
 const footprint=[[x0,-side],...arc,[x1,-inner],[x1,-side]];
 function block(key,col,points,y0,y1){
  const z=(a,y)=>[a[0],y,a[1]];
  for(let j=0;j<points.length;j++){
   const n=(j+1)%points.length,u=points[j],v=points[n];
   b.quad(key,col,z(u,y0),z(v,y0),z(v,y1),z(u,y1));
  }
  for(let j=1;j<points.length-1;j++){
   b.quad(key,col,z(points[0],y1),z(points[j],y1),z(points[j+1],y1),z(points[j+1],y1));
   b.quad(key,col,z(points[0],y0),z(points[j+1],y0),z(points[j],y0),z(points[j],y0));
  }
 }
 // A curved base and matching canopy reveal the unoccupied counter, rather
 // than a repeated shutter texture. No current shop/trolley/telephone is invented.
 block('metal',0x959990,footprint,.006,.062);block('base',wall,footprint,.062,.905);
 block('metal',0xb4b4a8,footprint,.905,.926);block('base',top,footprint,.926,.943);
 block('base',0xebe5d7,footprint,1.736,1.767);block('base',0xd1cfc4,footprint,1.767,2.006);
 const railArc=arc.map(([x,z])=>[x-.024,.933,z+.031]);
 hi.wire('bright',0xc2c2b7,[[x0-.046,.24,-1.271],[x0-.046,.917,-1.271],[x0-.038,.93,-1.258],...railArc,[x1-.018,.933,-inner+.031],[x1+.004,.935,-inner+.031],[x1+.005,1.004,-inner+.027]],.014,9);
 hi.wire('metal',0x8c8e85,[[x0-.037,.265,-1.266],[x0-.035,.266,-1.315]],.012);
 // Hatches in front/side are on distinct surfaces. Waste inlet and rounded
 // return are visible in the train photograph, not guesses at hidden equipment.
 hi.round('metal',0xa7aaa3,x0-.008,.708,-1.052,.019,.225,.291,.009,2);
 hi.box('base',0xc3c3b7,x0-.019,.71,-1.052,.009,.198,.268);
 hi.box('base',0x535853,x0-.025,.702,-1.052,.002,.131,.219);
 hi.box('base',0xaaada3,x0-.028,.694,-1.052,.003,.115,.20);
 hi.box('base',0xe3e5d9,x0-.032,.708,-1.047,.003,.027,.051);
 hi.rod('base',0x343b3a,x0+.19,.75,-inner+.006,x0+.19,.75,-inner+.048,.055,20);
 hi.rod('base',0xa1aaa4,x0+.19,.75,-inner+.046,x0+.19,.75,-inner+.049,.044,20);
 hi.box('base',0x9da299,x1-.159,.472,-inner+.001,.006,.787,.006);
 hi.rod('metal',0x8c908c,x1-.206,.442,-inner+.002,x1-.206,.442,-inner+.015,.014,11);
 // Inner light canopy, paired small recessed lamps. A folded service screen
 // stays closed behind the open public counter; depth not measured.
 for(const x of [x0+.164,x1-.167]){
  hi.rod('metal',0x878b81,x,1.744,-.849,x,1.727,-.849,.069,15);
  hi.rod('warm',0xffe6bf,x,1.729,-.849,x,1.724,-.849,.054,15);
 }
 b.box('base',0xd0cdc0,(x0+x1)*.5,1.337,-1.298,x1-x0,.797,.037);
 b.box('base',0xd2d0c4,x1-.057,1.334,-.899,.110,.799,.826);
 b.round('base',0xc1beb2,x0+.423,1.339,-1.093,.508,.79,.352,.027,3);
 hi.box('metal',0xa4a396,x0+.553,1.29,-.909,.046,.123,.017);
 hi.box('base',0x73796f,x0+.553,1.292,-.899,.017,.088,.007);
 // Phone was removed. Keep its framed recess, ledge, maintenance doors and
 // horizontal rail; leave the notice holder unlettered.
 const teleX=x0+.008,outer=1.305,wi=outer-inner,zc=(inner+outer)*.5;
 b.round('base',0xd4d4ca,teleX+.211,.401,zc,.445,.795,wi,.036,4);
 b.box('base',0xdadbd0,teleX+.21,1.888,zc,.445,.249,wi);
 b.box('base',0xdadbd0,teleX+.24,1.29,zc,.028,.986,wi);
 for(const sign of [-1,1]){const z=zc+sign*(wi*.5-.038);
  b.box('base',0xe3e3d7,teleX+.121,1.29,z,.24,.972,.065);
  hi.box('metal',0xa4aa9d,teleX+.006,1.286,z-sign*.035,.015,.964,.009);
 }
 for(const y of [.808,1.765])b.box('base',0xe3e1d5,teleX+.121,y,zc,.25,.043,wi-.08);
 b.box('base',0xb5b8ae,teleX+.223,1.516,zc,.019,.285,.402);
 b.box('base',0xe1e2d8,teleX+.208,1.518,zc,.012,.262,.38);
 for(const q of [-1,1]){
  const z=zc+q*wi*.235;hi.box('base',0xb1b3aa,teleX-.013,.396,z,.017,.714,wi*.46);
  hi.box('base',0xd2d3c7,teleX-.027,.396,z,.011,.695,wi*.44)
 }
 hi.box('base',0x3e4442,teleX-.034,.441,zc-.102,.008,.054,.022);
 hi.tag('fire',teleX-.036,.647,zc-.198,.12,.047,-1,0);
 hi.wire('bright',ss,[[teleX+.091,.836,outer],[teleX-.041,.836,outer],[teleX-.053,.831,outer-.015],[teleX-.053,.831,inner+.037],[teleX-.043,.826,inner+.024],[teleX+.011,.823,inner+.024]],.013,10);
 // Interior access beyond both exhibits is intentionally a closed, unmodeled area.
 for(const d of [-1,1])office(ctx,x1+.012,10.223,d,false);
 const panelX=x0+.552;
 b.box('base',wall,panelX,1.306,inner+.025,.334,.948,.05);
 hi.box('base',0xb7b8af,panelX, .487,inner+.024,.334,.579,.054);
 for(const h of [.256,.292,.328,.364,.400])hi.box('base',0x898f86,panelX,h,inner-.006,.243,.012,.003);
 hi.box('base',0xc4c8bd,(x0+10.23)*.5,1.981,0,10.23-x0,.035,.862);
 for(const x of [8.969,9.881]){hi.rod('metal',0xa2a497,x,1.96,0,x,1.947,0,.067,14);hi.rod('warm',0xffe8ba,x,1.948,0,x,1.944,0,.053,14)}
}
export function deck(ctx) {
 const {s,b,hi}=ctx;
 for(let i=0;i<s.portals.length;i++)portal(ctx,s.portals[i],i);
 baggage(ctx);
 if(s.no===2)formerSalesAndPhone(ctx);
 if(s.no===4)for(const d of [-1,1])office(ctx,-10.205,-9.125,d,d===1);
 for(let i=0;i<s.doors.length;i++)for(const d of [-1,1]){
  const {x,w}=s.doors[i],p=x+(x>0?-1:1)*(w*.5+.104);
  hi.wire('metal',0xd2cec4,[[p,.586,d*1.316],[p,.652,d*1.239],[p,1.576,d*1.239],[p,1.636,d*1.316]],.016,9);
  // Cover of the door gear: over the doorway and on over the pocket, as far as the bulkhead.
  const t=s.doors[i].slide,far=x+t*(w*1.5+.030),end=t>0?Math.min(far,x<s.aft?s.aft-.04:s.right):Math.max(far,x>s.fore?s.fore+.04:s.no===6?s.cab.partition+.020:s.left),near0=x-t*(w*.5+.045);
  hi.box('base',0xa39684,(near0+end)*.5,1.931,d*1.248,Math.abs(end-near0),.123,.12);
  hi.tag('caution',x,1.917,d*1.187,.263,.067,0,-d);
  if(i===0&&d>0){
   const zz=.926,x0=x>0?s.fore+.088:s.aft-.088,side=x>0?1:-1;
   hi.box('base',0x943b30,x0,.361,zz,.089,.555,.268);
   hi.rod('base',0xbd3630,x0+side*.052,.115,zz,x0+side*.052,.532,zz,.08,14);
   hi.rod('metal',0x9f9e98,x0+side*.052,.535,zz,x0+side*.052,.593,zz,.033,9);
   hi.box('base',0x39372e,x0+side*.049,.612,zz-.054,.04,.033,.154);
   hi.wire('base',0x2a2e31,[[x0+side*.052,.568,zz+.02],[x0+side*.08,.597,zz+.13],[x0+side*.078,.391,zz+.13]],.012);
   hi.tag('fire',x0+side*.045,.744,zz,.197,.082,side,0);
   hi.box('base',0xe8daac,x0,.744,zz,.086,.092,.219)
  }
 }
}

