import {layout} from '../a/layout.js';
import {roomFace} from '../a/entry-door.js';
import {crewRoom} from '../a/crew-door.js';
import {lin,smooth} from '../a/form.js';
import {HEM} from './mesh.js';
import {SHAPE,CAB6_TAPER,cabNarrow,partition} from '../a/profile.js';
import {CAP0,JOIN_RIGHT,sideAt,roofAt,liningGap as gap,liningAt} from '../a/kuro-section.js';
const white=0xe9e8e1,edge=0xb6b6ae,metal=0x9d9c96,pvc=0xb2a394;
function floor(ctx) {
 const {s,b,hi}=ctx;
 function paving(x0,x1,g,e0=1.327,e1=e0){
  if(x1<=x0)return;
  const edge=Math.min(e0,e1);
  const L=x1-x0,mid=(x0+x1)*.5;
  b.box('base',0x554f46,mid,-.011,0,L,.019,2*edge-.014);
  const z=s.green&&g?.326:.347;
  function rug(y,z0,z1,key,tint){
   const scale=g?1.36:1.9;
   b.quad(key,tint,[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],[z0*scale,x0*scale,z1*scale,x1*scale]);
  }
  const fm=g&&s.green?'floor1':'floor0';
  // Warm rose traffic strip in the ordinary cars; the Green car has no brass
  // aisle band. Use one shared mineral linoleum texture with slab-specific tint.
  rug(0,-z,z,fm,g?(s.green?0xfffefa:0xe7a399):0xb4b2ab);
  for(const d of [-1,1]){
   const band=.0018;
   rug(0,Math.min(d*z,d*(z+band)),Math.max(d*z,d*(z+band)),'base',g&&s.green?0x7c736b:0x777872);
   const tone=g?(s.green?0xfbf7ef:0x85918b):0xaaa9a7,scale=g?1.36:1.9,i=d*(z+band),o=d*(edge-(e0===e1?0:.004));
   rug(0,Math.min(i,o),Math.max(i,o),fm,tone);
   // Tapered strip along a wall that draws in.
   if(e0!==e1){const q=[[x0,0,o],[x0,0,d*e0],[x1,0,d*e1],[x1,0,o]],w=[o*scale,d*edge*scale];
    if(d>0)b.quad(fm,tone,...q,[w[0],x0*scale,w[1],x1*scale]);else b.quad(fm,tone,q[1],q[0],q[3],q[2],[w[1],x0*scale,w[0],x1*scale]);}
  }
  if(!g)for(let k=x0+.28;k<x1;k+=.42)hi.box('base',0x706c64,k,.0006,0,.002,.0008,2*edge-.016);
 }
 // The Nagoya cab narrows toward the nose: its floor runs 4 mm in under the lining all the way.
 if(s.no===6){const turn=-CAB6_TAPER[0],end=s.cab.partition,X=turn>s.left&&turn<end?[...lin(s.left,turn,8),...lin(turn,end,3).slice(1)]:lin(s.left,end,11),edge=x=>lining6(s.car.floor,x,0)+.004;for(let i=1;i<X.length;i++)paving(X[i-1],X[i],false,edge(X[i-1]),edge(X[i]));paving(X.at(-1),s.aft,false);}else paving(s.left,s.aft,false);paving(s.aft,s.fore,true);
 // So does the panorama cab, below the waist: the slab stops 8 mm short of the skin.
 if(s.no===1&&s.right>CAP0){const edge=x=>Math.min(1.327,sideAt(x,s.car.floor-.02)-.008),X=[Math.max(s.fore,CAP0),...lin(Math.max(s.fore,CAP0),s.right,6).slice(1)];if(s.fore<CAP0)paving(s.fore,CAP0,false);for(let i=1;i<X.length;i++)paving(X[i-1],X[i],false,edge(X[i-1]),edge(X[i]));}else paving(s.fore,s.right,false);
 for(const {x,w} of s.doors)for(const d of [-1,1]){
  // Threshold plate: it stops behind the sliding leaf, whose step outside is part of the body.
  b.box('metal',0xaaa7a0,x,.009,d*1.234,w,.018,.076);
  for(let k=0;k<3;k++)hi.box('base',0x5b5c5e,x,.0188,d*(1.222+.018*k),w,.002,.006);
  hi.box('base',0xd5b257,x,.0189,d*1.201,w,.002,.021);
 }
}
/** Cab lining of the panoramic car: the saloon section carried forward, held clear of
 * the skin where the roof drops and the shoulders turn in. */
const shoulder=(fl,x,y)=>liningAt(x,y+fl);
/** Stations shared by the curved ceiling and wall of the panoramic cab: no T joints, no pinholes. */
const LONG=JOIN_RIGHT+.025,inCab=o=>o.kind==='cab'||o.kind==='crew';
const browX=s=>partition(s.fore,9.44,[...lin(s.fore,8.2,4),...lin(8.2,9.44,18),8.957,8.963,LONG,...[-1,1].flatMap(d=>layout(s.no,d).windows.filter(inCab).map(w=>w.kind==='crew'?crewRoom(w):w).flatMap(o=>[o.x-o.w*.5,o.x+o.w*.5]))]);
const under=(fl,x,y,z)=>{const top=w=>x>CAP0?roofAt(x,w)-fl-gap(x)*1.15:9,h=Math.min(y,top(0)),w=Math.max(0,Math.min(z,shoulder(fl,x,h)));return [Math.min(h,top(w)),w];};
/** Half width of the lining of the gangway car, which is drawn in toward the nose. */
const lining6=(fl,x,y)=>{const h=Math.min(y+fl,3.045);return Math.min(1.325,SHAPE(h)-(x<-CAB6_TAPER[0]?cabNarrow(x,h):0)-.047);};
function brow(ctx,d,profile){
 // Stations on both sides of the edges of the lamp housing keep it a crisp box.
 const section=profile.flatMap((p,i)=>i?[...[.600,.604,1.001,1.005].filter(z=>z>profile[i-1][1]&&z<p[1]).map(z=>[profile[i-1][0]+(p[0]-profile[i-1][0])*(z-profile[i-1][1])/(p[1]-profile[i-1][1]),z]),p]:[p]);
 const {s,b}=ctx,fl=s.car.floor,xs=browX(s);
 // Housings of the roof lamps show as a pod in the lining at either corner.
 const pod=(x,z)=>x>8.96&&z>.602&&z<1.003?2.915-fl:9,at=(x,i)=>{const [y,z]=under(fl,x,...section[i]);return [x,Math.min(y,pod(x,z)),z*d];};
 for(let j=1;j<xs.length;j++)for(let i=1;i<section.length;i++){
  const q=[at(xs[j-1],i-1),at(xs[j-1],i),at(xs[j],i),at(xs[j],i-1)];if(d>0)q.reverse();
  // Clipped points may coincide: start the quad at its widest corner, so that it has a normal.
  const size=k=>{const [a,b,c]=[q[(k+3)%4],q[k],q[(k+1)%4]],u=a.map((v,i)=>v-b[i]),w=c.map((v,i)=>v-b[i]);return Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]);};
  let k=0;for(let n=1;n<4;n++)if(size(n)>size(k)*1.05)k=n;
  if(size(k)>1e-6)b.quad('base',0x979b97,...q.slice(k),...q.slice(0,k));
 }
}
function ceiling(ctx) {
 const {s,b,hi}=ctx,L=s.fore-s.aft,mid=(s.fore+s.aft)*.5;
 // The panoramic brow falls away here; a full-length lining pierced the roof.
 const tip=s.green?s.right-.17:s.right;
 const section=[[2.086,0],[2.084,.316],[2.074,.394],[2.057,.449],[2.055,.72],[2.035,.917],[2.004,1.042],[1.978,1.133],[1.916,1.238],[1.873,1.288],[1.825,1.325]];
 for(const d of [-1,1]) {
  if(s.green)brow(ctx,d,section);
  for(let i=1;i<section.length;i++){
   const [p,q]=section[i-1],[r,t]=section[i];
   const runs=s.green?[[s.left,s.fore,0]]:s.no===6?[[s.left,s.cab.partition,1],[s.cab.partition,s.right,0]]:[[s.left,s.right,0]];
   for(const [a,e,cab] of runs)b.rail('base',cab?0x979b97:i<7?white:0xd3d2cb,a,e,[p,q*d],[r,t*d],d<0);
  }
  b.box('base',0xa2a098,mid,2.048,d*.584,L-.053,.023,.281);
  b.box('tube',0xf1eee7,mid,2.031,d*.584,L-.065,.017,.216);
  for(const r of [.462,.706])b.box('metal',0xbaafa4,mid,2.033,d*r,L-.052,.03,.017);
  const n=Math.max(1,Math.round(L/1.70)),l=L/n;
  for(let k=1;k<n;k++){
   const x=s.aft+l*k;
   hi.box('base',0xbfbbb0,x,2.077,d*.192,.003,.009,.382);
   if(s.green){
    // Amber inset is inside, not outside, the continuous diffuser. Actual
    // construction dimensions and distribution have not been surveyed.
    b.box('base',0xe4e0d7,x,2.019,d*.584,.216,.018,.218);
    b.round('warm',0xffdc92,x,2.008,d*.584,.118,.012,.168,.006,2);
   }else{
    // Very thin lens join; not a heavy band interrupting the ordinary lamps.
    b.box('base',0xd9d7cc,x,2.021,d*.584,.004,.004,.214);
   }
  }
 }
 for(let [u,v] of [[s.left,s.aft],[s.fore,tip]]){
  if(s.green&&u===s.fore)v=8.45; // the flat panel stops where the brow begins
  const x=.5*(u+v),l=v-u;
  if(l<.14)continue;
  b.box('base',s.green&&u===s.fore||s.no===6&&u===s.left?0x828888:0xd1cec3,x,2.01,0,l,.037,2.233);
  if((!s.green||u===s.left)&&(s.no!==6||v===s.right)){
   b.box('metal',0xa19d92,x,1.97,0,Math.min(1.192,l-.12),.049,.286);
   b.box('tube',0xd6d5d0,x,1.947,0,Math.min(1.165,l-.15),.021,.252);
  }
 }
}
function railings(ctx,d) {
 const {s,b,hi}=ctx,lo=s.aft+.069,up=s.fore-.069,L=up-lo,x=(lo+up)*.5;
 const ivory=s.green?0xd7cfb9:0xdeddd0;
 // 383's distinctive luggage shelf has a *solid* lower skin perforated by
 // separate frosted inspection windows. A continuous open slatted rack is wrong.
 const a0=.762,a1=.903,a2=1.114,a3=1.319,y=1.657,h=.043;
 for(const [a,q] of [[a0,a1],[a2,a3]])b.box('base',ivory,x,y,d*(a+q)*.5,L,h,q-a);
 b.box('base',0x36383a,x,1.659,d*.75,L,.042,.024);
 b.box('metal',0xb3b2ad,x,1.684,d*.75,L,.012,.027);
 b.box('base',0xe1ddd0,x,1.635,d*.752,L,.006,.021);
 b.box('base',0xb7b3a3,x,1.598,d*1.25,L,.091,.153);
 b.box('base',0x716e66,x,1.64,d*1.165,L,.009,.007);
 const pitch=L/s.rows;
 for(let i=0;i<s.rows;i++){
  const p=s.row1-i*s.pitch,u=lo+pitch*i,v=u+pitch;
  const windows=s.green?1:2;
  for(let k=0;k<windows;k++){
   const A=u+pitch*k/windows,B=u+pitch*(k+1)/windows,c=(A+B)/2;
   const width=Math.min(.226,(B-A)*.48),r=width*.5;
   for(const [g,j] of [[A,c-r],[c+r,B]])b.box('base',ivory,(g+j)*.5,y,d*(a1+a2)*.5,j-g,h,a2-a1);
   // The window is genuinely inset: neither a decal on an opaque shelf nor a black void.
   for(const side of [-1,1]){
    hi.box('base',0xc0bbae,c+side*(r-.007),y-.006,d*(a1+a2)*.5,.014,.026,a2-a1);
    hi.box('base',0xc0bbae,c,y-.006,d*((a1+a2)*.5+side*((a2-a1)*.5-.007)),width-.028,.026,.014);
   }
   const p0=c-r+.011,p1=c+r-.011,q0=d*(a1+.011),q1=d*(a2-.011),py=y+.006;
   b.quad('shelfwindow',0xd6d7ca,[p0,py,q0],[p0,py,q1],[p1,py,q1],[p1,py,q0]);
  }
  if(s.no===2&&i===0&&d>0)hi.tag('wheelchair',p-.216,1.658,d*.736,.031,.031,0,-d);
  hi.tag('row'+(i+1)+(d===1?1:0),p,1.658,d*.736,.231,.036,0,-d);
  if(s.green){
   const ctr=Math.max(lo+.14,Math.min(up-.14,p+.26)),board=0xa29b8c;
   hi.round('base',board,ctr,1.63,d*1.011,.153,.015,.211,.006,1);
   for(const q of [-1,1]){
    const zz=d*(1.011+q*.04);hi.box('base',0x414445,ctr,1.619,zz,.085,.011,.056);
    for(let j=-1;j<=1;j++)hi.box(q===-1?'warm':'base',q===-1?0xf5d5a2:0x76766b,ctr+j*.018,1.613,zz,.01,.004,.04);
   }
  }
 }
}
function windows(ctx,d) {
 const {s,b,hi}=ctx,{left,right}=s;
 const openings=[...layout(s.no,d).windows.map(w=>w.kind==='crew'?crewRoom(w):w),...s.doors.map(o=>({...o,y:o.y+o.h*.5,kind:'door'}))].sort((a,b)=>a.x-b.x);
 const wcolor=s.green?0xdcd8cc:0xf1f0eb;
 // Panoramic cab: the lining follows the skin inwards, and beside the long pane of the
 // left-hand seat (d>0) it is only a low board.
 const long=LONG,sill=1.765-s.car.floor;
 const near=openings.filter(inCab),gridX=browX(s),gridY=[...lin(0,1.8,15),sill,...near.flatMap(o=>[o.y-o.h*.5-s.car.floor,o.y+o.h*.5-s.car.floor])];
 function skirt(x0,x1,y0,y1){
  if(x1<=x0)return;
  if(d>0&&x1>long&&y1>sill){if(x0<long)skirt(x0,long,y0,y1);skirt(Math.max(x0,long),x1,y0,Math.min(y1,sill));return;}
  if(y1<=y0)return;
  // One set of stations for every piece, so that neighbours share all their corners.
  const xs=partition(x0,x1,gridX),ys=partition(y0,y1,gridY),at=(x,y)=>[x,y,d*Math.min(1.325,shoulder(s.car.floor,x,y))];
  for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){const q=[at(xs[i-1],ys[j-1]),at(xs[i-1],ys[j]),at(xs[i],ys[j]),at(xs[i],ys[j-1])];if(d<0)q.reverse();b.quad('base',0x5e666a,...q);}
 }
 // The gangway cab is drawn in toward the nose; its lining stays inside that skin.
 function drawn(x0,x1,y0,y1){
  if(x1<=x0)return;const turn=-CAB6_TAPER[0],Y=lin(y0,y1,Math.max(1,Math.ceil((y1-y0)/.12))),X=x1>turn&&x0<turn?[...lin(x0,turn,4),x1]:lin(x0,x1,4),at=(x,y)=>[x,y,d*lining6(s.car.floor,x,y)];
  for(let i=1;i<X.length;i++)for(let j=1;j<Y.length;j++){const q=[at(X[i-1],Y[j-1]),at(X[i-1],Y[j]),at(X[i],Y[j]),at(X[i],Y[j-1])];if(d<0)q.reverse();b.quad('base',0x808780,...q);}
 }
 function line(x0,x1,y0,y1){
  if(x1-x0<=.0001||y1-y0<=.0001)return;
  const cut=s.cab?s.cab.partition:100,Y=[y0,...HEM.filter(v=>v>y0+.001&&v<y1-.001),y1],f=(a,e,paint)=>{if(e>a)for(let i=1;i<Y.length;i++)b.face('base',paint,(a+e)*.5,(Y[i]+Y[i-1])*.5,d*1.325,e-a,Y[i]-Y[i-1],0,-d)};
  if(s.green){f(x0,Math.min(x1,cut),wcolor);skirt(Math.max(cut,x0),x1,y0,y1);}
  else if(s.no===6){drawn(x0,Math.min(x1,cut),y0,y1);f(Math.max(cut,x0),x1,wcolor)}
  else f(x0,x1,wcolor);
 }
 // The leaf leans in with the body at its foot: door posts and the lining over the pocket draw in before it.
 const lean=(v,z)=>Math.min(z,roomFace(v+s.car.floor)-.009),FOOT=[0,.05,.10,.15,.20,.24,.30],HEAD=[1.26,1.40,1.52,1.60,1.68,1.76,1.825,1.876];
 function post(o,mat,paint,x,w,out,into,least){
  const ys=[...FOOT,...HEAD],a=x-w*.5,e=x+w*.5,zo=v=>lean(v,out),zi=v=>Math.min(into,zo(v)-least),Q=(...q)=>{if(d<0)q.reverse();o.quad(mat,paint,...q);};
  for(let i=1;i<ys.length;i++){const u=ys[i-1],v=ys[i];
   Q([a,u,d*zi(u)],[a,v,d*zi(v)],[e,v,d*zi(v)],[e,u,d*zi(u)]);
   Q([a,u,d*zo(u)],[a,v,d*zo(v)],[a,v,d*zi(v)],[a,u,d*zi(u)]);
   Q([e,u,d*zi(u)],[e,v,d*zi(v)],[e,v,d*zo(v)],[e,u,d*zo(u)]);
  }
 }
 function pocket({x,w,slide}){
  const t=slide,a=x+t*w*.5,far=a+t*(w+.030);
  for(const [x0,x1] of [[Math.max(left,s.no===6?s.cab.partition+.020:-1e3,Math.min(a,far)),Math.min(Math.max(a,far),s.aft)],[Math.max(Math.min(a,far),s.fore),Math.min(right,Math.max(a,far))]]){
   if(x1-x0<.02)continue;
   for(const [ys,paint] of [[FOOT,0xb9b6ad],[HEAD,wcolor]])for(let i=1;i<ys.length;i++){const u=ys[i-1],v=ys[i],z=q=>d*Math.min(1.3245,lean(q,1.325)-.003);if(Math.max(d*z(u),d*z(v))>1.3240)continue;
    const q=[[x0,u,z(u)],[x0,v,z(v)],[x1,v,z(v)],[x1,u,z(u)]];if(d<0)q.reverse();b.quad('base',paint,...q);
    for(const e of [x0,x1]){const c=[[e,u,d*1.325],[e,v,d*1.325],[e,v,z(v)],[e,u,z(u)]];if((e===x1)===(d>0))c.reverse();b.quad('base',paint,...c);}
   }
  }
 }
 for(const o of s.doors)pocket(o);
 let cursor=left;
 for(const {x,w,y,h,kind,row=0} of openings){
  const lo=Math.max(left,x-w*.5),up=Math.min(right,x+w*.5),y0=y-h*.5-s.car.floor,y1=y+h*.5-s.car.floor;
  if(lo>=up)continue;
  line(cursor,lo,0,1.825);
  line(lo,up,0,Math.min(1.825,y0));
  if(kind!=='door')line(lo,up,y1,1.825);
  if(kind==='door'){
   // The lining below the curved header is not carried across the doorway.
   b.box('base',0xd9d3ca,x,1.87,d*1.283,w,.086,.038);
  }
  cursor=up;
  if(kind==='door'){
   for(const p of [lo,up]){
    post(b,'base',0x84868a,p,.066,1.3255,1.2785,.010);
    post(hi,'metal',0xc1beb5,p,.029,1.283,1.251,.012);
   }
  }
  if(kind!=='saloon')continue;
  // Shallow ledge: it ends clear of the window-side arm rests, which stand at the same height.
  b.box('base',0xcac6bc,x,y0-.028,d*1.306,w+.1,.053,.042);
  hi.box('base',0xf4f0e4,x,y0-.006,d*1.3035,w+.067,.013,.043);
  hi.box('base',0x737577,x,y0-.052,d*1.2865,w+.079,.009,.009);
  for(const p of [lo,up]){
   const sign=p===lo?1:-1;
   b.box('base',0xb8afa2,p-sign*.009,(y0+y1)*.5,d*1.308,.021,h,.036);
   // A few unfastened panels are drawn part-way, as seen in the two
   // April 2026 seat studies; this is a display arrangement, not A4's
   // recorded opening at the target time. Others gather at a mid-height tie.
   const cloth=s.green?'curtain1':'curtain';
   const drawn=(row!==0&&((s.no*11+row*3+(d>0?2:0)+(sign>0?1:4))%9===0));
   const tint=s.green?0xe1e2de:0xffede6,shade=s.green?0xc3c8c7:0xd8bcba;
   if(drawn){
    const count=18,W=w*(s.green?.30:.46);
    const f=(u,Y,yid)=>{
     const amp=yid===0?.026:yid===1?.034:.019,off=(.5+.5*Math.cos(u*Math.PI*count+yid*.12))*amp;
     return [p+sign*(-.019+W*u+.007*Math.sin(u*12+yid)),Y+(yid===0?.007*Math.sin(u*6*Math.PI):0),d*(1.226+off+.005*u)];
    };
    for(let k=0;k<count;k++)for(let j=0;j<2;j++){
     const ys=[y0+.017,(y0+y1)*.5,y1-.008],u=k/count,v=(k+1)/count;
     const q=[f(u,ys[j],j),f(v,ys[j],j),f(v,ys[j+1],j+1),f(u,ys[j+1],j+1)];
     if(sign===d)q.reverse();
     hi.quad(cloth,k%2?tint:shade,...q,[u*W*5.2,ys[j]*4.2,v*W*5.2,ys[j+1]*4.2]);
    }
   }else{
    const levels=[[y0+.023,.049],[y0+.17,.018],[y0+.283,-.004],[y0+.427,.017],[y1-.097,.043],[y1-.009,.05]];
    b.box('base',s.green?0xb8bbb5:0xc7aaa5,p-sign*.028,(y0+y1)*.5,d*1.28,.098,h-.026,.04);
    for(let k=0;k<8;k++){
     const f=(t,k)=>[p+sign*(-.103+(.157+t[1])*k/8),t[0],d*(1.237+(k%2)*.024+(k<2?.015:0))];
     for(let j=1;j<levels.length;j++){
      const pts=[f(levels[j-1],k),f(levels[j-1],k+1),f(levels[j],k+1),f(levels[j],k)];
      if(sign===d)pts.reverse();
      hi.quad(cloth,k%2===0?tint:shade,...pts,[k*.048,levels[j-1][0]*4.2,(k+1)*.048,levels[j][0]*4.2]);
     }
    }
    hi.box('metal',0xa1a398,p-sign*.024,y0+.274,d*1.232,.172,.025,.028);
   }
   if(p===lo){const X=p-sign*.109;hi.wire('metal',0xbebfb6,[[X,1.558,d*1.302],[X,1.524,d*1.247],[X,1.52,d*1.208],[X,1.531,d*1.19],[X,1.558,d*1.183]],.0075,7);}
   hi.rod('metal',0xb0a58b,p-sign*.063,y0+.271,d*1.211,p-sign*.063,y0+.271,d*1.217,.009);
   hi.box('base',edge,p-sign*.096,.365,d*1.321,.002,.714,.007);
  }
 }
 line(cursor,right,0,1.825);
 const L=s.fore-s.aft-.13,xc=(s.fore+s.aft)*.5;
 b.box('base',0x8f8c83,xc,.141,d*1.286,L,.251,.08);
 b.box('base',0xb2aca0,xc,.246,d*1.245,L,.056,.023);
 for(let k=0;k<4;k++)hi.box('base',0x635f59,xc,.078+k*.023,d*1.244,L,.011,.007);
}
export function salon(ctx) {
 floor(ctx);ceiling(ctx);
 for(const d of [-1,1]){windows(ctx,d);railings(ctx,d)}
}

