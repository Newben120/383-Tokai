/** Nagoya-end coupler of the gangway leading car, Phase 2.1.
 * Read from four registered photographs: A101 head-on (155 px/m at the face),
 * A6 and A7 three-quarter, A205 at a platform (qa/phase21/R/face6_*).
 * Close-coupling head: two rust-brown lugs with bushed holes, a dark hollow guide
 * casting on the observer's left, an open socket on the right, a grey body that
 * rounds down into a thick shank with a winged flange. Below hangs the electrical coupler: khaki case with a
 * round-cornered face, a grey roller cover bulging through its window and side
 * plates with rounded tails. A grey cross member closes the gap behind.
 * Depths behind the face are triangulated to about 2 cm; hidden parts are plain
 * supports, not claimed as surveyed. x < 0 is ahead of the car; z is the
 * observer's right. */
import * as T from 'three';
import {pm,clamp} from './shop.js';
const FACE=-10.765,X=d=>FACE+d;
const mix=(a,b,t)=>a+(b-a)*t;
/** Closed polygon in (z,y), extruded from x0 (front) to x1. Convex outlines. */
function prism(g,c,zy,x0,x1,{back=true,side=c,front=true}={}){
 const P=x=>zy.map(([z,y])=>[x,y,z]),a=P(x0),b=P(x1);
 let cz=0,cy=0;for(const [z,y] of zy){cz+=z/zy.length;cy+=y/zy.length;}
 if(front)g.face(c,a,[-1,0,0]);if(back)g.face(c,b,[1,0,0]);
 for(let i=0;i<zy.length;i++){const j=(i+1)%zy.length,mz=(zy[i][0]+zy[j][0])/2-cz,my=(zy[i][1]+zy[j][1])/2-cy,ez=zy[j][0]-zy[i][0],ey=zy[j][1]-zy[i][1];
  let n=[0,-ez,ey];if(n[1]*my+n[2]*mz<0)n=n.map(v=>-v);g.face(side,[a[i],a[j],b[j],b[i]],n);}
}
/** Outline with individually rounded corners: [z,y,r] going round. */
function rounded(pts,n){
 const out=[],k=pts.length;
 pts.forEach(([z,y,r],i)=>{
  const p=pts[(i+k-1)%k],q=pts[(i+1)%k],u=[p[0]-z,p[1]-y],v=[q[0]-z,q[1]-y],lu=Math.hypot(...u),lv=Math.hypot(...v);
  if(!r){for(let j=0;j<=n;j++)out.push([z,y]);return;}
  const a=[z+u[0]/lu*r,y+u[1]/lu*r],b=[z+v[0]/lv*r,y+v[1]/lv*r],c=[a[0]+v[0]/lv*r,a[1]+v[1]/lv*r];
  for(let j=0;j<=n;j++){const t=j/n*Math.PI/2;out.push([c[0]+(a[0]-c[0])*Math.cos(t)+(b[0]-c[0])*Math.sin(t),c[1]+(a[1]-c[1])*Math.cos(t)+(b[1]-c[1])*Math.sin(t)]);}
 });
 return out;
}
function between(g,c,A,xa,B,xb,want){
 for(let i=0;i<A.length;i++){const j=(i+1)%A.length;
  if(Math.hypot(A[i][0]-A[j][0],A[i][1]-A[j][1])+Math.hypot(B[i][0]-B[j][0],B[i][1]-B[j][1])<1e-6)continue;
  const p=[[xa,A[i][1],A[i][0]],[xa,A[j][1],A[j][0]],[xb,B[j][1],B[j][0]],[xb,B[i][1],B[i][0]]];
  const mz=(A[i][0]+A[j][0])/2,my=(A[i][1]+A[j][1])/2;g.face(c,p,want(mz,my,A[j][0]-A[i][0],A[j][1]-A[i][1]));}
}
/** Smooth skin through rings of points; normals follow the finished surface. */
export function skin(g,c,P,out,{ring=true,t}={}){
 const n=P[0].length,m=P.length,D=(a,b)=>a.map((v,i)=>v-b[i]),f=g.xyz.length/3;let flip=null;
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
  const u=D(P[Math.min(m-1,i+1)][j],P[Math.max(0,i-1)][j]),v=ring?D(P[i][(j+1)%n],P[i][(j+n-1)%n]):D(P[i][Math.min(n-1,j+1)],P[i][Math.max(0,j-1)]);
  let k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...k),o=out(P[i][j]);
  if(l<1e-12)k=o;else{k=k.map(x=>x/l);if(k[0]*o[0]+k[1]*o[1]+k[2]*o[2]<0)k=k.map(x=>-x);}
  g.pt(P[i][j],k,typeof c==='function'?c(i,j):c,t?t(i,j):1);
 }
 for(let i=1;i<m;i++)for(let j=0;j<(ring?n:n-1);j++){
  const q=(j+1)%n,a=f+(i-1)*n+j,b=f+(i-1)*n+q,d=f+i*n+q,e=f+i*n+j,A=P[i-1][j],B=P[i-1][q],C=P[i][q],E=P[i][j];
  const u=D(C,A),v=D(E,B),k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],o=out(A.map((x,z)=>(x+B[z]+C[z]+E[z])/4));
  if(k[0]*o[0]+k[1]*o[1]+k[2]*o[2]>=0)g.ix.push(a,b,d,a,d,e);else g.ix.push(a,d,b,a,e,d);
 }
}
/** Point of a superellipse: exponent p = 2 round ... 8 nearly square. */
const squircle=(w,p)=>{const c=Math.cos(w),s=Math.sin(w),r=1/Math.pow(Math.pow(Math.abs(c),p)+Math.pow(Math.abs(s),p),1/p);return [r*c,r*s];};
/** Convex plate with a broken front edge, as cast. */
function slab(g,c,zy,x0,x1,b=.006){
 const k=zy.length;let a2=0;for(let i=0;i<k;i++){const j=(i+1)%k;a2+=zy[i][0]*zy[j][1]-zy[j][0]*zy[i][1];}
 const s=Math.sign(a2),off=zy.map(([z,y],i)=>{const p=zy[(i+k-1)%k],q=zy[(i+1)%k],n=[[z-p[0],y-p[1]],[q[0]-z,q[1]-y]].map(([u,v])=>{const l=Math.hypot(u,v);return [v*s/l,-u*s/l];}),d=1+n[0][0]*n[1][0]+n[0][1]*n[1][1];return [z-b*(n[0][0]+n[1][0])/d,y-b*(n[0][1]+n[1][1])/d];});
 const P=(l,x)=>l.map(([z,y])=>[x,y,z]),A=P(off,x0),B=P(zy,x0+b*.8),C=P(zy,x1);
 const tri=T.ShapeUtils.triangulateShape(off.map(v=>new T.Vector2(...v)),[]);for(const t of tri)g.face(c,t.map(i=>A[i]),[-1,0,0]);
 for(let i=0;i<k;i++){const j=(i+1)%k,e=[0,-(zy[j][0]-zy[i][0])*s,(zy[j][1]-zy[i][1])*s];g.face(c,[A[i],A[j],B[j],B[i]],[-.7*Math.hypot(...e),e[1],e[2]],1.12);g.face(c,[B[i],B[j],C[j],C[i]],e);}
}
const HY=.830; // height of the head's centre line
/** The projecting guide: a hollow casting. Its square root swells into a rounded
 * snout; four curved ribs remain between large oval openings (A7, A101, A205). */
function guide(g){
 const cy=.826,cz=-.063,H=.0685,x0=X(.012),x1=X(-.070),x2=X(-.212),n=g.near?10:g.mid?5:3;
 const at=(w,u)=>{const x=u<0?mix(x1,x0,-u):mix(x1,x2,u),h=u<=0?H:H*Math.pow(Math.max(0,1-Math.pow(u,1.55)),.80),p=mix(9,2.7,clamp(u*1.25+.10,0,1)),[c,s]=squircle(w,p);return [x,cy+h*s,cz+h*c];};
 const out=([x,y,z])=>[x<x1?-.35*(x1-x)/.14*.1:0,y-cy,z-cz];
 const turn=(a,b,k)=>Array.from({length:k+1},(_,i)=>mix(a,b,i/k));
 skin(g,'castDark',turn(-1,0,2).map(u=>turn(0,1,4*n).slice(0,-1).map(t=>at(t*2*Math.PI,u))),out);
 for(let k=0;k<4;k++){
  const w0=k*Math.PI/2,patch=(s,u)=>at(w0+s*Math.PI/4,u);
  if(!g.mid){skin(g,'castDark',turn(0,1,4).map(u=>turn(-1,1,n).map(s=>patch(s,u))),out,{ring:false});continue;}
  // Polar net from the oval opening to the edges of the quarter.
  const m=g.near?40:20,uc=.40,ru=.245,rs=.60,dir=Array.from({length:m},(_,i)=>{const a=(i+.5)/m*2*Math.PI;return [Math.cos(a),Math.sin(a)];});
  const rim=([c,s])=>[c*rs,uc+s*ru],edge=([c,s])=>{const a=c*rs,b=s*ru,t=Math.min(a>0?1/a:a<0?-1/a:1e9,b>0?(1-uc)/b:b<0?-uc/b:1e9);return [clamp(a*t,-1,1),clamp(uc+b*t,0,1)];};
  const lip=1.10,net=turn(0,1,g.near?6:3).map(t=>dir.map(d=>{const a=rim(d),b=edge(d);return patch(mix(a[0]*lip,b[0],t*t*.4+t*.6),mix(uc+(a[1]-uc)*lip,b[1],t*t*.4+t*.6));}));
  skin(g,'castDark',net,out);
  // Rolled lip and the wall of the opening, then the dark inside.
  const c0=patch(0,uc),axis=[x1-.03,cy,cz],inw=(q,d)=>{const v=axis.map((a,i)=>a-c0[i]),l=Math.hypot(...v);return q.map((a,i)=>a+v[i]/l*d);};
  const r0=net[0],r1=dir.map(d=>{const a=rim(d);return inw(patch(a[0],a[1]),.0035);}),r2=dir.map(d=>{const a=rim(d);return inw(patch(a[0]*.93,uc+(a[1]-uc)*.93),.030);}),hub=p=>{const c=inw(c0,.02);return c.map((v,i)=>v-p[i]);};
  skin(g,'castDark',[r0,r1,r2],p=>{const h=hub(p),o=out(p);return h.map((v,i)=>v+o[i]*.4);},{t:i=>i===2?.45:i===1?.9:1.1});
  const mid=r2.reduce((s,p)=>s.map((v,i)=>v+p[i]/m),[0,0,0]);for(let i=0;i<m;i++)g.face('vent',[r2[i],r2[(i+1)%m],mid],out(mid).map((v,i)=>v-(i?0:.02)));
 }
}
function head(g){
 // Two rust-brown lugs above and below the mouth; dull grey-brown posts beside it.
 const top=[[-.176,.916],[.153,.916],[.153,.970],[.112,.974],[.076,1.003],[-.114,1.003],[-.146,.974],[-.176,.970]];
 const low=[[-.176,.740],[-.176,.690],[-.142,.686],[-.108,.647],[.086,.647],[.116,.686],[.153,.690],[.153,.740]];
 slab(g,'rust',top,X(0),X(.075));slab(g,'rust',low,X(0),X(.075));
 slab(g,'rustGrey',[[.124,.740],[.153,.740],[.153,.916],[.124,.916]],X(.002),X(.075),.004);
 slab(g,'rustGrey',[[-.176,.740],[-.138,.740],[-.138,.916],[-.176,.916]],X(.003),X(.075),.004);
 for(const y of [.956,.701]){
  g.turn('case',[X(.002),y,-.011],[-1,0,0],[[0,.0300],[.007,.0295],[.011,.027],[.012,.0225],[.006,.0215],[.006,.0175],[.010,.0165],[.009,.0135],[-.006,.0125]],g.near?22:12);
  g.turn('vent',[X(-.0015),y,-.011],[-1,0,0],[[0,.0130],[0,0]],g.near?22:12);
 }
 // Socket on the right: four walls running back to a slanted pocket.
 const S=[[.000,.742],[.128,.742],[.128,.914],[.000,.914]],R=[[.018,.764],[.106,.764],[.106,.892],[.018,.892]];
 for(let i=0;i<4;i++){const j=(i+1)%4;g.face(i===1?'rustGrey':'soot',[[X(.004),S[i][1],S[i][0]],[X(.004),S[j][1],S[j][0]],[X(.205),R[j][1],R[j][0]],[X(.205),R[i][1],R[i][0]]],[0,HY-(S[i][1]+S[j][1])/2,.064-(S[i][0]+S[j][0])/2],i===1?.6:1);}
 g.face('vent',R.map(([z,y])=>[X(.205),y,z]),[-1,0,0]);
 // Upright pawl standing in the socket, its top cut on the slant.
 if(g.mid)slab(g,'rustGrey',[[.056,.776],[.100,.762],[.100,.896],[.056,.872]],X(.045),X(.190),.004);
 guide(g);
 // Body: an upright box right behind the face, closed by a chamfered back; the round neck starts
 // from that back and carries a flat collar just inside the opening (A205 close up, A102, A8).
 const n=g.near?36:g.mid?20:12,sec=[[.074,-.012,.829,.1500,.1450,14],[.090,-.012,.829,.1510,.1460,14],[.180,-.012,.829,.1500,.1460,14],[.252,-.011,.829,.1470,.1440,14],[.258,-.011,.829,.1440,.1410,14],[.270,-.010,.829,.1320,.1290,12],[.274,-.009,.828,.1270,.1240,11],[.277,-.002,.823,.1000,.1000,2.4],[.284,0,.822,.0925,.0925,2],[.300,0,.822,.0890,.0890,2],[.345,0,.822,.0885,.0885,2]];
 const at=([d,z,y,w,h,p])=>Array.from({length:n},(_,i)=>{const [c,s]=squircle((i+.5)/n*2*Math.PI,p);return [X(d),y+h*s,z+w*c];});
 skin(g,'castGrey',sec.map(at),([,y,z])=>[0,y-.825,z+.006]);
 g.face('castGrey',at(sec[0]),[-1,0,0]);
 // Rim where the body is bolted to the face, and the cheek on the left.
 slab(g,'castGrey',[[-.172,.700],[.150,.700],[.150,.958],[-.172,.958]],X(.070),X(.096),.005);
 slab(g,'rustGrey',[[-.206,.728],[-.170,.700],[-.170,.918],[-.206,.918]],X(.088),X(.200),.006);
 // Slim neck running into a flat bolted plate, then the draft gear (A205).
 g.rod('shankGrey',[X(.330),.822,0],[X(.434),.820,0],.0885,g.near?30:16,.066);
 slab(g,'shankGrey',rounded([[-.122,.708,.030],[.122,.708,.030],[.122,.934,.030],[-.122,.934,.030]],g.near?5:2),X(.418),X(.440),.004);
 g.rod('castGrey',[X(.450),.820,0],[X(.80),.820,0],.070,g.near?24:14);
 g.box('oiled',X(1.00),.800,0,.42,.20,.36,.02);
 if(!g.mid)return;
 // Uncoupling lever: hooked arm, its roller and the thin hose loop (left); guard rod (right).
 g.wire('khaki',[[X(.150),.866,-.190],[X(.142),.862,-.236],[X(.140),.872,-.268],[X(.140),.892,-.284]],.0105,8);
 g.rod('khaki',[X(.140),.838,-.238],[X(.140),.838,-.274],.0125,10);g.rod('castGrey',[X(.142),.842,-.200],[X(.142),.842,-.240],.0065,6);
 g.wire('hoseBrown',[[X(.170),.856,-.215],[X(.165),.905,-.232],[X(.172),.950,-.218],[X(.190),.985,-.190]],.0080,7);
 g.rod('khaki',[X(.060),.866,.170],[X(.066),.700,.176],.0085,8);
 g.rod('khaki',[X(.060),.872,.150],[X(.060),.872,.182],.0100,8);
 if(g.near)for(const [y,z] of [[.930,.137],[.728,.137],[.930,-.160]])g.rod('castGrey',[X(.070),y,z],[X(.063),y,z],.009,6);
}
/** Electrical coupler under the head. */
function electric(g){
 const z0=-.253,z1=.235,y0=.367,y1=.636,n=g.near?6:3,front=X(-.008),plate=X(.014);
 const outer=rounded([[z0,y1,.014],[z0,y0,.060],[z1,y0,.060],[z1,y1,.014]],n),win=rounded([[-.168,.622,.004],[-.168,.402,.004],[.154,.402,.004],[.154,.622,.004]],n);
 const lip=outer.map(([z,y])=>[z*.985,mix(y,.5,.015)]);
 between(g,'khaki',lip,front,win,front,()=>[-1,0,0]);
 between(g,'khaki',outer,plate,lip,front,(z,y)=>[-.7,y-.5,z]);
 between(g,'khaki',outer,plate,outer,X(.044),(z,y,ez,ey)=>{const s=Math.sign(-ez*(y-.5)+ey*(z+.009))||1;return [0,-ez*s,ey*s];});
 between(g,'soot',win,front,win,X(.055),(z,y,ez,ey)=>{const s=Math.sign(-ez*(y-.5)+ey*(z+.007))||1;return [0,ez*s,-ey*s];});
 // Roller cover: an arc about a horizontal axis, 5 cm proud of the case.
 const r=.141,cx=front+.091,k=g.near?22:10,a0=.865;
 for(let i=0;i<k;i++){
  const t=[mix(-a0,a0,i/k),mix(-a0,a0,(i+1)/k)],p=t.map(a=>[cx-r*Math.cos(a),.512+r*Math.sin(a)]),q=[[p[0][0],p[0][1],-.163],[p[0][0],p[0][1],.149],[p[1][0],p[1][1],.149],[p[1][0],p[1][1],-.163]];
  const f=g.xyz.length/3;for(const [j,v] of q.entries()){const a=t[j<2?0:1];g.pt(v,[-Math.cos(a),Math.sin(a),0],'cover');}
  g.ix.push(f,f+1,f+2,f,f+2,f+3);
  for(const z of [-.163,.149])g.face('soot',[[cx,.512,z],[p[0][0],p[0][1],z],[p[1][0],p[1][1],z]],[0,0,z]);
 }
 // Side plates with rounded tails (A205), and the case between them.
 const tail=[[.016,.632],[.226,.632],[.262,.616],[.278,.580],[.276,.500],[.262,.430],[.232,.382],[.190,.366],[.040,.366],[.016,.392]].map(([d,y])=>[X(d),y]);
 g.plate('caseSide',tail,.226,.016);g.plate('caseSide',tail,-.244,.016);
 g.box('soot',X(.150),.500,-.009,.230,.250,.450);
 g.box('khaki',X(.135),.641,-.009,.240,.014,.470,.003);
 if(!g.mid)return;
 // Two lugs with spring studs carry the case from the head.
 for(const [z,d] of [[-.225,.10],[.198,.10]]){
  g.box('khaki',X(d),.655,z,.120,.014,.092,.003);
  for(const e of [-.034,.034]){g.rod('khaki',[X(d+e),.660,z],[X(d+e),.712,z],.0085,8);g.rod('khaki',[X(d+e),.664,z],[X(d+e),.678,z],.0155,6);g.rod('khaki',[X(d+e),.690,z],[X(d+e),.704,z],.0150,6);}
  g.box('caseSide',X(d+.03),.735,z*.86,.070,.110,.040,.006);
 }
 if(!g.near)return;
 // Latch and pins on the face, screws round its edge.
 g.box('khaki',front-.004,.522,-.196,.012,.050,.030,.002);g.rod('plate',[front-.010,.532,-.182],[front-.030,.530,-.178],.0075,8);
 g.rod('soot',[front-.002,.500,-.205],[front-.002,.432,-.205],.0042,6);
 g.box('khaki',front-.002,.552,.194,.008,.090,.060,.002);g.rod('khaki',[front-.003,.468,.168],[front-.003,.468,.222],.0055,6);
 for(const [z,y] of [[-.228,.604],[-.222,.408],[-.110,.384],[0,.384],[.100,.384],[.205,.412],[.214,.602]])g.rod('oiled',[front,y,z],[front-.006,y,z],.0052,6);
 for(const y of [.470,.560])for(const d of [.10,.20])g.pin('khaki',1,X(d),y,.234,.0070,.007);
 g.rod('khaki',[X(.03),.585,.236],[X(.03),.585,.262],.0075,8);
}
/** What shows through the opening round the coupler. */
function surroundings(g){
 // Grey cross member just behind the skirt sheet, seen through its opening (A205), interrupted by the coupler.
 prism(g,'beamGrey',[[-.60,.574],[-.262,.574],[-.262,.652],[-.60,.652]],-10.350,-10.225);
 prism(g,'beamGrey',[[.306,.574],[.60,.574],[.60,.652],[.274,.652],[.274,.612]],-10.350,-10.225);
 // Unlit depth behind the opening: nothing of the far side shows past the coupler.
 g.box('soot',-9.94,.70,0,.05,.80,2.02);for(const s of pm)g.box('soot',-10.07,.70,s*.80,.24,.72,.03);
 if(!g.mid)return;
 // Upright carriers of the draft gear, left and right (depth estimated).
 g.box('khaki',-10.215,.786,-.282,.060,.232,.080,.006);g.box('khaki',-10.190,.694,-.300,.090,.040,.150,.005);
 g.box('castDark',-10.180,.782,.402,.080,.240,.074,.006);g.box('castDark',-10.200,.884,.330,.040,.026,.220,.004);
 g.face('khaki',[[-10.225,.872,.205],[-10.225,.872,.330],[-10.225,.800,.292],[-10.225,.820,.225]],[-1,0,0]);
 g.box('khaki',-10.170,.780,.505,.070,.190,.092,.006);g.box('soot',-10.212,.785,.462,.020,.150,.022);
 g.box('khaki',-10.200,.905,.545,.040,.060,.050,.004);
 for(const s of pm){g.box('soot',-10.08,.985,s*.40,.30,.070,.090,.006);g.rod('khaki',[-10.24,.640,s*.44],[-10.24,.700,s*.44],.014,8);}
 g.box('rustbox',-10.180,.410,.446,.200,.218,.176,.008);
 // Two brown hoses hang on the left and turn back beneath the coupler.
 g.cable('hoseBrown',[[-10.12,.66,-.420],[-10.20,.560,-.440],[-10.24,.505,-.430],[-10.27,.390,-.365],[-10.26,.340,-.310],[-10.16,.345,-.250]],.0165,g.near?9:6,g.near?20:10);
 g.cable('hoseBrown',[[-10.10,.44,-.345],[-10.22,.385,-.310],[-10.27,.315,-.265],[-10.27,.305,-.200],[-10.22,.370,-.165],[-10.12,.44,-.150]],.0165,g.near?9:6,g.near?20:10);
 g.cable('hoseBrown',[[-10.14,.66,-.500],[-10.24,.52,-.500],[-10.26,.42,-.506],[-10.18,.33,-.50]],.0150,6,10);
 if(!g.near)return;
 g.rod('khaki',[-10.395,.668,-.395],[-10.395,.668,-.335],.0150,8);g.rod('khaki',[-10.394,.560,-.375],[-10.394,.530,-.375],.0070,6);
 for(const z of [.37,.40])for(const y of [.70,.86])g.rod('khaki',[-10.222,y,z],[-10.230,y,z],.0070,6);
}
/** Stands in the open mouth of the apron, not under the floor: it keeps the sky and the light from ahead. */
export function gateCoupler(g){g.open=true;head(g);electric(g);surroundings(g);g.open=false;}
