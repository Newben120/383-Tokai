/** B • the roof half of the air conditioner, one per car (the other half hangs below the floor).
 * Read from seven photographs: heights and slots from solved side views of A5 (cars 2-5) and A7/A110
 * (cars 1-5), the plan of the ends from the silhouettes of the same views, lids and rails from three
 * views from above (A20x 2021, A-set 2011, A-set 2017) and the ends from three head-on views.
 * The published 3,725 mm is the top of the white casing; the lid rails stand another 36 mm above it.
 * Estimated: depth of the recesses, sheet thickness, everything under the lids. */
import {pm,tone} from './shop.js';
import {skin} from './gate-coupler.js';
const C=1.332,Z=.905,BASE=3.340,SHOULDER=3.612,TOP=3.725,FLAT=.709;
export const SLOTS={x:.72,w:.33,y:[3.414,3.470,3.526],h:.022},UNIT={half:C+1,top:TOP};
// Plan of the end casing from the seam (u = 0) round the corner to the middle of the front.
const FOOT=[[.004,Z],[.10,Z],[.165,.904],[.225,.896],[.34,.853],[.48,.800],[.62,.747],[.74,.702],[.83,.668],[.886,.642],[.930,.606],[.958,.562],[.973,.510],[.982,.42],[.990,.29],[.996,.15],[1,0]];
const RIM=[[.004,FLAT],[.10,.709],[.165,.709],[.225,.709],[.34,.706],[.48,.697],[.62,.683],[.74,.659],[.80,.632],[.842,.598],[.874,.556],[.893,.508],[.905,.450],[.914,.37],[.922,.26],[.928,.14],[.931,0]];
const crease=u=>BASE+.020+(SHOULDER-BASE-.020)*Math.max(0,1-Math.pow(u/.965,2.1));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),bez=(a,b,c,t)=>mix(mix(a,b,t),mix(b,c,t),t),len=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
function end(g,e){
  // Half outline seam > front, mirrored to the other seam; coarser with distance.
  const pick=g.near?FOOT.map((_,i)=>i):g.mid?[0,2,3,5,7,9,11,13,16]:[0,3,8,11,16],half=pick.map(i=>[FOOT[i],RIM[i]]),
    cols=half.map(([f,r])=>[f,r,1]).concat(half.slice(0,-1).reverse().map(([f,r])=>[f,r,-1])),n=g.near?4:g.mid?2:1;
  const stack=([f,r,s])=>{
    const at=(u,y,z)=>[e*(C+u),y,s*z],k=crease(f[0]),foot=at(f[0],BASE,f[1]),K=at(f[0],k,f[1]),R=at(r[0],TOP,r[1]),d=len(K,R),h=k-BASE,
      a=mix(K,foot,Math.min(.048,.5*h)/Math.max(.001,h)),b=mix(K,R,Math.min(.050,.30*d)/d),c=mix(R,K,Math.min(.030,.25*d)/d),q=at(r[0]-.032*Math.min(1,f[0]*8),TOP+.001,Math.max(0,r[1]-(f[0]<.8?.034:.034*r[1]/.6)));
    const o=[foot,mix(foot,a,.5)];
    for(let i=0;i<=n;i++)o.push(bez(a,K,b,i/n));
    if(g.mid)o.push(mix(b,c,.5));
    for(let i=0;i<=(g.near?3:1);i++)o.push(bez(c,R,q,i/(g.near?3:1)));
    return o;
  };
  const S=cols.map(stack),rows=S[0].map((_,i)=>S.map(q=>q[i])),m=cols.length;
  // Brake dust and rain marks gather on the face that meets the airflow and along its foot.
  const soil=(p)=>{const u=Math.abs(p[0])-C,h=(p[1]-BASE)/(TOP-BASE),f=Math.max(0,Math.min(1,(u-.70)/.24)),w=f*(.30+.16*Math.sin(p[2]*9+e)+.12*Math.sin(p[2]*23+h*7))+.16*Math.max(0,1-h*2.6);return tone('acWhite',0x8f7a59,Math.max(0,Math.min(.55,w)));};
  skin(g,(i,j)=>soil(rows[i][j]),rows,p=>[e*Math.max(0,Math.abs(p[0])-C-.3)*1.4,p[1]-3.42,p[2]],{ring:false});
  // Flat of the end casing, closed between the two rims.
  const top=rows.at(-1);for(let j=0;j<(m-1)/2;j++){const a=top[j],b=top[j+1],c=top[m-2-j],d=top[m-1-j];g.face('acWhite',c===b?[a,b,d]:[a,b,c,d],[0,1,0]);}
  if(!g.mid){g.box('coolerLid',e*(C+.48),TOP+.004,0,.62,.012,.93);return;}
  // Inspection lid between two dark intake openings.
  g.box('belt',e*(C+.485),TOP+.0015,0,.652,.006,.956);g.box('coolerLid',e*(C+.485),TOP+.005,0,.630,.010,.932,.003);
  for(const s of pm){
    g.box('vent',e*(C+.43),TOP+.0012,s*.566,.50,.0044,.066);
    if(g.near){
      for(const k of pm)g.box('acWhite',e*(C+.43),TOP+.003,s*(.566+k*.037),.52,.008,.008);
      for(let i=0;i<11;i++)g.box('iron',e*(C+.205+i*.045),TOP+.003,s*.566,.005,.005,.066);
      // Two set screws near the top of the front face, one near the foot beside the seam.
      g.rod('pin',[e*(C+.945),3.652,s*.30],[e*(C+.966),3.655,s*.30],.012,8);
      g.pin('plate',s,e*(C+.020),3.411,s*Z,.011,.011);
    }
    // Latch beside the lid.
    g.box('soot',e*(C+.225),TOP+.026,s*.222,.055,.034,.064,.004);
  }
  g.rod('belt',[e*(C+.225),TOP+.026,-.20],[e*(C+.225),TOP+.026,.20],.010,6);
}
export function cooler(g){
  g.box('vent',0,3.360,0,4.40,.060,1.10);g.box('vent',0,3.362,0,2*C+.30,.044,2*Z-.05);
  for(const s of pm){
    // Side sheet of the middle section, bent inwards over the rounded shoulder.
    const sec=[[Z,BASE+.030],[Z,3.400],[Z,3.545]];
    for(let i=0,n=g.near?6:g.mid?3:1;i<=n;i++)sec.push(bez([Z,SHOULDER-.044],[Z,SHOULDER],[Z-.042,SHOULDER+.024],i/n));
    sec.push([.832,SHOULDER+.0415]);
    const {x:X,w,y:rows,h}=SLOTS,cut=[[-X-w/2,-X+w/2],[X-w/2,X+w/2]],xs=[-C+.0075,...cut.flat(),C-.014];
    // Sheet with six real slots: strips between them, dark duct behind.
    const levels=[BASE+.030,...rows.flatMap(y=>[y-h/2,y+h/2]),SHOULDER-.044];
    if(g.mid){
      for(let i=1;i<levels.length;i++)for(let j=1;j<xs.length;j++){
        if(i%2===0&&j%2===0)continue;
        g.face('acWhite',[[xs[j-1],levels[i-1],s*Z],[xs[j],levels[i-1],s*Z],[xs[j],levels[i],s*Z],[xs[j-1],levels[i],s*Z]],[0,0,s]);
      }
      for(const [a,b] of cut){
        g.box('vent',(a+b)/2,3.470,s*(Z-.040),w+.03,.16,.012);
        for(const y of rows)for(const k of pm)g.face('acWhite',[[a,y+k*h/2,s*Z],[b,y+k*h/2,s*Z],[b,y+k*h/2,s*(Z-.030)],[a,y+k*h/2,s*(Z-.030)]],[0,-k,0],k>0?.70:.9);
        if(g.near)for(const y of rows)for(const q of [a,b])g.face('acWhite',[[q,y-h/2,s*Z],[q,y+h/2,s*Z],[q,y+h/2,s*(Z-.030)],[q,y-h/2,s*(Z-.030)]],[q===a?1:-1,0,0],.8);
      }
    }else{
      g.face('acWhite',[[xs[0],levels[0],s*Z],[xs.at(-1),levels[0],s*Z],[xs.at(-1),levels.at(-1),s*Z],[xs[0],levels.at(-1),s*Z]],[0,0,s]);
      for(const [a,b] of cut)g.face('belt',[[a,3.40,s*(Z+.003)],[b,3.40,s*(Z+.003)],[b,3.54,s*(Z+.003)],[a,3.54,s*(Z+.003)]],[0,0,s]);
    }
    const bend=sec.slice(3);skin(g,'acWhite',[-C+.0075,0,C-.014].map(x=>bend.map(([z,y])=>[x,y,s*z])),p=>[0,p[1]-3.5,p[2]],{ring:false});
    g.face('soot',[[-C,3.35,s*(Z-.020)],[C,3.35,s*(Z-.020)],[C,3.395,s*(Z-.020)],[-C,3.395,s*(Z-.020)]],[0,0,s]);
    // Gasket in the seam to either end casing.
    for(const e of pm)for(let i=1;i<sec.length;i++){const [a,b]=[sec[i-1],sec[i]],q=([z,y],x)=>[x,y-.006,s*(z-.008)];g.face('soot',[q(a,e*(C-.018)),q(a,e*(C+.010)),q(b,e*(C+.010)),q(b,e*(C-.018))],[0,.3,s]);}
    if(g.near)for(const x of [-1.055,-.31,.31,1.055])g.pin('plate',s,x,3.411,s*Z,.011,.011);
    // Three lids folded over the shoulder: gap below their lower edge, joints .69 m apart.
    const L=[[.826,3.653],[FLAT+.016,TOP-.0055],[FLAT-.012,TOP+.004]],J=[-C+.020,-.345,.345,C-.020];
    g.face('soot',[[-C,3.640,s*.852],[C,3.640,s*.852],[C,TOP-.012,s*.70],[-C,TOP-.012,s*.70]],[0,1,s]);
    for(let i=1;i<J.length;i++){
      const a=J[i-1]+.005,b=J[i]-.005,up=(z,y,o)=>[z+o*.5,y+o*.86];
      for(let k=1;k<L.length;k++){const [p,q]=[L[k-1],L[k]].map(([z,y])=>up(z,y,.012));g.face('coolerLid',[[a,p[1],s*p[0]],[b,p[1],s*p[0]],[b,q[1],s*q[0]],[a,q[1],s*q[0]]],[0,1,s*(k===1?.6:.2)],.95);}
      const p=up(...L[0],.012);g.face('coolerLid',[[a,p[1],s*p[0]],[b,p[1],s*p[0]],[b,L[0][1],s*L[0][0]],[a,L[0][1],s*L[0][0]]],[0,-.4,s],.7);
      const q=up(...L.at(-1),.012);if(s>0)g.face('coolerLid',[[a,q[1],q[0]],[b,q[1],q[0]],[b,q[1],-q[0]],[a,q[1],-q[0]]],[0,1,0]);
      if(g.near)for(const x of [a+.075,b-.075]){g.box('plate',x,3.644,s*.846,.030,.012,.030,.002);g.rod('pin',[x,3.640,s*.852],[x,3.660,s*.862],.006,6);}
    }
  }
  for(const e of pm){
    end(g,e);
    // Lid rail over the seam: two open box sections, the lid frame between them.
    if(g.mid)for(const s of pm){
      g.box('beamDark',e*(C-.055),TOP+.021,s*.495,.042,.030,.310,.003,.9);g.box('soot',e*(C-.055),TOP+.021,s*.336,.034,.023,.010);g.box('soot',e*(C-.055),TOP+.021,s*.655,.050,.034,.022,.003);
    }
    if(g.near)g.box('coolerLid',e*(C-.055),TOP+.017,0,.030,.010,.64,.002,.8);
  }
}
