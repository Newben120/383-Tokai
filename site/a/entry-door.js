/** Passenger entry of all six cars, Phase 2.5: opening, rolled jamb, seal, pocket, leaf, sill and rain gutter.
 *
 * Read from Kumoha383-10 (2008-10-19) and the A6 set in low sun (2025-01-18): the single sliding leaf
 * stands a few centimetres inside the skin and follows the body section all the way down; the livery
 * and the five ribs run on across it while the foot stays plain; the painted sheet rolls into the
 * opening on either side and ends at a dark gap; a thin rounded gutter with short legs crosses the
 * head, a bright round-nosed step whose ends turn up into the jambs the foot. An upright finger slot stands near the
 * leading edge, small screws along the head of the leaf. Widths, depth and pane come from the A5 set (Commons, 2026-02-05)
 * through solved cameras (qa/phase25/F/cameras): jamb seen 22 px, .128 px/mm across and .212 px/mm in depth,
 * so .06-.08 m deep; the shallow end is used, which keeps the leaf inside the wall.
 */
import {Form,node,label,lin,mix,clamp,ringXY} from './form.js';
import {roundCorners} from './crew-door.js';
import {SHAPE,SECTION,BANDS,RIBS,RIB,bandAt,partition,sheet} from './profile.js';
/** Metres. Clear width and height come from the layout table; side/top: how far the sheet rolls in. */
export const ENTRY={roll:.050,head:.028,r:.085,depth:.052,recess:.061,thick:.026,lap:.016,sill:1.120,
 pane:{w:.503,h:.935,y:2.3845,r:.045},slot:{y:1.283,w:.028,h:.106,in:.062}};
const E=ENTRY;
/** Room face of the leaf, distance from the centre line. Thin at the head and drawn in at the foot with the
 * body section; the lining of the vestibule keeps clear of it (site/c/salon.js). */
export const roomFace=y=>{const front=SHAPE(y)-E.recess,raw=Math.min(1.3385,front-E.thick);return raw;};
export const entryHole=d=>({x:d.x,y:(d.y+d.y+d.h+E.head)/2,w:d.w+2*E.roll,h:d.h+E.head});
const NA=10;
/** Path over the opening, foot to foot, at inset t (0 = skin edge, 1 = clear opening): [x,y] stations that keep their order. */
function path(d,t,rows){
 const X=d.w/2+E.roll*(1-t),Y=d.y+d.h+E.head*(1-t),cx=d.w/2+E.roll-E.r,cy=d.y+d.h+E.head-E.r,rx=X-cx,ry=Y-cy,out=[];
 for(const y of rows)out.push([X,y]);
 for(let i=0;i<=NA;i++){const a=i/NA*Math.PI/2;out.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)]);}
 for(let i=1;i<6;i++)out.push([mix(cx,-cx,i/6),Y]);
 for(let i=0;i<=NA;i++){const a=(1+i/NA)*Math.PI/2;out.push([-cx+rx*Math.cos(a),cy+ry*Math.sin(a)]);}
 for(const y of rows.slice().reverse())out.push([-X,y]);
 return out;
}
/** Loft open strips between equal paths; runs of one paint become one grid, so that shading stays smooth. */
export function strips(form,paint,loops,sign,normal=null){
 const n=loops[0].length,mat=[];
 for(let i=1;i<n;i++)mat.push(paint((loops[0][i-1][1]+loops[0][i][1])/2));
 for(let i=0;i<n-1;){let j=i;while(j<n-1&&mat[j]===mat[i])j++;form.grid(mat[i],Array.from({length:j-i+1},(_,k)=>i+k),loops.map((_,k)=>k),(k,t)=>loops[t][k],sign,null,normal&&((k,t)=>normal(k,t)));i=j;}
}
export function entry(ctx,s,sign,d,i){
 const {form,m,car,body,leaves,detail,marks}=ctx,{x,w,y,h,slide}=d,top=y+h,foot=E.sill;
 const at=(p,q)=>p.map(([a,b])=>s(x+a,b,q));
 const bands=[...Object.values(BANDS),...SECTION],cy=top+E.head-E.r,rows=partition(y,cy,[...bands,...lin(y,cy,12)].filter(v=>v>y&&v<cy));
 // The sheet rolls into the opening with its livery, a quarter of an ellipse.
 const roll=lin(0,1,6).map(t=>{const a=t*Math.PI/2;return at(path(d,Math.sin(a)*.94,rows),-E.depth*(1-Math.cos(a)));}),paint=v=>bandAt(v,m);
 strips(form,paint,roll,sign);
 // Skin between the square cut in the sheet and the round corners.
 roundCorners(form,paint,s,sign,x-w/2-E.roll,x+w/2+E.roll,y,top+E.head,E.r,[[1,1],[-1,1]]);
 // Seal lip against the leaf, dark behind it; the pocket side stays open for the leaf.
 const lipA=at(path(d,.94,rows),-E.depth),lipB=at(path(d,1.10,rows),-E.recess+.003),lipC=at(path(d,1.12,rows),-E.recess-.002);
 strips(form,()=>m.rubber,[lipA,lipB,lipC],sign);
 // Channel from the leaf to the cabin lining. Behind the leaf only: it never meets the sliding path.
 const Z=v=>roomFace(v)-.004,inn=(p,q)=>p.map(([a,b])=>[x+a,b,sign*q(b)]);
 strips(form,()=>m.steel,[inn(path(d,1.0,rows),Z),inn(path(d,1.18,rows),v=>Math.min(1.322,Z(v)-.004))],sign);
 leaf(ctx,s,sign,d,i,{Z,rows});
 // Step: tread level with the floor and a half-round bar outside the skin, whose ends turn up round the lower corners of the
 // opening and die away into the jambs; a shallower plate with slanting ends carries it (Kumoha383-10, A7 cars 3 and 4, A5).
 const R=.030,X=w/2+.008-R,nose=[[-.079,0],[-.004,0],[.005,.0012],[.0125,.0060],[.0160,.0125],[.0135,.0190],[.0070,.0225],[-.004,.0235]];
 const quarter=lin(0,1,8).map(t=>t*Math.PI/2),run=[...quarter.map(a=>[-X-R*Math.cos(a),foot+R-R*Math.sin(a),-Math.cos(a),-Math.sin(a),1-a/Math.PI*2]),...lin(-X,X,2).slice(1).map(a=>[a,foot,0,-1,0]),...quarter.slice(1).map(a=>[X+R*Math.sin(a),foot+R-R*Math.cos(a),Math.sin(a),-Math.cos(a),a/Math.PI*2])];
 const step=(i,k)=>{const [a,b,u,v,up]=run[i],[q,o]=nose[k],e=o*(1-.55*up);return s(x+a+u*e,b+v*e,(up?Math.max(q,-.014)*(1-.5*up):q)-.030*up*up);};
 form.grid(m.brushed,run.map((_,i)=>i),nose.map((_,k)=>k),step,-sign);
 for(const g of [0,run.length-1])form.fill(m.brushed,nose.map((_,k)=>step(g,k)),(g?-1:1)*sign);
 {const W=v=>w/2-.012-(foot-v)*.42,Y=[foot-.020,foot-.0375,foot-.0395],Q=[.0105,.0100,.0075],at=(g,k,q=Q[k])=>s(x+g*W(Y[k]),Y[k],q);
  form.grid(m.steel,[-1,1],[0,1,2],at,-sign);form.grid(m.steel,[-1,1],[0,1],(g,t)=>at(g,2,t?-.003:Q[2]),-sign);
  for(const g of [-1,1])form.fill(m.steel,[at(g,0),at(g,1),at(g,2),at(g,2,-.003),at(g,0,-.003)],-g*sign);}
 const edge=SHAPE(foot);
 for(let k=0;k<4;k++)detail.box(m.dark,x,foot+.0004,sign*(edge-.012-k*.012),w-.020,.0016,.0032);
 gutter(ctx,s,sign,d);
}
/** The leaf slides on its own node; closed, its edges stand behind the seal on both sides. */
function leaf(ctx,s,sign,d,i,{Z}){
 const {m,car,body,leaves,marks}=ctx,{x,w,y,h,slide}=d,P=E.pane;
 const n=node(body,label(car,'entry',x,sign,i+1)),g=new Form(n,'A/slider'),room=new Form(node(n,label(car,'entry-room-face',x,sign,i+1)),'A/slider-room');g.station=room.station=ctx.form.station;
 ctx.far.push(room.outer); // the vestibule face of a leaf is out of sight on a distant car
 const x0=x-w/2-E.lap,x1=x+w/2+E.lap,lo=y+.004,hi=y+h+.012;
 const f=(a,b,q=0)=>s(a,b,q-E.recess),back=(a,b,q=0)=>[a,b,sign*(Z(b)+.004-q)];
 const slot={x:x-slide*(w/2-E.slot.in),y:E.slot.y,w:E.slot.w,h:E.slot.h},pane={x,y:P.y,w:P.w,h:P.h},wy0=P.y-P.h/2,wy1=P.y+P.h/2,wx0=x-P.w/2,wx1=x+P.w/2;
 sheet(g,{...m,steel:m.doorSteel},x0,x1,lo,hi,[pane,slot],f,sign,{pressed:false});
 sheet(room,m,x0,x1,lo,hi,[pane],back,sign,{flat:m.entryInner,inside:true,rows:[...lin(lo,1.44,8),...lin(1.44,wy0,4),...lin(wy0,wy1,7),...lin(wy1,hi,5)]});
 // Round corners of the pane opening, in the paint of the sheet.
 roundCorners(g,v=>bandAt(v,m),f,sign,wx0,wx1,wy0,wy1,P.r);roundCorners(room,()=>m.entryInner,back,-sign,wx0,wx1,wy0,wy1,P.r);
 // Finger slot: an upright pill-shaped bowl pressed into the sheet, and the screws along the head of the leaf.
 {const {x:a,y:b,w:p,h:q}=slot,bowl=[[0,0],[.0008,-.0012],[.0022,-.0065],[.0060,-.0105]].map(([e,d])=>ringXY(a,b,p-2*e,q-2*e,p/2-.0002-e,7).map(([u,v])=>f(u,v,d)));
  roundCorners(g,()=>m.doorSteel,f,sign,a-p/2,a+p/2,b-q/2,b+q/2,p/2-.0002);
  for(let k=1;k<bowl.length;k++)g.link(m.brushed,bowl[k-1],bowl[k],sign,true);g.fill(m.brushed,bowl.at(-1),sign);
  for(const k of [-1.5,-.5,.5,1.5])if(Math.abs(k*.14)<w/2)g.slab(m.brushed,f,x+k*.14,2.907,.011,.011,.0054,-.0004,.0024,.0014,3,sign);}
 // Glazing: a slim light edge, rubber set in the sheet and one flat pane on the chord of the curved opening.
 const z0=Math.abs(f(x,wy0)[2]),z1=Math.abs(f(x,wy1)[2]),chord=v=>mix(z0,z1,(v-wy0)/(wy1-wy0)),flat=(a,b,q=0)=>[a,b,sign*(Math.min(chord(b),Math.abs(f(a,b)[2]))-.003+q)];
 const ring=(q,fn,depth)=>{const o=[],W=P.w/2-q,H=P.h/2-q,r=P.r-q*.7;
  for(let c=0;c<4;c++){const sx=c===0||c===3?1:-1,sy=c<2?1:-1;for(let k=0;k<=6;k++){const a=(c+k/6)*Math.PI/2;o.push([sx*(W-r)+r*Math.cos(a),sy*(H-r)+r*Math.sin(a)]);}
   const p=o.at(-1),nx=[[-(W-r),H],[-W,-(H-r)],[W-r,-H],[W,H-r]][c],K=c%2?14:3;for(let k=1;k<K;k++)o.push([mix(p[0],nx[0],k/K),mix(p[1],nx[1],k/K)]);}
  return o.map(([a,b])=>fn(x+a,P.y+b,depth));};
 const rub=[ring(0,f,0),ring(.0028,f,.0022),ring(.0075,f,.0024),ring(.0110,flat,.0012),ring(.0118,flat,-.0045)];
 for(let k=1;k<rub.length;k++)g.link(k===rub.length-1?m.black:k<2?m.paneEdge:m.rubber,rub[k-1],rub[k],sign,true);
 const glass=(a,b)=>[a,b,sign*(chord(b)-.0085)],edge=ring(.0112,glass);
 g.link(m.black,rub.at(-1),edge,sign);g.fill(m.doorGlass,edge,sign);
 // Room side: rubber, then a slim metal reveal standing just off the laminate.
 const ins=(q,z)=>ring(q,back,z),a=ins(.0112,-.002);room.link(m.rubber,edge,a,sign);
 room.link(m.rubber,a,ins(.004,.0015),sign,true);room.link(m.doorReveal,ins(.004,.0015),ins(-.006,.0032),sign,true);room.link(m.brushed,ins(-.006,.0032),ins(-.016,.0015),sign,true);room.link(m.doorReveal,ins(-.016,.0015),ins(-.018,-.001),sign,true);
 // Edges: rubber nosing on the closing side, plain folded sheet towards the pocket.
 for(const e of [x0,x1]){const t=e<x?-1:1,close=t!==slide;
  g.grid(close?m.rubber:m.doorSteel,[0,1],[...lin(lo,1.5,6),...lin(1.5,hi,9).slice(1)],(p,q)=>[e,q,mix(f(e,q)[2],back(e,q)[2],p)],t*sign);
 }
 g.grid(m.doorSteel,[x0,x1],[0,1],(a,t)=>[a,lo,mix(f(a,lo)[2],back(a,lo)[2],t)],sign);
 // Recessed pull on the closing side of the room face, kick strip, operator's notice.
 const lockX=x-slide*(.5*w-.087);
 room.slab(m.brushed,back,lockX,1.825,.076,.153,.016,.0001,.0024,.002,3,-sign);
 room.slab(m.gasket,back,lockX,1.829,.052,.115,.018,.0024,.0032,.0005,3,-sign);
 room.slab(m.brushed,back,lockX+slide*.018,1.829,.014,.089,.003,.0032,.0060,.0015,3,-sign);
 room.grid(m.doorReveal,[x-w/2+.012,x+w/2-.012],lin(1.142,1.222,4),(a,b)=>back(a,b,.0016),-sign);
 marks.door(g,back,sign,x,y+h,slide,w);
 g.flush();room.flush();leaves.push({leaf:n,w,slide});
}
/** Rain gutter: a small folded channel over the head with rounded corners and two short legs. */
function gutter(ctx,s,sign,d){
 const {form,m}=ctx,{x,w,y,h}=d,X=w/2+E.roll+.012,Y=y+h+E.head+.005,R=.120,leg=.106,pts=[],K=11;
 pts.push([X,Y-leg]);for(let i=0;i<=K;i++){const a=i/K*Math.PI/2;pts.push([X-R+R*Math.cos(a),Y-R+R*Math.sin(a)]);}
 for(let i=1;i<6;i++)pts.push([mix(X-R,R-X,i/6),Y]);
 for(let i=0;i<=K;i++){const a=(1+i/K)*Math.PI/2;pts.push([R-X+R*Math.cos(a),Y-R+R*Math.sin(a)]);}
 pts.push([-X,Y-leg]);
 // Section across the path: u away from the opening, q out of the skin.
 const n=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return [dy/l,-dx/l];});
 const P=(i,[u,q])=>s(x+pts[i][0]+n[i][0]*u,pts[i][1]+n[i][1]*u,q),run=pts.map((_,i)=>i);
 const outer=[[.0125,-.001],[.0120,.0150],[.0100,.0195],[.0055,.0215]],lip=[[.0055,.0215],[-.0020,.0210],[-.0060,.0180]],under=[[-.0060,.0180],[-.0045,.0095],[-.0065,.0035],[-.0085,-.001]];
 for(const [mat,sec] of [[m.brushed,outer],[m.brushed,lip],[m.gasket,under]])form.grid(mat,run,sec.map((_,k)=>k),(i,k)=>P(i,sec[k]),sign);
 const loop=[...outer,...lip.slice(1),...under.slice(1)];
 for(const e of [0,pts.length-1])form.fill(m.brushed,loop.map(q=>P(e,q)),(e?-1:1)*sign);
}
