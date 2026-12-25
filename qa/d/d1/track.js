/** Agent D · conventional line display track, not a surveyed site.
 * Nominal 60 kg rail, 1067 mm between inner faces. See docs/D-evidence.json.
 */
import * as T from 'three';
import {V,rng,Batch,station,point,tangent,mesh,instances,finalInstances,geometry} from './mesh.js';
import {trackLight} from './materials.js';
const HALF=.566,PITCH=.625,SPAN=40,M=400,TIES=2*M/PITCH+1;
const profile=[
  [-.002,-.0325],[0,-.024],[0,.024],[-.002,.0325],
  [-.038,.0325],[-.047,.023],[-.049,.011],[-.057,.00825],
  [-.136,.00825],[-.144,.019],[-.153,.060],[-.157,.0725],[-.174,.0725],
  [-.174,-.0725],[-.157,-.0725],[-.153,-.060],[-.144,-.019],[-.136,-.00825],
  [-.057,-.00825],[-.049,-.011],[-.047,-.023],[-.038,-.0325],[-.002,-.0325]
];
const sections=[];
for(let i=-M/PITCH;i<=M/PITCH;i++){
  if(Math.abs(i)<=128||i%(Math.abs(i)>288?8:4)===0)sections.push(i*PITCH);
}
// Section [local Y, local Z, bank weight]. Reuse typed arrays on parameter changes.
function sweep(root,name,paths,mat,tile=1,ss=sections,tint=null){
  const idx=[],p=[],uv=[],color=[],n=[],entries=[];
  for(const path of paths){
    const uvLen=[0];
    for(let j=1;j<path.length;j++)uvLen.push(uvLen[j-1]+Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]));
    const N=path.length-1;
    for(let i=0;i<ss.length;i++){
      const s=ss[i];
      for(let j=0;j<N;j++){
        let a=path[j],b=path[j+1],dy=b[0]-a[0],dz=b[1]-a[1],dl=Math.hypot(dy,dz);
        for(let u=0;u<2;u++){
          const v=path[j+u],base=p.length/3;
          p.push(s,v[0],v[1]);n.push(0,dz/dl,-dy/dl);
          uv.push(s/tile,uvLen[j+u]/tile);
          if(tint)color.push(...tint(s,j+u));
          entries.push(i,v[0],v[1],v[2]??1,dz/dl,-dy/dl);
          if(!u&&i>0){
            const last=base-N*2;
            idx.push(last,last+1,base,base,last+1,base+1);
          }
        }
      }
    }
  }
  const g=geometry(p,idx,uv,color,n);
  const obj=mesh(root,name,g,mat,false,true),attr=Float32Array.from(entries);
  const pp=g.attributes.position,nn=g.attributes.normal;
  pp.setUsage(T.DynamicDrawUsage);nn.setUsage(T.DynamicDrawUsage);
  function deform(k,b){
    const poses=ss.map(s=>station(s,k,b));
    for(let j=0,i=0;j<attr.length;j+=6,i++){
      const r=poses[attr[j]],y=attr[j+1],z=attr[j+2],w=attr[j+3],ny=attr[j+4],nz=attr[j+5];
      const c=1-(1-r.u)*w,sz=r.v*w;
      const localZ=c*z+y*sz,wz=c*nz+ny*sz;
      pp.setXYZ(i,r.x-r.t*localZ,c*y-z*sz,r.z+r.c*localZ);
      nn.setXYZ(i,-r.t*wz,c*ny-nz*sz,r.c*wz);
    }
    pp.needsUpdate=true;nn.needsUpdate=true;g.computeBoundingSphere();
  }
  return {obj,deform};
}
function ties(close){
  const g=new Batch();
  if(!close){
    // Same height as the contact pads, three visible faces at long range.
    const A=V(-.11,-.193,-1.04),B=V(-.11,-.193,1.04),C=V(.11,-.193,1.04),D=V(.11,-.193,-1.04);
    g.face(A,B,C,D,0x958f86);
    g.face(V(-.125,-.302,-1.04),V(-.125,-.302,1.04),B,A,0x777368);
    g.face(D,C,V(.125,-.302,1.04),V(.125,-.302,-1.04),0x777368);
    return g.build();
  }
  const sec=[[-1.05,-.221,.102],[-1.031,-.198,.119],[-.79,-.189,.121],[-.343,-.189,.12],
      [-.203,-.219,.112],[.203,-.219,.112],[.343,-.189,.12],[.79,-.189,.121],
      [1.031,-.198,.119],[1.05,-.221,.102]];
  let prev=null;
  for(const [z,y,w] of sec){
    const cur=[V(-.125,-.347,z),V(-w,y-.014,z),V(-w+.014,y,z),V(w-.014,y,z),V(w,y-.014,z),V(.125,-.347,z)];
    if(prev)for(let j=0;j<5;j++)g.face(prev[j],cur[j],cur[j+1],prev[j+1],j===2?0xa9a49b:0x999389);
    else g.face(cur[0],cur[1],cur[4],cur[5],0x807c70);
    prev=cur;
  }
  g.face(prev[5],prev[4],prev[1],prev[0],0x827d70);
  for(const z of [-HALF,HALF])g.box(0x343232,0,-.1815,z,.168,.015,.183);
  return g.build();
}
function clipKit(){
  const g=new Batch();
  for(const z of [-HALF,HALF])for(const dir of [-1,1]){
    const p=z+dir*.117;
    g.box(0x594a3e,0,-.169,p,.105,.04,.065);
    g.box(0x786659,0,-.14,z+dir*.082,.090,.009,.076,dir*.47);
    g.box(0x655348,0,-.135,z+dir*.143,.089,.011,.064,-dir*.55);
    g.tube(0x67544a,V(0,-.164,p),V(0,-.122,p),.0245,6,.0245,true);
    g.tube(0x85694d,V(0,-.127,p),V(0,-.105,p),.0185,6);
    g.tube(0x625345,V(0,-.105,p),V(0,-.097,p),.011,6);
  }
  return g.build();
}
// Keep poles vertical. Only the suspension follows track cant. The two variants
// support the opposite ends of the wire stagger.
function mast(bank,dir){
  const g=new Batch(),bz=3.64;
  const wire=point(station(0,0,bank),5,dir*.125);
  const y=wire.y,z=wire.z;
  g.tube(0x97948e,V(0,-.98,bz),V(0,8.72,bz),.197,10,.127);
  g.tube(0x807e78,V(0,-1.14,bz),V(0,-.31,bz),.31,10);
  g.tube(0x706f69,V(0,8.58,bz),V(0,8.75,bz),.142,10);
  for(const h of [y-.12,y+1.77,y+2.34,3.72,4.05]){
    g.tube(0x666668,V(0,h-.037,bz),V(0,h+.037,bz),.185,10);
    g.box(0x575652,-.17,h,bz,.08,.096,.063);
  }
  g.box(0x686864,0,y+1.80,(bz+z-.29)/2,.085,.092,bz-z+.29);
  g.tube(0x71706c,V(0,y+1.814,z-.16),V(0,y-.09,bz),.036,6);
  g.tube(0x666764,V(0,y+.15,bz),V(0,y+.15,z+.82),.034,7);
  for(let i=0;i<7;i++){
    const f=bz-.38-i*.068;
    g.tube(0xc5cec8,V(0,y+.15,f),V(0,y+.15,f-.044),.092,8,.043);
    g.tube(0xc5cec8,V(0,y+1.728+i*.055,z),V(0,y+1.703+i*.055,z),.049,8,.084);
  }
  g.tube(0x534f43,V(0,y+1.386,z),V(0,y+2.12,z),.025,6);
  g.tube(0x544e44,V(0,y+.15,z+.97),V(0,y+.014,z),.021,6);
  g.box(0x4c4945,0,y+.029,z,.143,.052,.038);
  g.box(0x403d39,0,y+1.39,z,.17,.065,.071);
  g.box(0x5a5a58,0,7.38,bz+.54,.072,.073,1.05);
  for(const dz of [.44,.92]){
    g.tube(0x777970,V(0,7.38,bz+dz),V(0,7.66,bz+dz),.046,7);
    g.tube(0xc4c5bb,V(0,7.43,bz+dz),V(0,7.56,bz+dz),.078,7);
  }
  g.box(0xb3afa0,0,2.16,bz-.185,.16,.23,.018);
  return g.build();
}
// Fit arm movement in contact wire coordinates. Exact at the end points, smooth in-between.
function adjustableMast(dir){
  const basis=mast(0,dir),A=mast(-.10,dir),B=mast(.10,dir);
  const a=A.attributes.position.array,b=B.attributes.position.array;
  const offsets=basis.attributes.position.array.slice();
  A.dispose();B.dispose();
  basis.attributes.position.setUsage(T.DynamicDrawUsage);
  function set(bank){
    const dst=basis.attributes.position;
    const s=Math.sin(bank)/Math.sin(.1),c=(1-Math.cos(bank))/(1-Math.cos(.1));
    for(let i=0;i<offsets.length;i++){
      const v=offsets[i];
      dst.array[i]=v+(b[i]-a[i])*.5*s+((b[i]+a[i])*.5-v)*c;
    }
    dst.needsUpdate=true;basis.computeBoundingSphere();
  }
  return {g:basis,set};
}
function lineNetwork(root){
  const keys=[],indices=[],colors=[],pos=[],norm=[];
  const segments=M*2/SPAN;
  const col=new T.Color();
  function segment(index,s,y,z,r,ny,nz,bright){
    keys.push(index,s,y,z,r,ny,nz);
    pos.push(0,0,0);norm.push(0,1,0);colors.push(col.r*bright,col.g*bright,col.b*bright);
  }
  function wire(index,run,color,radius,sides=5){
    col.set(color);
    for(let i=0;i<run.length;i++){
      const off=pos.length/3,[s,y,z]=run[i];
      for(let q=0;q<sides;q++){
        const th=q/sides*Math.PI*2;
        segment(index,s,y,z,radius,Math.cos(th),Math.sin(th),.9+.1*Math.cos(th));
        if(i){
          const a=off-sides+q,b=off-sides+(q+1)%sides,c=off+q,d=off+(q+1)%sides;
          indices.push(a,b,c,c,b,d);
        }
      }
    }
  }
  for(let i=-segments/2;i<segments/2;i++){
    const stagger=(i%2===0?.125:-.125);
    const list=[[],[],[],[]];
    for(let j=0;j<=24;j++){
      const t=j/24,s=(i+t)*SPAN,y=5,z=stagger*(1-2*t),drop=4*t*(1-t);
      list[0].push([s,y+.008,z]);
      list[1].push([s,y+1.39-.60*drop,z]);
      list[2].push([s,7.67-.58*drop,4.08]);
      list[3].push([s,7.67-.58*drop,4.56]);
      if(j%3===0&&j&&j<24){
        col.set(0x3a3734);
        const hi=y+1.39-.60*drop,iw=pos.length/3;
        for(const h of [y+.014,hi])for(let n=0;n<4;n++){
          const a=Math.PI*.5*n;
          segment(4,s,h,z,.0048,Math.cos(a),Math.sin(a),1);
          if(h===hi){
            const u=iw+n,v=iw+(n+1)%4;
            indices.push(u,u+4,v,v,u+4,v+4);
          }
        }
      }
    }
    for(let l=0;l<4;l++)wire(l,list[l],l===0?0x7d5842:0x494841,l===0?.008:.010);
  }
  const g=geometry(pos,indices,[],colors,norm);
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.35,side:T.DoubleSide});
  const w=mesh(root,'架線・ちょう架線・ハンガ・補助線',g,mat,false,false);
  const pp=g.attributes.position,nn=g.attributes.normal,field=Float64Array.from(keys);
  pp.setUsage(T.DynamicDrawUsage);nn.setUsage(T.DynamicDrawUsage);
  function deform(k,b){
    let r=null;
    for(let i=0,j=0;j<field.length;j+=7,i++){
      const index=field[j],s=field[j+1],h=field[j+2],z=field[j+3];
      const radius=field[j+4],n1=field[j+5],n2=field[j+6];
      if(!r||s!==r.s)r=station(s,k,b);
      const banked=index===0||index===1||index===4;
      const y0=banked?5*r.u-z*r.v+(h-5):h,z0=banked?z*r.u+5*r.v:z;
      const ny=index===4?0:n1,tan=index===4?n1:0,nz=n2;
      pp.setXYZ(i,r.x-r.t*(z0+radius*nz)+r.c*tan*radius,y0+radius*ny,r.z+r.c*(z0+radius*nz)+r.t*tan*radius);
      nn.setXYZ(i,-r.t*nz+r.c*tan,ny,r.c*nz+r.t*tan);
    }
    pp.needsUpdate=nn.needsUpdate=true;g.computeBoundingSphere();
  }
  const brass=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,metalness:.12});
  let lastBank=NaN,lastK=NaN;
  const mastModels=[1,-1].map(adjustableMast);
  const poles=mastModels.map((o,j)=>instances(root,'片持架線柱 '+(j+1),o.g,brass,11,false,true));
  function update(k,b){
    deform(k,b);
    for(const [j,o] of poles.entries()){
      if(b!==lastBank)mastModels[j].set(b);
      if(k!==lastK){
        let n=0;
        for(let i=-10+j;i<=10;i+=2)o.setMatrixAt(n++,tangent(station(i*SPAN,k)));
        o.count=n;finalInstances(o);
      }else o.computeBoundingSphere();
    }
    lastBank=b;lastK=k;
  }
  return {update,poles,w};
}
function looseStone(){
  const b=new Batch(),r=rng(9213);
  // irregular angular crowns over a continuous normal-mapped bed; between sleepers
  for(let i=0;i<145;i++){
    const z=r()*3.11-1.555;
    const x=.165+.304*r();
    const y=-.247+Math.abs(z)*.013-r()*.012;
    const w=.014+r()*.024,a=.014+r()*.012;
    const pale=.056+.162*r();
    const col=new T.Color().setRGB(pale,pale*.933,pale*.881);
    const points=[V(x-w,y,z-r()*.011),V(x+w*r(),y,z+a),V(x+w,y,z+a*r()),V(x-w*r(),y,z-a)];
    const top=V(x+(r()-.5)*w,y+.006+r()*.028,z+(r()-.5)*a);
    for(let j=0;j<4;j++)b.face(points[j],points[(j+1)%4],top,null,col);
  }
  return b.build();
}

export function railway(root,tex,lights){
  const random=rng(4316);
  const ribbons=[];
  function mat(kind,options){return trackLight(new T.MeshStandardMaterial(options),lights,kind,tex);}
  const metal=mat('web',{color:0x735a4c,roughness:.68,metalness:.37});
  const head=mat('head',{color:0xcac7c0,roughness:.253,metalness:.74});
  function railPaths(subset){return [-HALF,HALF].map(z=>subset.map(([h,d])=>[h,d+z]));}
  ribbons.push(sweep(root,'走行面',railPaths(profile.slice(0,4)),head));
  ribbons.push(sweep(root,'60kgレール・腹部と底部',railPaths(profile.slice(3)),metal));
  const stone=mat('ballast',{map:tex.ballast,normalMap:tex['ballast-n'],
    normalScale:new T.Vector2(1.13,1.13),roughness:.97,color:0xffffff,vertexColors:true,metalness:.02});
  const profileB=[[-.774,-2.47,0],[-.314,-1.72,.8],[-.226,-1.58],[-.231,-1.0],[-.242,-.4],
    [-.247,0],[-.242,.4],[-.231,1.0],[-.226,1.58],[-.314,1.72,.8],[-.774,2.47,0]];
  ribbons.push(sweep(root,'道床・砕石',[profileB],stone,2.08,sections,(s,j)=>{
    const shade=1.427+.083*Math.sin(s*2.35+j*1.6)+.12*Math.sin(s*.291)+.071*Math.sin(s*.657+j*.4);
    return [shade,.97*shade,.92*shade];
  }));
  const tiesMat=mat('pc',{vertexColors:true,roughness:.84,metalness:.04});
  const tie=instances(root,'PCまくらぎ・軌道パッド',ties(true),tiesMat,221,false,true);
  const away=instances(root,'PCまくらぎ・遠景',ties(false),tiesMat,TIES,false,true);
  const tones=Array.from({length:TIES},()=>new T.Color().setScalar(.74+.36*random()));
  const clips=instances(root,'板ばね・座金・ボルト',clipKit(),mat('clip',{vertexColors:true,roughness:.655,metalness:.36}),165,false,true);
  const chips=instances(root,'道床・砕石（近景）',looseStone(),mat('chips',{vertexColors:true,roughness:.927,metalness:.021}),34,false,true);
  const wire=lineNetwork(root),matrix=new T.Matrix4();
  let last='',oldCenter=Infinity,oldQuality='';
  function update(state,camera){
    const k=state.motion?.k||0,b=state.motion?.bank||0;
    const now=k+'|'+b,dirty=last!==now;
    if(dirty){
      ribbons.forEach(r=>r.deform(k,b));wire.update(k,b);
      last=now;
    }
    const z=camera.position.z,x=camera.position.x;
    const centre=Math.round((k?Math.atan2(x*k,1.-k*z)/k:x)/2.5)*2.5;
    const near=!state.inside&&camera.position.y<22;
    const close=near&&camera.position.y<5.8&&Math.abs(2*z-k*(x*x+z*z))<18;
    const qualityKey=[state.quality,near,close].join('|');
    if(dirty||oldCenter!==centre||oldQuality!==qualityKey){
      oldQuality=qualityKey;oldCenter=centre;
      const half=near?({ultra:80,high:52,standard:34,low:17}[state.quality]||34):0;
      const range=half?half+19:0;
      const micro=close?({ultra:16,high:9}[state.quality]||0):0;
      let n=0,far=0,clip=0,chip=0;
      for(let i=0;i<TIES;i++){
        const s=-M+i*PITCH;
        tangent(station(s,k,b),matrix);
        const off=Math.abs(s-centre)/PITCH;
        if(range&&off<=range){
          tie.setMatrixAt(n,matrix);tie.setColorAt(n++,tones[i]);
          if(off<=half)clips.setMatrixAt(clip++,matrix);
          if(off<=micro&&micro&&s<M)chips.setMatrixAt(chip++,matrix);
        }else{
          away.setMatrixAt(far,matrix);away.setColorAt(far++,tones[i]);
        }
      }
      tie.count=n;clips.count=clip;chips.count=chip;away.count=far;
      for(const t of [tie,away,clips,chips]){
        t.visible=t.count>0;
        if(t.visible)finalInstances(t);
      }
      for(const p of wire.poles)p.castShadow=state.quality==='ultra'||state.quality==='high';
    }
  }
  return {update,tie,away,clips,chips,ribbons,wire};
}
