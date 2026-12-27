// Lavatories, gentlemen's rooms and washrooms of cars 1, 3 and 5, with the passage between them.
// Car 1 from 383_60, 61, 63, 64 and od 30; car 5 from 383_77-80 (six-car set, April 2026: grey splash board, steel cupboard, no lid; od 32 and
// tl 04 show the other trim of the short sets); car 3 from od 34, 36 and 383_81, 82; the gentlemen's room from od 38, 40, 383_58, 59 and
// sev 28; the washrooms from od 42, 44, 383_56, 57, 65, 66 and sev 12, 29 (docs/phase3/REFERENCES.md). Lengths are read against doors and tiles.
import * as T from 'three';
import {Batch,group} from './mesh.js';
import {wcTravel} from './layout.js';
import {PAINT,Wall,sheet,downlight} from './parts.js';
import {cupboard,lid,capsuleLeaf} from './deck.js';
import {reflect} from './mirror.js';
const CEIL=1.9915,BEND=1.50,OUT=1.303,TOPZ=1.128,PAN=.330,TRIM=PAINT.trim,RUBBER=0x1f2122,CERAMIC=0xf4f3ea,CHROME=PAINT.chrome;
const HALF=.0235;
/** Half depth of the upright lining at height y: it leans in above the bend. */
const lean=y=>y<BEND?OUT:OUT-(OUT-TOPZ)*(y-BEND)/(CEIL-BEND);
/** Four walls of an enclosed room, seen from within, over a grey tray that is turned up along the walls. */
function room({hi},x0,x1,d,zi,{wall,pan=0x8d918c,tile,lay=0,door,joints=[],outer=true}){
 const go=(key,c,a,e,y0,y1)=>{const P=[a,e].map(([x,z])=>[x,d*z]);if(d<0)P.reverse();sheet(hi,key,c,P,y0,y1);};
 const ends=(y0,y1,key,c,k)=>{go(key,c,[x1-k,zi],[x1-k,OUT-k],y0,y1);go(key,c,[x0+k,OUT-k],[x0+k,zi],y0,y1);};
 ends(0,PAN,'laminate',pan,.012);ends(PAN,CEIL,'laminate',wall,0);
 const inner=(key,c,y0,y1,k)=>{const S=door?[[x0,door[0]],[door[1],x1]]:[[x0,x1]];for(const [a,e] of S)if(e-a>.01)go(key,c,[a,zi+k],[e,zi+k],y0,y1);};
 inner('laminate',pan,0,PAN,.012);inner('laminate',wall,PAN,CEIL,0);if(door)go('laminate',wall,[door[0],zi],[door[1],zi],door[2],CEIL);
 if(outer){go('laminate',pan,[x1,OUT-.012],[x0,OUT-.012],0,PAN);
  hi.skin('laminate',wall,[PAN,BEND-.035,BEND-.012,BEND+.012,BEND+.035,CEIL].map(y=>[x1,x0].map(x=>[x,y,d*Math.min(lean(y),lean(BEND+.012)+.006)])),{closed:false,uv:5,flip:d<0});
  hi.pipe('base',pan,[[x0,PAN,d*(OUT-.006)],[x1,PAN,d*(OUT-.006)]],.0075,6,{caps:false});
  for(const x of [x0+.006,...joints,x1-.006])hi.pipe('metal',0xc2c1bb,[[x,PAN+.008,d*(OUT-.001)],[x,BEND,d*(OUT-.001)],[x,CEIL,d*(TOPZ-.001)]],[.0085,.0035],6,{caps:false,up:[0,0,1]});}
 for(const x of [x0+.006,x1-.006])hi.pipe('base',pan,[[x,PAN,d*zi],[x,PAN,d*OUT]],.0075,6,{caps:false});
 // Tiles of about 10 cm, or the plain sheet of the passage where no tile is given.
 if(tile){const S=2.5,z0=Math.min(d*zi,d*(OUT-.014)),z1=Math.max(d*zi,d*(OUT-.014));hi.quad('lavFloor',tile,[x0,.0042,z0],[x0,.0042,z1],[x1,.0042,z1],[x1,.0042,z0],[z0*S+lay,x0*S,z1*S+lay,x1*S]);
  hi.pipe('base',pan,[[x0+.014,.004,d*(OUT-.030)],[x1-.014,.004,d*(OUT-.030)]],[.022,.006],6,{caps:false,up:[0,1,0]});}
}
function drain({hi},x,z){hi.plate('metal',0xa5a69f,x,.0052,z,.092,.092,.003,.010,[-Math.PI/2,0,0],{n:2,back:false});for(let i=0;i<5;i++)hi.box('base',0x3a3d3a,x-.028+i*.014,.0072,z,.006,.0008,.056);}
/** Two flanges and a bar bent once or twice, points in the frame of a wall. */
const grip=(w,pts,r=.0145,bend=.045)=>w.rail(pts,r,bend);
/** Oval bowl let into a counter, drawn as one shell: under side, rounded edge, inside. */
function bowl({hi},key,c,x,y,z,a,e,deep,{edge=.012,N=36,inside=c,shape=0}={}){
 const ring=(s,h,o=0)=>Array.from({length:N},(_,i)=>{const q=i/N*2*Math.PI,k=1+shape*Math.cos(2*q)*0;return [x+(a*s+o)*Math.cos(q)*k,y+h,z+(e*s+o)*Math.sin(q)*k];});
 hi.skin(key,c,[ring(.30,-deep-.03),ring(.80,-deep*.75,.01),ring(1,-.020,edge),ring(1,-.001,edge),ring(1,.004,edge*.5),ring(1,.001,0)],{caps:false});
 // The inside alone, looking up: rings run outward from the drain.
 hi.skin(key,inside,[[.10,-deep],[.30,-deep*.985],[.55,-deep*.90],[.76,-deep*.70],[.90,-deep*.42],[.97,-deep*.17],[1,.001]].map(([s,h])=>{const R=ring(s,h);return [...R,R[0]];}),{closed:false});
}
/** Flat top round an oval opening. */
function top({hi},key,c,x,y,z,a,e,x0,x1,z0,z1,uv=5){
 const cs=[[x1,z0],[x1,z1],[x0,z1],[x0,z0]].map(([u,v])=>Math.atan2(v-z,u-x)),A=[...Array.from({length:44},(_,i)=>-Math.PI+i/44*2*Math.PI),...cs].sort((p,q)=>p-q);A.push(A[0]+2*Math.PI);
 const out=q=>{const C=Math.cos(q),S=Math.sin(q),k=Math.min(C>1e-9?(x1-x)/C:C<-1e-9?(x0-x)/C:1e9,S>1e-9?(z1-z)/S:S<-1e-9?(z0-z)/S:1e9);return [x+C*k,y,z+S*k];};
 hi.skin(key,c,[A.map(q=>{const C=Math.cos(q),S=Math.sin(q),r=1/Math.hypot(C/a,S/e);return [x+C*r,y,z+S*r];}),A.map(out)],{closed:false,uv});
}
/** Sensor tap on a wall w: square foot, slanting body, short spout; o runs out over the bowl. */
function tap(w,u,y,o,reach=.085,wide=false){
 if(wide){w.hi.round('bright',0xa9aba6,...w.at(u,y+.026,o),.052,.052,.046,.012,3);w.pipe('bright',CHROME,[[u,y+.030,o],[u,y+.064,o+.030],[u,y+.052,o+.090],[u,y+.034,o+.118]],[.021,.012],12,{bend:.034,steps:5});w.disc('base',0x262b2d,u,y+.028,.009,o+.112,.005,12);return;}
 w.hi.round('bright',0xb9bab5,...swap(w.at(u,y+.006,o)),.095,.012,.045,.018,3);
 w.pipe('bright',CHROME,[[u,y+.010,o],[u,y+.050,o+.010],[u,y+.066,o+reach*.55],[u,y+.052,o+reach]],[.016,.014],10,{bend:.030,steps:4});
 w.disc('base',0x262b2d,u,y+.050,.008,o+reach-.004,.006,12);
}
const swap=([x,y,z])=>[x,y,z];
/** The blue flush sensor with its printed label, the red call button with its strip. */
function sensor(w,u,y){w.plate('gloss',0x2c5488,u,y,.052,.088,.012,.008);w.plate('gloss',0x11161b,u,y+.004,.018,.044,.002,.003,.012,{n:2});w.tag('wcBlue',u+.012,y+.085,.105,.046);}
function call(w,u,y){w.tag('sos',u,y+.115,.062,.031);w.plate('base',0xe6e1d3,u,y,.034,.120,.010,.006);w.disc('base',0xb4342c,u,y+.012,.0085,.010,.004,14);}
/** Recess with its steel frame and the cream dispenser in it. */
function paper(w,u,y,tone,back=0x6d6e69){
 w.bezel('metal',0x9c9d97,u,y,.330,.345,.010,[[0,0],[.002,.007],[.018,.008],[.024,-.001]],{n:2,fill:'metal',fillColor:back});
 const {hi}=w,K=(du,dy,o)=>w.at(u+du,y+dy,o),B=[[-.160,0],[-.150,.070],[-.100,.104],[.020,.110],[.080,.086],[.105,.030],[.110,-.030]];
 // Rounded cover, side view turned along the wall.
 for(const [a,c] of [[1,tone]])hi.skin('gloss',c,[-.084,-.080,.080,.084].map((q,i)=>B.map(([dy,o])=>{const k=i===0||i===3?.94:1;return K(q,dy*k-.004,Math.max(.001,o*k));}).concat([K(q,.110,.001)])),{});
 w.plate('base',0xe9e4d6,u,y-.028,.086,.066,.0015,.004,.106,{n:1});w.tag('note',u,y-.028,.078,.036,.1085);
 w.plate('base',0x4c4d48,u,y-.128,.120,.014,.006,.003,.074,{n:1});w.face('base',0xf6f5f0,u+.01,y-.158,.090,.050,.070,0,hi);
}
/** Steel box with a lever or a flap and a printed plate. */
function box(w,u,y,ww,h,t,label){w.plate('metal',0x9a9b95,u,y,ww,h,t,.010,0,{bevel:.006});w.bezel('metal',0x8a8b86,u,y,ww*.74,h*.72,.006,[[0,t],[.001,t+.004],[.008,t+.004],[.012,t-.002]],{n:2,fill:'base',fillColor:0xd5d1c4});if(label)w.tag(label,u,y-h*.08,ww*.60,h*.26,t+.002);}
/** Small counter along the body side with its bowl, upright splash board and cupboard. */
function counter(ctx,w,x0,x1,bx,{depth=.258,y=.755,tone=0xd6cabd,front=0xc0b5a6,long=false,cream=0xe9dfcd,steel=false}={}){
 if(steel){tone=0xe9e4d8;front=0x7a7a75;cream=0x90958f;}
 const {hi}=ctx,skin=steel?'laminate':'stone',d=-w.nz,z=o=>d*(OUT-o),r=.085,U=x=>-d*x,F=new Wall(ctx,0,z(depth-.022),0,-d);
 // Cupboard: rounded towards the closet, straight on the other side.
 const go=(e,q)=>{const R=r-q,c=[x0+q+R,depth-q-R],P=[[x1-q,.004],...(long?[]:[]),[x1-q,depth-q],[c[0]+.02,depth-q],...Array.from({length:8},(_,i)=>{const a=Math.PI/2*(1+i/7);return [c[0]+R*Math.cos(a),c[1]+R*Math.sin(a)];}),[x0+q,.004]].map(([x,o])=>[x,z(o)]);return e?P:P.slice(1);};
 const body=go(!long,.022);if(d<0)body.reverse();sheet(hi,skin,front,body,.055,y-.030);const foot=go(!long,.040);if(d<0)foot.reverse();sheet(hi,'laminate',steel?0x6a6d69:0x8d918c,foot,0,.060);
 // Slab: flat top with the opening, rolled edge along the free sides.
 const E=go(!long,0),zz=[z(.004),z(depth)].sort((p,q)=>p-q);
 hi.prism(skin,tone,[[x1,z(.002)],...E,[x0,z(.002)]].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>1e-4),y-.0165,.031,{flat:true,bevel:.006});
 hi.skin('gloss',cream,Array.from({length:3},(_,j)=>{const s=(steel?[1.04,1.04,1.0]:[1.10,1.10,1.0])[j],h=[.0002,.0045,.0050][j];return Array.from({length:37},(_,i)=>{const q=i/36*2*Math.PI;return [bx+.142*s*Math.cos(q),y+h,z(depth*.50)+.090*s*Math.sin(q)];});}).reverse(),{closed:false});
 hi.skin('gloss',cream,[[.06,.0010],[.45,.0012],[.80,.0022],[.96,.0040],[1.0,.0050]].map(([s,h])=>Array.from({length:37},(_,i)=>{const q=i/36*2*Math.PI;return [bx+.142*s*Math.cos(q),y+h,z(depth*.50)+.090*s*Math.sin(q),s<.3?.52:s<.6?.62:s<.9?.80:1];})),{closed:false});
 hi.rod('bright',0x8b8d88,bx,y+.001,z(depth*.50),bx,y+.004,z(depth*.50),.014,16);hi.rod('base',0x2e312f,bx,y+.004,z(depth*.50),bx,y+.005,z(depth*.50),.008,12);
 // Splash board with its rolled rim.
 w.bezel('gloss',cream,U(bx),y+.108,steel?.370:.400,.216,steel?.085:.070,[[0,0],[.002,.014],[.010,.024],[.022,.020],[.030,.008]],{n:6,fill:'gloss',fillColor:cream});
 w.tag('noDrink',U(bx)+(steel?.03:0),y+(steel?.268:.150),.100,.030,steel?.002:.0095);tap(w,U(bx),y,.040,.080,steel);
 F.bezel('metal',0x9a9b95,U(bx),.530,.250,.205,.010,[[0,0],[.002,.008],[.016,.009],[.022,.004]],{n:2,fill:'metal',fillColor:steel?0x6c6e69:0x83847e});F.plate('metal',0xb9bab5,U(bx),.573,.070,.034,.010,.006,.004);if(steel)F.bezel('laminate',front,U((x0+.06+x1)/2),.415,x1-x0-.13,.600,.006,[[0,0],[.001,.003],[.006,.003],[.008,.0005]],{n:1});F.tag('waste',U(bx),.500,.120,.055,.0052);
 if(long){const c=(bx+.20+x1)/2,L=x1-bx-.26;F.bezel('metal',0xa6a79f,U(c),.400,L,.520,.006,[[0,0],[.001,.004],[.008,.005],[.012,.001]],{n:1,fill:'stone',fillColor:front});for(const q of [.235,.585])for(let i=0;i<4;i++)F.plate('base',0x4a4b46,U(c),q+i*.013,L*.62,.006,.001,.003,.0015,{n:1});F.disc('metal',0x9b9c96,U(bx+.185),.415,.013,0,.004,14);}
}
/** Western bowl, seat, and in car 5 the lid that leans on the wall. */
function western({hi},xb,z,lidded){
 const steel=0x73767a,rings=(list,N=40)=>list.map(([y,c,l,w,k=1,t=.10])=>Array.from({length:N},(_,i)=>{const q=i/N*2*Math.PI,C=Math.cos(q);return [xb+c+l*C,y,z+w*Math.sin(q)*(1-t*C),k];}));
 hi.skin('gloss',CERAMIC,rings([[.004,.275,.150,.112,.8],[.035,.275,.140,.104,.86],[.110,.280,.128,.100,.9],[.190,.290,.150,.124,.94],[.270,.300,.186,.158],[.345,.305,.214,.180],[.392,.307,.222,.188],[.404,.307,.216,.182],[.405,.307,.180,.146],[.392,.307,.170,.136]]),{caps:false});
 hi.skin('gloss',steel,rings([[.205,.300,.020,.018,.40],[.212,.300,.060,.048,.55],[.245,.302,.105,.084,.70],[.310,.305,.145,.115,.85],[.392,.307,.172,.138,.95]]).map(R=>[...R,R[0]]).reverse().map(R=>R.reverse()).reverse(),{closed:false,flip:true});
 hi.rod('base',0x15181a,xb+.300,.207,z,xb+.300,.2095,z,.026,18);
 // Seat: a closed ring, a little pointed towards the front.
 const O=(l,w,y)=>Array.from({length:44},(_,i)=>{const q=i/44*2*Math.PI,C=Math.cos(q);return [xb+.310+l*C,y,z+w*Math.sin(q)*(1-.07*C)];});
 hi.skin('gloss',0xf7f6f1,[O(.150,.112,.409),O(.232,.196,.409),O(.238,.202,.418),O(.234,.198,.430),O(.212,.176,.435),O(.170,.132,.434),O(.156,.118,.429),O(.150,.112,.420),O(.150,.112,.409)],{caps:false});
 for(const q of [-.072,.072])hi.round('gloss',0xf3f2ec,xb+.078,.424,z+q,.050,.026,.042,.010,3);hi.rod('gloss',0xf0efe8,xb+.066,.430,z-.100,xb+.066,.430,z+.100,.011,12);
 if(lidded){const t=.060,at=(y,k,o)=>[xb+.052-.030*(y-.44)/.42+o,y,z+k],shape=q=>{const S=[];for(let i=0;i<=14;i++){const a=Math.PI*i/14;S.push([.185*Math.cos(a)*(1-q/.185),.700+(.165-q)*Math.sin(a)]);}S.push([-.178+q,.448+q],[.178-q,.448+q]);return S;};
  hi.skin('gloss',0xf5f1e4,[[.004,0],[0,.004],[0,.016],[.006,.022],[.030,.022]].map(([q,o])=>shape(q).map(([k,y])=>at(y,k,o))),{});
  const L=new Wall({hi},xb+.052-.012+.0235,z,1,0);L.tag('lidNote',0,.665,.082,.098,.003);for(const [k,y] of [[-.13,.74],[.13,.74],[-.14,.52],[.14,.52]])L.disc('gloss',0xefead9,k,y,.010,-.002,.010,12);}
}
/** Squat pan standing on a step, its outer end carried down to the floor. */
function squat({hi},xb,z,d,zi){
 const g=0xccd0bd,w=.565,h=.185,X=xb+.012;
 // Step between the walls: grey trim along the edge, two fields of small dark tiles.
 const z0=Math.min(d*zi,d*OUT),z1=Math.max(d*zi,d*OUT);
 for(const s of [-1,1])hi.quad('lavFloor',0x7d766e,...((a,e)=>[[X+.035,h+.0112,a],[X+.035,h+.0112,e],[X+w-.035,h+.0112,e],[X+w-.035,h+.0112,a]])(...[z+s*.160,z+s*.350].sort((p,q)=>p-q)),[0,0,2,4.6]);
 // Key-hole outline: round at both ends, drawn in between.
 const N=52,L=.330,cx=X+.355,half=t=>.112+.020*t-.026*Math.exp(-(((t+.08)/.34)**2)),out=(q,y,e)=>Array.from({length:N},(_,i)=>{const a=i/N*2*Math.PI,C=Math.cos(a),S=Math.sin(a),t=Math.sign(C)*Math.abs(C)**.86;return [cx+(L-q)*t+e,y,z+(half(t)-q)*Math.sign(S)*Math.abs(S)**.72];});
 // Top of the step up to the edge of the pan, its front face either side of the overhanging end.
 const Y=h+.010,xf=X+w,rim=Array.from({length:23},(_,i)=>{const a=Math.PI*(1-i/22*.93),C=Math.cos(a),S=Math.sin(a),t=Math.sign(C)*Math.abs(C)**.86;return [cx+(L+.010)*t,(half(t)+.010)*Math.abs(S)**.72];}).filter(q=>q[0]<xf-.01),last=rim.at(-1)[1];rim.push([xf,last]);
 for(const s of [-1,1]){const lim=s>0?z1-z:z-z0,P=[[X,0],...rim];hi.skin('laminate',0x9aa197,[P.map(([x,k])=>[x,Y,z+s*k]),P.map(([x])=>[x,Y,z+s*lim])],{closed:false,flip:s>0});
  hi.box('laminate',0x929990,xf-.010,(h+.004)/2,z+s*(last+lim)/2,.020,h+.004,lim-last);hi.pipe('laminate',0xa3aa9f,[[xf-.004,Y-.007,z+s*last],[xf-.004,Y-.007,z+s*lim]],.009,8);}
 hi.skin('gloss',g,[out(-.004,h+.006,0),out(-.018,h+.018,0),out(-.018,h+.032,0),out(-.008,h+.040,0),out(.010,h+.038,0),out(.018,h+.028,0),out(.020,h+.006,0)],{caps:false});
 const dark=[[.020,h+.008,1],[.028,h-.030,.86],[.044,h-.085,.70],[.066,h-.120,.55]].map(([q,y,k])=>{const R=out(q,y,0).map(p=>[...p,k]);return [...R,R[0]];});
 hi.skin('gloss',0x83868a,dark.reverse(),{closed:false});hi.quad('gloss',0x4a4d50,[cx-.27,h-.119,z-.050],[cx-.27,h-.119,z+.050],[cx+.27,h-.119,z+.068],[cx+.27,h-.119,z-.068]);hi.rod('base',0x15181a,cx+.205,h-.118,z,cx+.205,h-.112,z,.030,18);
 // Foot under the overhanging end.
 const foot=[[.003,.150,.108],[.030,.140,.100],[.100,.128,.098],[.160,.140,.116],[h+.012,.150,.130]].map(([y,l,k])=>Array.from({length:30},(_,i)=>{const a=i/30*2*Math.PI;return [X+w-.030+l*Math.cos(a),y,z+k*Math.sin(a)];}));hi.skin('gloss',g,foot,{caps:false});
}
function closet(ctx){
 const {s,b,hi,near,mat,slides}=ctx,{door:x,width:w,side,back,front:x1}=s.wc,g=s.green,jp=s.no===3,zi=side+HALF,zc=(zi+OUT)/2,h=1.800;
 const wall=0xe0d9ce,O=new Wall(ctx,0,OUT,0,-1),K=new Wall(ctx,back,zc,1,0),E=new Wall(ctx,x1,zc,-1,0),u=t=>-(back+t);
 room(ctx,back,x1,1,zi,{wall,tile:g?0x969590:0x9a9892,door:[x-w/2,x+w/2,h],joints:[back+(jp?.830:.800)]});
 // Wall behind the fixture: shelf over the tray and a framed door to the pipes.
 if(!jp){hi.box('laminate',0x969a95,back+.045,.185,zc,.090,.370,OUT-zi-.02);hi.plate('laminate',0xa6aaa4,back+.045,.372,zc,.098,OUT-zi-.014,.010,.006,[-Math.PI/2,0,0],{n:2});K.louvre(.31,.300,.110,.090,0x8d918c,5);}
 K.bezel('metal',0x9b9c96,0,.690,.560,.560,.008,[[0,0],[.001,.004],[.010,.005],[.014,.001]],{n:1,fill:'laminate',fillColor:0xddd6ca});K.disc('metal',0x7f807b,-.225,.62,.014,0,.004,16);K.plate('base',0x2c2f2d,-.225,.62,.004,.012,.001,.001,.004,{n:1});
 K.tag('noSmoke',.05,1.50,.100,.112);
 // Fittings on the body side, counted from the back wall.
 if(jp){new Wall(ctx,back,zi,0,1).rail([[.085,.640,0],[.085,.640,.060],[.400,.640,.060],[.400,.640,0]],.0135,.040);squat(ctx,back,zc,1,zi);paper(O,u(.300),1.020,0xe6dfcb);box(O,u(.330),.680,.150,.190,.050,'note');sensor(O,u(.520),1.350);call(O,u(.250),1.370);
  grip(O,[[u(.640),1.470,0],[u(.640),1.470,.062],[u(.640),.800,.062],[u(.640),.800,0]]);
  K.rail([[-.32,.985,0],[-.32,.985,.062],[.20,.985,.062],[.20,.985,0]],.0135,.040);
 }else{western(ctx,back,zc,false);paper(O,u(.400),.905,g?0xefe6d2:0xecebe6,g?undefined:0xb9b7a9);if(!g)K.tag('note',.02,.830,.110,.036,.004);O.plate('metal',0xa9a69b,u(.300),1.200,.235,.150,.062,.012,0,{bevel:.010});O.bezel('base',0xd7d1c2,u(.300),1.195,.180,.090,.004,[[0,.062],[.002,.065],[.008,.065],[.010,.062]],{n:1,fill:'base',fillColor:0xe9e5d9});O.tag('note',u(.300),1.195,.120,.055,.0645);
  sensor(O,u(.655),1.230);call(O,u(.140),1.330);box(O,u(.640),.420,.140,.190,.055,'note');
  grip(O,g?[[u(.650),1.020,0],[u(.650),1.020,.070],[u(.650),.665,.070],[u(.215),.665,.070],[u(.215),.665,0]]:[[u(.655),.665,0],[u(.655),.665,.070],[u(.215),.665,.070],[u(.215),.665,0]]);}
 if(g)counter(ctx,O,back+.815,x1,back+1.010,{long:true});else{
  // Shelf over the whole width at the far end, a hand higher than the slab with the bowl, on a dark cupboard with two rows of slots; the table folds down on it.
  const xs=x1-.300,F=new Wall(ctx,xs+.018,zc,-1,0),W=OUT-zi;counter(ctx,O,back+.850,xs+.016,back+1.035,{steel:true});
  hi.prism('laminate',0xe9e4d8,[[xs,zi+.003],[x1-.002,zi+.003],[x1-.002,OUT-.003],[xs,OUT-.003]],.822,.034,{flat:true,bevel:.007});
  sheet(hi,'laminate',0x757671,[[xs+.018,zi+.004],[xs+.018,OUT-.004]],.060,.806);sheet(hi,'laminate',0x696a66,[[xs+.030,zi+.004],[xs+.030,OUT-.004]],0,.062);
  const c=.300-.5*W;F.bezel('laminate',0x757671,c,.455,.440,.560,.006,[[0,0],[.001,.003],[.006,.003],[.008,.0005]],{n:1});for(const q of [.290,.560])for(let i=0;i<4;i++)F.plate('base',0x3c3e3a,c,q+i*.014,.250,.007,.001,.003,.0025,{n:1});F.disc('metal',0x9b9c96,c+.185,.455,.010,0,.004,14);
  // Rounded cover along the ceiling above the door.
  hi.pipe('laminate',0xe6e1d8,[[back+.01,1.922,zi+.050],[x1-.240,1.922,zi+.050]],.060,18);
 }
 if(g){O.tag('useSheet',u(1.130),1.300,.120,.170);O.tag('note',u(.760),1.255,.085,.030);}else O.tag('useSheet',u(1.115),1.270,.190,.268);
 // Folding table for infants at the other end, put away; over it the lamp of stacked bright rings.
 E.bezel('gloss',g?0xe6dac3:0xe8e3d6,0,g?1.050:1.092,.710,.505,.075,[[0,0],[.001,.022],[.012,.034],[.030,.030],[.038,.010]],{n:6,fill:'laminate',fillColor:g?0xd9cfb4:0xdcd7cb});
 const dy=g?0:.042;
 E.plate('metal',0x8a8b85,0,dy+1.262,.050,.070,.006,.004,.012);E.plate('base',0xdfe3c4,0,dy+1.262,.030,.042,.002,.003,.018,{n:1});E.plate('base',0x7a6a58,0,dy+1.297,.056,.012,.010,.003,.026);
 for(const q of [-.300,.300])E.disc('base',0xc07a3c,q,dy+.885,.010,.010,.012,14);
 E.tag('babyNote',0,dy+1.372,.130,.057);E.tag('noSmoke',0,dy+1.505,.090,.101);
 for(const [y,r,t] of [[1.905,.088,.075],[1.832,.070,.050],[1.780,.052,.042]])hi.rod('bright',CHROME,x1-.125,y-t/2,zc,x1-.125,y+t/2,zc,r,30);for(const [y,r] of [[1.862,.064],[1.804,.047],[1.7565,.044]])hi.rod('warm',0xffe3bd,x1-.125,y-.005,zc,x1-.125,y+.005,zc,r,26);
 hi.rod('metal',CHROME,x1-.125,1.90,zc,x1-.002,1.90,zc,.022,14);
 drain(ctx,back+(jp?.700:.660),OUT-.140);
 // Sliding leaf, its rubber edges and the bright posts of the pocket.
 const leaf=new Batch(mat),W=w+.030,e=W/2,tone=g?0xbdb292:0xb1ad9b;
 leaf.plate('stone',tone,0,h/2+.006,0,W,h-.004,.030,.003,[0,0,0],{n:1,uv:7});leaf.box('panel',RUBBER,e-.004,h/2,0,.016,h,.034);
 const S=new Wall({b:leaf,hi:leaf},0,-.015,0,-1),I=new Wall({b:leaf,hi:leaf},0,.015,0,1);
 // Facing the door from the passage u grows towards the Nagoya end; the leaf shuts towards the Nagano end.
 const lock=-(e-.075);
 if(g){S.tag('wcAccess',.02,1.500,.335,.106);}else{S.tag(jp?'wcJapanese':'wcWestern',.055,1.500,.330,.133);S.tag('wcMap',.055,1.285,.330,.253);}
 for(const [q,m] of [[S,1],[I,-1]]){q.rail([[m*lock,.990,0],[m*lock,.990,.050],[m*lock,.845,.050],[m*lock,.845,0]],.0095,.030);q.plate('metal',0xb4b5b0,m*lock,g?1.150:1.100,.036,.062,.002,.004,.0005);q.disc('base',0x2f3230,m*lock,g?1.150:1.100,.006,.002,.001,12);}
 I.plate('metal',0x9fa09b,-lock,1.250,.050,.075,.026,.008);I.pipe('bright',CHROME,[[-lock,1.250,.026],[-lock,1.250,.040],[-lock+.050,1.250,.040]],.007,8,{bend:.010});
 const door=leaf.finish(near,'wc-door');door.position.set(x,0,side);slides.push(m=>{door.position.x=x-wcTravel(w)*(m.wc??0);});
}
/** Urinal in one shell, from the flat back over the thick rim to the drain. */
function urinal(w,u0){
 const N=48,rim=y=>.200+.125*Math.max(0,Math.min(1,(1.000-y)/.58))**1.25+.018*Math.exp(-(((y-.425)/.05)**2)),ring=(hw,yc,ry,f,k=1)=>Array.from({length:N},(_,i)=>{const a=i/N*2*Math.PI,C=Math.cos(a),S=Math.sin(a),y=yc+ry*Math.sign(C)*Math.abs(C)**.93,x=hw*Math.sign(S)*Math.abs(S)**.80*(1-.17*C);return [...w.at(u0+x,y,f(rim(y),y,C)),k];});
 w.hi.skin('gloss',0xf6f3e8,[ring(.138,.745,.235,()=>.002),ring(.158,.730,.262,r=>r*.34),ring(.170,.715,.285,r=>r*.72),ring(.173,.709,.293,r=>r*.92),ring(.168,.708,.290,r=>r+.002),ring(.154,.708,.276,r=>r+.008),ring(.138,.708,.259,r=>r-.002,.97),ring(.126,.706,.246,r=>r-.028,.86),ring(.119,.702,.232,r=>Math.max(.075,r*.62),.76),ring(.103,.692,.200,(r,y)=>.070+.30*(r-.200),.74),ring(.066,.670,.130,(r,y)=>.062+.55*Math.max(0,.62-y),.80),ring(.024,.640,.050,()=>.066,.82)]);
 const D=w.at(u0,.520,.150),Q=w.at(u0,.525,.156);w.hi.rod('metal',0xb9b6aa,...D,...Q,.028,22);w.hi.rod('base',0x55574f,...Q,...w.at(u0,.5262,.1575),.013,14);
}
function men(ctx){
 const {s,hi,near,mat,slides}=ctx,{men:x,side,menLo,menHi}=s.wc,d=s.green?1:-1,zi=side+HALF,w=.585,p=x-w/2,h=1.800,U=new Wall(ctx,x,d*OUT,0,-d),wall=0xe3dfd7,L=d>0?x-menHi:menLo-x,R=d>0?x-menLo:menHi-x;
 room(ctx,menLo,menHi,d,zi,{wall,tile:0x949490,door:[p,p+w,h],joints:[],lay:.2});
 // Dark stone board behind the bowl, cap, sensor, flushing pipe.
 U.plate('stone',0x9b9b90,0,.890,.365,1.180,.024,.004);U.line(-.180,1.050,.180,1.050,.003,0x4d4e48,.0246);for(const q of [-.186,.186])U.plate('metal',0xb5b6b1,q,.890,.010,1.180,.027,.002);
 U.plate('stone',0x85867c,0,1.500,.400,.040,.090,.008);U.plate('gloss',0x9aa07c,.012,1.531,.350,.026,.070,.012,.004,{n:5});
 U.plate('gloss',0xc4c5c0,0,1.280,.120,.130,.012,.006,.024);U.plate('base',0x1d2021,0,1.262,.062,.020,.002,.003,.036,{n:2});
 U.disc('bright',CHROME,0,1.120,.032,.024,.012,24);U.pipe('bright',CHROME,[[0,1.120,.030],[0,1.120,.100],[0,.985,.100]],.0115,12,{bend:.045,steps:5});U.disc('bright',CHROME,0,.990,.001,.099,.001,6);hi.rod('bright',CHROME,...U.at(0,.984,.100),...U.at(0,.998,.100),.024,18);
 urinal(U,0);U.plate('base',0x55574f,0,.200,.300,.180,.080,.010);for(let i=0;i<6;i++)U.plate('base',0x3a3c38,0,.140+i*.022,.240,.010,.004,.003,.080,{n:1});
 // Access panel, notice, small basin on its stone column in the corner.
 U.plate('laminate',0xe9e2cc,.325,1.180,.235,.330,.003,.002);U.disc('metal',0x7f807b,.240,1.170,.013,.003,.003,16);U.tag('noDrink',.300,.900,.100,.030);
 const a=.178,e=R-.004,D=.268,r=.075,K=(q,o)=>{const m=U.at(q,0,o);return [m[0],m[2]];},plan=k=>[[a+k,.004],[a+k,D-r],...Array.from({length:8},(_,i)=>{const t=Math.PI*(1-i/14);return [a+r+(r-k)*Math.cos(t),D-r+(r-k)*Math.sin(t)];}),[e,D-k]].map(([q,o])=>K(q,o));
 const col=plan(.016);sheet(hi,'stone',0x9e9d92,col,.045,.640);sheet(hi,'laminate',0x8d918c,plan(.004),0,.050);
 const at=U.at((a+e)/2,.672,D*.52);hi.prism('stone',0x9a9a8f,[...plan(0),K(e,.004)],.656,.032,{flat:true,bevel:.006});
 bowlOn(hi,at,.090,.080);tap(U,(a+e)/2+.055,.672,.035,.070);
 const F=new Wall(ctx,x,d*(OUT-D+.016),0,-d);F.disc('metal',0x9b9c96,e-.045,.400,.012,0,.004,14);F.line(e-.012,.06,e-.012,.63,.004,0x55564f);
 // Hand rail on the wall opposite the basin.
 {const q=-L*-1;const P=(du,y)=>U.at(L+du,y,.500);hi.pipe('bright',CHROME,[P(0,.830),P(.062,.830),P(.062,1.640),P(0,1.640)],.0145,12,{bend:.045,steps:5});for(const y of [.830,1.640])hi.rod('bright',CHROME,...P(0,y),...P(.007,y),.026,18);}
 {const q=U.at(.12,0,.300);drain(ctx,q[0],q[2]);}
 downlight(ctx,(menLo+menHi)/2,CEIL,d*.86,.055);
 // Leaf with a short round-ended pane, hung at the Nagoya side and opening inwards.
 const leaf=new Batch(mat),slab=new Batch(mat);capsuleLeaf(slab,'stone',0xb8b29b,w-.012,h-.006,{pane:.105,low:1.160,high:1.590,t:.0165,uv:3});
 leaf.stamp(slab,new T.Matrix4().makeRotationY(-Math.PI/2).setPosition(w/2,.004,0));
 for(const f of [-1,1]){const q=new Wall({b:leaf,hi:leaf},0,f*.0165,0,f),v=f*(w-.075);q.rail([[v,1.080,0],[v,1.080,.048],[v,.830,.048],[v,.830,0]],.0095,.030);}
 leaf.tag('menSign',w/2+.02,1.080,-d*.0185,.090,.090,0,-d);for(const y of [.25,1.55])leaf.rod('metal',0x9c9d98,.004,y-.045,-d*.020,.004,y+.045,-d*.020,.009,12);
 const door=leaf.finish(near,'men-door');door.position.set(p,0,d*side);slides.push(m=>{door.rotation.y=-d*1.376*(m.wc??0);});
}
/** Shallow round bowl standing in a slab; the well is drawn a few millimetres proud and shaded towards the drain. */
function bowlOn(hi,[x,y,z],a,e){
 const R=(s,h,k)=>Array.from({length:33},(_,i)=>{const q=i/32*2*Math.PI;return [x+a*s*Math.cos(q),y+h,z+e*s*Math.sin(q),k];});
 hi.skin('gloss',0xf3f2ea,[R(.08,.0010,.60),R(.45,.0014,.70),R(.80,.0026,.86),R(.95,.0046,1),R(1.03,.0050,1),R(1.10,.0040,1),R(1.12,.0002,1)],{closed:false});hi.rod('bright',0x8b8d88,x,y+.001,z,x,y+.0036,z,.011,14);
}
function washroom(ctx){
 const {s,b,hi,near,mat}=ctx,{wash:x,side}=s.wc,e=s.green?-1:1,H=.418,x0=x-H,x1=x+H,wall=0xf6e0c7,V=new Wall(ctx,x,-OUT,0,1),zi=side-HALF,y=.800,dep=.500,zf=-(OUT-dep);
 room(ctx,x0,x1,-1,zi,{wall,pan:0xe0cbb3,door:[x0-.01,x1+.01,CEIL]});
 // Panel with the round mirror, up to the bend; its rim is ground at a slant.
 V.plate('gloss',0xd2b897,0,1.180,2*H-.150,.640,.010,.003);for(const q of [.860,1.500])V.plate('metal',0xb8a084,0,q,2*H-.146,.012,.013,.002);
 const disc=new T.Mesh(new T.CircleGeometry(.292,56),mat.mirror);disc.name='C.washroom-mirror';const c=new T.Float32BufferAttribute(new Float32Array(disc.geometry.attributes.position.count*3).fill(1),3),tone=new T.Color(0xb8a68d);for(let i=0;i<c.count;i++)c.setXYZ(i,tone.r,tone.g,tone.b);disc.geometry.setAttribute('color',c);
 const spot=V.at(0,1.180,.0165);disc.position.set(b.station(spot[0]),spot[1],spot[2]);near.add(disc);reflect(disc,ctx.light,ctx.room);
 hi.skin('gloss',0xcfc3ae,[[.310,.0102],[.308,.0135],[.293,.0170]].map(([r,o])=>Array.from({length:57},(_,i)=>{const a=-i/56*2*Math.PI;return V.at(r*Math.cos(a),1.180+r*Math.sin(a),o);})),{closed:false});
 // Globe on the leaning part of the wall, coat of light wire above one side for small luggage.
 const G=(q,r,o)=>Array.from({length:28},(_,i)=>{const a=i/28*2*Math.PI,yy=1.735+r*Math.sin(a)*.96+o*.336;return [x+r*Math.cos(a),yy,-(lean(1.735+r*Math.sin(a)*.96)-o*.94)];});
 hi.skin('metal',0xb79b63,[G(0,.060,.000),G(0,.064,.016),G(0,.050,.022)],{});hi.skin('tube',0xffeccb,[G(0,.060,.018),G(0,.090,.045),G(0,.101,.085),G(0,.094,.122),G(0,.064,.152),G(0,.022,.164)],{});
 const s0=e*(H-.010),sx=e*(H-.310),Z=[-1.190,-.850];for(let i=0;i<5;i++){const q=x+s0+(sx-s0)*(i+.5)/5;hi.rod('bright',0xb8a98c,q,1.812,Z[0],q,1.812,Z[1],.0052,8);}hi.pipe('bright',0xb8a98c,[[x+s0,1.806,Z[0]],[x+sx,1.806,Z[0]],[x+sx,1.806,Z[1]],[x+s0,1.806,Z[1]]],.0062,8,{bend:.02});
 // Counter: marbled cream slab round an oval grey bowl, low upstand at the wall.
 const bz=-(OUT-.262);top(ctx,'gloss',0xeadccb,x,y,bz,.216,.158,x0+.002,x1-.002,-OUT+.002,zf);
 hi.skin('gloss',0xe6d7c4,[x0+.002,x1-.002].map(q=>[[zf,y],[zf+.005,y-.002],[zf+.009,y-.008],[zf+.009,y-.044],[zf+.004,y-.050],[zf-.052,y-.050]].map(([z,h])=>[q,h,z])),{closed:false});
 bowl(ctx,'gloss',0xe4dccd,x,y,bz,.210,.152,.125,{edge:.007,inside:0xb1b6b1});hi.rod('bright',0x9a9c97,x,y-.124,bz,x,y-.120,bz,.022,22);hi.rod('base',0x1d2020,x,y-.120,bz,x,y-.1185,bz,.013,16);
 V.plate('base',0x2b2e2d,0,y-.024,.050,.009,.002,.004,OUT+bz-.146,{n:2});
 V.plate('gloss',0xeadccb,0,y+.026,2*H-.006,.052,.014,.003);V.tag('autoTap',-e*.01,.905-.030,.052,.018,.0145);V.tag('noDrink',-e*.01,.905-.056,.080,.024,.0145);
 tap(V,0,y,.052,.105);
 {const q=-e*.135;V.plate('bright',CHROME,q,y+.006,.050,.012,.030,.006,.050);V.pipe('bright',CHROME,[[q,y+.010,.062],[q,y+.050,.062],[q,y+.052,.092]],.0085,8,{bend:.012});V.pipe('bright',CHROME,[[q,y+.030,.066],[q+e*.020,y+.030,.110],[q+e*.034,y-.006,.150]],.0032,8,{bend:.03});}
 // Three-cornered shelf.
 {const cx=x+e*(H-.002),P=[[cx,-OUT+.002],[cx-e*.345,-OUT+.002],[cx-e*.330,-OUT+.030],[cx-e*.026,-OUT+.345],[cx,-OUT+.352]];hi.prism('gloss',0xeee0ce,P,.905,.020,{flat:true,bevel:.004});}
 // Front of the cupboard, set back under the slab.
 const F=new Wall(ctx,x,zf-.052,0,1);F.face('stone',0xcab99f,0,.374,2*H-.004,.748,0,3,hi);F.face('laminate',0x6f6a60,0,.030,2*H-.004,.060,.002,3,hi);for(const q of [-.255,.255])F.line(q,.06,q,.745,.004,0x6d6558);
 F.bezel('metal',0x6e675c,-e*.030,.610,.215,.150,.004,[[0,0],[.001,.004],[.012,.005],[.016,.002]],{n:1,fill:'metal',fillColor:0x5e584f});F.tag('waste',-e*.030,.612,.130,.060,.0035);F.disc('metal',0x9a9486,e*.165,.375,.026,0,.005,24);F.disc('metal',0x6e675c,e*.165,.375,.019,.005,.001,20);
 // Openings for the pipes and the heater on the wall beside the curtain.
 const S=new Wall(ctx,x-e*H,-.900,e,0),k=e;S.bezel('metal',0xb9a78c,k*.055,.265,.430,.330,.004,[[0,0],[.001,.003],[.006,.004],[.010,.001]],{n:1,fill:'laminate',fillColor:0xead3b6});for(const q of [.150,.345])for(let i=0;i<4;i++)S.plate('base',0x7d6f5b,k*.055,q+i*.012,.250,.005,.001,.002,.0015,{n:1});
 S.plate('laminate',0xe0c49c,k*.180,.640,.230,.210,.003,.002);for(const q of [-.070,.070])S.disc('base',0x4d4337,k*.255,.640+q,.007,.003,.001,10);
 new Wall(ctx,x+e*H,-1.000,-e,0).pipe('bright',CHROME,[[0,1.640,.002],[0,1.640,.020],[0,1.600,.040],[0,1.615,.050]],.005,8,{bend:.012});
 // Curtain with narrow stripes, tied back at the height of the slab.
 const zc=-(zi-.030),N=66,W=[[1.905,.150],[1.45,.150],[1.02,.112],[.86,.070],[.80,.060],[.74,.070],[.52,.118],[.14,.150]],edge=x-e*(H-.012);
 hi.skin('velour',0xe7dfd2,W.map(([h,q])=>Array.from({length:N+1},(_,i)=>{const t=i/N,f=Math.cos(t*Math.PI*2*6);return [edge+e*q*t,h,zc+.017*f*(q>.09?1:.7),(i>>1&1?.60:1)*(.86+.14*(f+1)/2)];})),{closed:false,flip:e<0});
 hi.skin('velour',0xb9b2a4,W.map(([h,q])=>Array.from({length:N+1},(_,i)=>{const t=i/N,f=Math.cos(t*Math.PI*2*6);return [edge+e*q*t,h,zc-.008+.017*f*(q>.09?1:.7),(i>>1&1?.60:1)*(.86+.14*(f+1)/2)];})),{closed:false,flip:e>0});
 hi.pipe('velour',0xe0d6c6,[[edge-e*.006,.812,zc+.024],[edge+e*.066,.792,zc+.024],[edge+e*.066,.792,zc-.026],[edge-e*.006,.812,zc-.026]],[.012,.004],6,{closed:true,bend:.02});
 hi.rod('metal',0xbdb7a8,x0,1.918,zc,x1,1.918,zc,.008,10);
}
/** Walls of the passage. `gaps`: openings [from, to, height] in one side d. */
function passage({b,hi},d,xa,xe,side,gaps,{framed=true}={}){
 const z=d*(side-HALF),go=(key,c,a,e,y0,y1)=>{if(e-a<.004)return;sheet(b,key,c,d>0?[[e,z],[a,z]]:[[a,z],[e,z]],y0,y1);};
 let at=xa;for(const [a,e,h] of [...gaps].sort((p,q)=>p[0]-q[0])){go('base',PAINT.foot,at,a,0,.070);go('laminate',PAINT.wall,at,a,.070,CEIL);go('laminate',PAINT.wall,a,e,h,CEIL);at=e;
  for(const q of [a,e]){b.box('metal',TRIM,q+(q===a?-.012:.012),h/2,d*side,.024,h,.060);hi.box('panel',RUBBER,q+(q===a?.003:-.003),h/2,d*side,.006,h,.046);}b.box('metal',TRIM,(a+e)/2,h+.010,d*side,e-a+.048,.022,.060);b.box('laminate',PAINT.wall,(a+e)/2,(h+CEIL)/2,d*side,e-a,CEIL-h-.03,.030);}
 go('base',PAINT.foot,at,xe,0,.070);go('laminate',PAINT.wall,at,xe,.070,CEIL);
}
export function bathroom(ctx){
 const {s,b,hi}=ctx;if(!s.wc)return;
 const {start,bulk,side,door:x,width:w,wash,men:m,back}=s.wc,g=s.green,end=s.lo+.0915,fore=s.no===3?s.aft-.0355:start,h=1.800,H=.418,wg=[wash-H-.012,wash+H+.012,1.930],mg=[m-.2925,m+.2925,h],round=g||s.no===5;
 // Towards a vestibule the corner of the passage is a rounded cupboard with its rail; car 1 has the waste unit across from it.
 const r=.135;
 passage(ctx,1,end,round?start-r-.02:fore,side,g?[[x-w/2,x+w/2,h],mg]:[[x-w/2,x+w/2,h]]);
 passage(ctx,-1,end,g?start-r-.02:s.no===5?start-.030:fore,side,g?[wg]:[wg,mg]);
 if(round)cupboard(ctx,start,start-r-.02,-1,1,side-HALF,'rail');
 if(g)cupboard(ctx,start,start-r-.02,-1,-1,side-HALF,'waste');
 if(s.no===5){const z0=-(side-HALF),P=[[start-.032,z0],[start-.012,z0-.004],[start-.001,z0-.020],[start,z0-.050],[start,-1.2],[start,-1.322]].reverse();sheet(b,'laminate',PAINT.wall,P.reverse(),.070,CEIL);sheet(b,'base',PAINT.foot,P,0,.070);const W=new Wall(ctx,start,0,1,0);W.rail([[.560,.930,0],[.575,.930,.062],[1.150,.930,.062],[1.150,.610,.062],[1.150,.610,0]]);}
 // The fittings of each room are a group of their own, so that index.js can leave them out while nobody can see them.
 const cell=(name,cx,cz,fn,own={})=>{const g=group(ctx.near,'room-'+name),batch=new Batch(ctx.mat);batch.station=hi.station;batch.hem=hi.hem;fn({...ctx,hi:batch,...(own.all?{near:g}:{})});batch.finish(g,name);ctx.rooms.push({g,x:b.station(cx),z:cz,name,...own});};
 cell('closet',(back+s.wc.front)/2,.90,closet,{box:[b.station(back)-.05,b.station(s.wc.front)+.05,side-.03]});cell('men',m,(g?1:-1)*.90,men);cell('wash',wash,-1.0,washroom,{all:true});
 // Push plate beside the leaf, signs, low grilles, joints.
 const A=new Wall(ctx,0,side-HALF,0,-1),B=new Wall(ctx,0,-(side-HALF),0,1),q=x+w/2+.085;
 A.plate('metal',0x8d8c84,-q,1.060,.058,.150,.004,.004);A.plate('gloss',0x17191a,-q,1.060,.026,.090,.004,.004,.003);
 if(g){A.line(-(x-w/2-.030),.08,-(x-w/2-.030),1.98,.006,TRIM,.002,'metal');A.louvre(-(bulk+.10),.230,.150,.190);A.tag('note',-(x),1.895,.110,.042);
  B.staffDoor(-8.860,.600,1.800,{hand:-1,leaf:0x9d978a});B.bezel('metal',0x2a2c2c,-8.845,1.300,.330,.640,.030,[[0,0],[.002,.012],[.016,.013],[.022,.006]],{n:5,fill:'gloss',fillColor:0x33383a},.010);}
 else{A.line(-(back-.06),.08,-(back-.06),1.98,.006,0x9d9e98,.0015);A.louvre(-(back-.26),.230,.150,.190);A.staffDoor(-(back-.262),.330,1.800,{hand:1,leaf:PAINT.wall,louvre:false,tag:null});}
 lid(ctx,end,fore,g?[[-8.55,0],[-10.05,0]]:[[-9.00,0],[-9.95,0]],{hatch:false});
 for(const z of [-.30,.30])hi.quad('base',0x55554f,[x-.36,CEIL-.0012,z-.006],[x+.36,CEIL-.0012,z-.006],[x+.36,CEIL-.0012,z+.006],[x-.36,CEIL-.0012,z+.006]);
}
