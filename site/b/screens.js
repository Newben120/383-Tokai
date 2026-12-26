/** Stamped guards / woven screens, generated original pattern. All guards of a
 * motor car use a single indexed mesh & shared filtered physical-pitch texture.
 * Centres and shapes observed from the A4 +Z panorama; individual wire diameter
 * and depth too small to resolve there. Holes are represented optically. */
import * as T from 'three';
import {pm} from './shop.js';
let mat;
function material(){
  if(mat)return mat;
  const n=512,tile=n/2,data=new Uint8Array(4*n*n),normal=new Uint8Array(4*n*n);
  // Four original full-face atlas cells (not a photograph). Margins permit
  // filtering at all LODs. The dark copper visible behind A4's two broad
  // square guards is separate from the desaturated grey steel weave in front.
  const smooth=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
  function sample(style,u,v,col){
    u=Math.max(0,Math.min(1,u));v=Math.max(0,Math.min(1,v));
    const scale=style===0?[21,25]:style===1?[21,9]:style===2?[10,13]:[31,10];
    const X=u*scale[0],Y=v*scale[1],dx=X-Math.round(X),dy=Y-Math.round(Y);
    let h,base,r,g,b;
    if(style===0||style===3){
      // Horizontal slats, dark gaps and a red-brown core showing between them (A5 2026: 17 slats in .44 m).
      const n=style===0?17:6,p=v*n-Math.floor(v*n);h=smooth(.30,.42,p)*(1-smooth(.90,.99,p));
      const core=.30+.55*(.5+.5*Math.cos(2*Math.PI*(u*3.1+.3)))**1.4,shade=.72+.28*smooth(.42,.88,p);
      r=36+24*core;g=31+15*core;b=28+12*core;
      // Dusty dark slats: a third of the brightness of the painted lids beside them, same hue (cars 2, 4 and 6 of A5).
      r+=(108*shade-r)*h;g+=(99*shade-g)*h;b+=(90*shade-b)*h;
      if(style===3&&Math.abs(u-.5)<.035){r=118;g=108;b=96;h=1;}
    }else if(style===1){
      // Punched ventilation sheet: alternating stagger and a shallow rolled
      // lip, backing louvers remain legible in oblique views.
      const u0=X+.5*(Math.floor(Y)%2),px=u0-Math.floor(u0)-.5,py=Y-Math.floor(Y)-.5;
      const radial=Math.sqrt((px/.442)**2+(py/.422)**2),hole=1-smooth(.74,1.16,radial);
      h=1-hole;const band=.5+.5*Math.sin(2*Math.PI*(v*3.1+.08));
      base=(38+16*band)*(1-h)+(84+8*band)*h;
      r=base*1.05;g=base*.98;b=base*.91;
    }else{
      // Tall intake: thin wires close together, seen as a dark even field with fine cross lines (A5 2026).
      const q=v*30-Math.floor(v*30);h=smooth(.22,.40,q)*(1-smooth(.62,.80,q));
      base=52+30*h;r=base*1.06;g=base*.97;b=base*.90;
    }
    if(col){col[0]=r;col[1]=g;col[2]=b;}return h;
  }
  const col=[0,0,0],step=1/(tile-10);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const style=(i>=tile?1:0)+(j>=tile?2:0),u=(i%tile-5)*step,v=(j%tile-5)*step,J=4*(j*n+i);
    sample(style,u,v,col);data[J]=col[0];data[J+1]=col[1];data[J+2]=col[2];data[J+3]=255;
    const sx=(sample(style,u-step,v)-sample(style,u+step,v))*1.23,sy=(sample(style,u,v-step)-sample(style,u,v+step))*1.23;
    const len=Math.hypot(sx,sy,1);normal[J]=(sx/len*.5+.5)*255;normal[J+1]=(sy/len*.5+.5)*255;normal[J+2]=(.5/len+.5)*255;normal[J+3]=255;
  }
  const texture=(buf,name,srgb=false)=>{
    const t=new T.DataTexture(buf,n,n,T.RGBAFormat);t.name=name;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
    t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
    t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;
  };
  mat=new T.MeshStandardMaterial({name:'B/pressed-screen-original',map:texture(data,'B/woven-guard-albedo',true),
    normalMap:texture(normal,'B/woven-guard-normal'),normalScale:new T.Vector2(.63,.63),color:0xf0ede2,metalness:.06,roughness:.82});
  return mat;
}
/** All dimensions local metres. share this layout for supporting case and optics. */
export function screenLayout(type,x,w){
  if(type==='cooler'){
    return [
      ...pm.map(s=>({x:x+s*.502,y:.520,w:.41,h:.44,z:1.090,style:0})),
      {x:x-.005,y:.378,w:.375,h:.155,z:1.090,style:3}
    ];
  }
  return [
    {x:x-.35,y:.480,w:.185,h:.135,z:1.075,style:1},
    {x:x,y:.525,w:.225,h:.375,z:.992,style:2,head:.030}
  ];
}
export function addScreens(body,name,inventory){
  const xs=[],uv=[],idx=[],nor=[];
  for(const [k,x,w] of inventory)if(k==='cooler'||k==='fans'){
    for(const a of screenLayout(k,x,w)){
      const j=xs.length/3;
      for(const [dx,dy] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
        xs.push(a.x+dx*a.w,a.y+dy*a.h,a.z);nor.push(0,0,1);
        uv.push(((a.style%2)+(5.5+(dx+.5)*245)/256)*.5,((a.style>>1)+(5.5+(dy+.5)*245)/256)*.5);
      }
      idx.push(j,j+1,j+2,j,j+2,j+3);
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xs,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeBoundingSphere();const m=new T.Mesh(geo,material());m.name=name;
  m.receiveShadow=true;m.castShadow=false;body.add(m);return m;
}
export function drawScreenRim(g,a){
  // At least 2mm separation; actual grille sits behind an overlapping folded flange.
  const {x,y,w,h,z,head=0}=a,ew=.030,eh=.030;
  g.box('vent',x,y,z-.013,w+.018,h+.018,.02,.003);
  for(const s of pm){
    g.box('boxPale',x+s*(w/2+ew/2),y,z+.002,ew,h+2*eh,.034,.005);
    g.box('boxPale',x,y+s*(h/2+eh/2),z+.003,w,eh,.032,.003);
    if(head&&s>0){g.box('boxPale',x,y+h/2+eh+head/2,z+.001,w+2*ew,head,.030,.003);g.box('box',x,y+h/2+eh+head+.010,z-.008,w+2*ew,.020,.046,.002);}
    if(g.near)for(const d of pm)g.pin('pin',1,x+s*(w/2+ew*.47),y+d*h*.394,z+.019,.0045,.003,6);
  }
}
