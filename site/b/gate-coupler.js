/** Nagoya-end coupler of the gangway leading car, Phase 2.1.
 * Read from four registered photographs: A101 head-on (155 px/m at the face),
 * A6 and A7 three-quarter, A205 at a platform (qa/phase21/R/face6_*).
 * Close-coupling head: rust-brown face with two pinned ears, a hollow pyramid on
 * the observer's left, an open socket on the right, a grey box body and a round
 * drawbar with a flange. Below hangs the electrical coupler: khaki case with a
 * round-cornered face, a grey roller cover bulging through its window and side
 * plates with rounded tails. A grey cross member closes the gap behind.
 * Depths behind the face are triangulated to about 2 cm; hidden parts are plain
 * supports, not claimed as surveyed. x < 0 is ahead of the car; z is the
 * observer's right. */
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
const HY=.830; // height of the head's centre line
function head(g){
 // Face frame: posts either side of the mouth, and the two ears.
 const top=[[-.176,.918],[.153,.918],[.153,.972],[.110,.974],[.074,1.004],[-.116,1.004],[-.146,.974],[-.176,.972]];
 const low=[[-.176,.738],[.153,.738],[.153,.690],[.116,.686],[.086,.646],[-.108,.646],[-.142,.686],[-.176,.690]];
 prism(g,'rust',top,X(0),X(.075));prism(g,'rust',low,X(0),X(.075));
 prism(g,'rust',[[.128,.738],[.153,.738],[.153,.918],[.128,.918]],X(.002),X(.075));
 prism(g,'castGrey',[[-.176,.738],[-.154,.738],[-.154,.918],[-.176,.918]],X(.004),X(.075));
 for(const [y,s] of [[.956,1],[.701,1]]){
  g.turn('khaki',[X(.002),y,-.011],[-1,0,0],[[0,.027],[.010,.026],[.012,.023],[.012,.0165],[-.006,.0155]],g.near?20:10);
  g.turn('vent',[X(.010),y,-.011],[-1,0,0],[[0,.0158],[0,0]],g.near?20:10);
 }
 // Socket on the right: four walls running back to a slanted pocket.
 const S=[[.000,.742],[.128,.742],[.128,.914],[.000,.914]],R=[[.018,.764],[.106,.764],[.106,.892],[.018,.892]];
 for(let i=0;i<4;i++){const j=(i+1)%4;g.face('soot',[[X(.004),S[i][1],S[i][0]],[X(.004),S[j][1],S[j][0]],[X(.205),R[j][1],R[j][0]],[X(.205),R[i][1],R[i][0]]],[0,HY-(S[i][1]+S[j][1])/2,.064-(S[i][0]+S[j][0])/2]);}
 g.face('vent',R.map(([z,y])=>[X(.205),y,z]),[-1,0,0]);
 if(g.mid)prism(g,'castGrey',[[.052,.786],[.102,.772],[.102,.884],[.052,.868]],X(.060),X(.200));
 // Hollow pyramid on the left. Four ribs run to the nose; pockets between them.
 const back=[[-.153,.744],[-.003,.744],[-.003,.912],[-.153,.912]],mid=[[-.150,.752],[-.012,.752],[-.012,.904],[-.150,.904]],nose=[[-.100,.808],[-.060,.808],[-.060,.848],[-.100,.848]];
 const at=(ring,x)=>ring.map(([z,y])=>[x,y,z]);
 const A=at(back,X(.012)),M=at(mid,X(-.092)),N=at(nose,X(-.212)),c=[X(-.05),HY,-.08];
 const wall=(p,q,mat,cut)=>{for(let i=0;i<4;i++){const j=(i+1)%4,quad=[p[i],p[j],q[j],q[i]],m=quad.reduce((s,v)=>s.map((k,d)=>k+v[d]/4),[0,0,0]);
  const out=[i%2?0:0,m[1]-c[1],m[2]-c[2]],dir=[-.25*Math.hypot(out[1],out[2]),out[1],out[2]];
  if(!cut||!g.mid){g.face(mat,quad,dir);continue;}
  // Pocket: rim, sloping sides and a dark floor.
  const lerp=(u,v)=>{const a=quad[0].map((k,d)=>mix(k,quad[1][d],u)),b=quad[3].map((k,d)=>mix(k,quad[2][d],u));return a.map((k,d)=>mix(k,b[d],v));};
  const rim=[lerp(.17,.12),lerp(.83,.12),lerp(.80,.62),lerp(.20,.62)],L=Math.hypot(...dir),deep=rim.map(v=>{const w=v.map((k,d)=>k-dir[d]/L*.032);return w.map((k,d)=>mix(k,m[d]-dir[d]/L*.032,.18));});
  for(let e=0;e<4;e++){const f=(e+1)%4;g.face(mat,[quad[e],quad[f],rim[f],rim[e]],dir);const mm=rim[e].map((k,d)=>(k+rim[f][d])/2),ct=rim.reduce((s,v)=>s.map((k,d)=>k+v[d]/4),[0,0,0]);g.face('soot',[rim[e],rim[f],deep[f],deep[e]],ct.map((k,d)=>k-mm[d]));}
  g.face('vent',deep,dir);
 }};
 wall(A,M,'castGrey',false);wall(M,N,'castGrey',true);
 g.face('castGrey',N,[-1,0,0]);
 // Body: cheek on the left, box, stepped shoulder and bolt heads.
 g.box('castGrey',X(.185),.828,-.012,.222,.288,.326,.012);
 g.box('castGrey',X(.150),.822,-.188,.118,.190,.034,.008);
 g.box('castGrey',X(.205),.980,-.012,.166,.030,.250,.008);
 g.box('castGrey',X(.215),.672,.000,.150,.034,.272,.008);
 // Round shank with its flange and the draft gear behind.
 g.rod('castGrey',[X(.290),.812,0],[X(.448),.806,0],.084,g.near?26:14);
 g.turn('castGrey',[X(.440),.803,0],[1,0,0],[[0,.084],[0,.099],[.034,.099],[.034,.066],[.33,.066]],g.near?26:14);
 g.box('oiled',X(.95),.800,0,.42,.20,.36,.02);
 if(!g.mid)return;
 // Uncoupling lever and its little crank (left), guard rod (right).
 g.rod('khaki',[X(.120),.872,-.205],[X(.120),.872,-.272],.0095,8);
 g.wire('khaki',[[X(.120),.872,-.268],[X(.116),.905,-.272],[X(.118),.945,-.258],[X(.124),.975,-.240]],.0085,7);
 g.box('khaki',X(.112),.862,-.262,.030,.024,.046,.004);
 g.rod('khaki',[X(.060),.866,.170],[X(.066),.700,.176],.0085,8);
 g.rod('khaki',[X(.060),.872,.150],[X(.060),.872,.182],.0100,8);
 for(const z of [-.13,.11])g.rod('castGrey',[X(.13),1.000,z],[X(.13),.990,z],.013,6);
 if(g.near)for(const y of [.772,.884])for(const x of [.11,.20,.27]){g.pin('khaki',1,X(x),y,.151,.0085,.010);g.pin('khaki',-1,X(x),y,-.205+(x>.12?.030:0),.0085,.008);}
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
 g.plate('castGrey',tail,.226,.016);g.plate('castGrey',tail,-.244,.016);
 g.box('soot',X(.150),.500,-.009,.230,.250,.450);
 g.box('khaki',X(.135),.641,-.009,.240,.014,.470,.003);
 if(!g.mid)return;
 // Two lugs with spring studs carry the case from the head.
 for(const [z,d] of [[-.225,.10],[.198,.10]]){
  g.box('khaki',X(d),.655,z,.120,.014,.092,.003);
  for(const e of [-.034,.034]){g.rod('khaki',[X(d+e),.660,z],[X(d+e),.712,z],.0085,8);g.rod('khaki',[X(d+e),.664,z],[X(d+e),.678,z],.0155,6);g.rod('khaki',[X(d+e),.690,z],[X(d+e),.704,z],.0150,6);}
  g.box('castGrey',X(d+.03),.735,z*.86,.070,.110,.040,.006);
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
 // Grey cross member behind the skirt opening, interrupted by the coupler.
 prism(g,'beamGrey',[[-.60,.574],[-.262,.574],[-.262,.646],[-.60,.646]],-10.390,-10.250);
 prism(g,'beamGrey',[[.306,.574],[.60,.574],[.60,.646],[.274,.646],[.274,.612]],-10.390,-10.250);
 // Unlit depth behind the opening: nothing of the far side shows past the coupler.
 g.box('soot',-9.94,.72,0,.05,.82,2.02);for(const s of pm)g.box('soot',-10.07,.70,s*.80,.24,.72,.03);
 if(!g.mid)return;
 // Upright carriers of the draft gear, left and right (depth estimated).
 g.box('khaki',-10.215,.786,-.282,.060,.232,.080,.006);g.box('khaki',-10.190,.694,-.300,.090,.040,.150,.005);
 g.box('khaki',-10.180,.782,.402,.080,.240,.074,.006);g.box('khaki',-10.200,.884,.330,.040,.026,.220,.004);
 g.face('khaki',[[-10.225,.872,.205],[-10.225,.872,.330],[-10.225,.800,.292],[-10.225,.820,.225]],[-1,0,0]);
 g.box('khaki',-10.170,.780,.505,.070,.190,.092,.006);g.box('soot',-10.212,.785,.462,.020,.150,.022);
 g.box('khaki',-10.200,.905,.545,.040,.060,.050,.004);
 for(const s of pm){g.box('castGrey',-10.08,.985,s*.40,.30,.070,.090,.006);g.rod('khaki',[-10.24,.640,s*.44],[-10.24,.700,s*.44],.014,8);}
 g.box('rustbox',-10.180,.410,.446,.200,.218,.176,.008);
 // Two brown hoses hang on the left and turn back beneath the coupler.
 g.cable('hoseBrown',[[-10.12,.66,-.420],[-10.20,.560,-.440],[-10.24,.505,-.430],[-10.27,.390,-.365],[-10.26,.340,-.310],[-10.16,.345,-.250]],.0165,g.near?9:6,g.near?20:10);
 g.cable('hoseBrown',[[-10.10,.44,-.345],[-10.22,.385,-.310],[-10.27,.315,-.265],[-10.27,.305,-.200],[-10.22,.370,-.165],[-10.12,.44,-.150]],.0165,g.near?9:6,g.near?20:10);
 g.cable('hoseBrown',[[-10.14,.66,-.500],[-10.24,.52,-.500],[-10.26,.42,-.506],[-10.18,.33,-.50]],.0150,6,10);
 if(!g.near)return;
 g.rod('khaki',[-10.395,.668,-.395],[-10.395,.668,-.335],.0150,8);g.rod('khaki',[-10.394,.560,-.375],[-10.394,.530,-.375],.0070,6);
 for(const z of [.37,.40])for(const y of [.70,.86])g.rod('khaki',[-10.222,y,z],[-10.230,y,z],.0070,6);
}
export function gateCoupler(g){head(g);electric(g);surroundings(g);}
