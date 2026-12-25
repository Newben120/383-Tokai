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
      const warp=1-smooth(.050,.127,Math.abs(dx)),weft=1-smooth(.060,.142,Math.abs(dy-.038*Math.sin(Math.PI*X)));
      h=Math.max(warp*(.82+.14*Math.cos(Math.PI*Y)),weft*(.83-.14*Math.cos(Math.PI*X)));
      const core=.27+.65*(.5+.5*Math.cos(2*Math.PI*(u*4.3+v*.11)))**.6;
      const odd=.87+.13*Math.cos(2*Math.PI*(u*43+v*.12));
      r=28+66*core*odd;g=26+25*core*odd;b=27+15*core*odd;
      // A subdued dark rib behind the woven cover. No actual core composition claimed.
      const cross=(Math.abs(((v*6+.23)%1)-.5)<.095)?.72:1;r*=cross;g*=cross;b*=cross;
      const top=118+10*Math.cos(.84*X+1.12*Y);
      r+=(top-r)*h;g+=(top*.99-g)*h;b+=(top*.915-b)*h;
    }else if(style===1){
      // Punched ventilation sheet: alternating stagger and a shallow rolled
      // lip, backing louvers remain legible in oblique views.
      const u0=X+.5*(Math.floor(Y)%2),px=u0-Math.floor(u0)-.5,py=Y-Math.floor(Y)-.5;
      const radial=Math.sqrt((px/.442)**2+(py/.422)**2),hole=1-smooth(.74,1.16,radial);
      h=1-hole;const band=.5+.5*Math.sin(2*Math.PI*(v*3.1+.08));
      base=(54+40*band)*(1-h)+(98+12*band+4*Math.sin(X*.4))*h;
      r=base*1.035;g=base*.99;b=base*.925;
    }else{
      // Narrow intake on the asymmetric dark cabinet; about a dozen slats.
      h=1-smooth(.08,.33,Math.abs(dy+.066));
      base=43+53*h+15*Math.max(0,Math.cos(2*Math.PI*Y))*Math.max(0,Math.cos(2*Math.PI*X))**8;
      r=base*1.037;g=base;b=base*.935;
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
    normalMap:texture(normal,'B/woven-guard-normal'),normalScale:new T.Vector2(.63,.63),color:0xf0ede2,metalness:.29,roughness:.69});
  return mat;
}
/** All dimensions local metres. share this layout for supporting case and optics. */
export function screenLayout(type,x,w){
  if(type==='L'){
    return [-1,0,1].map(i=>({x:x+i*w*.341,y:.475,w:w*.221,h:.215,z:1.109,style:1}));
  }
  if(type==='H2'){
    return [
      ...pm.map(s=>({x:x+s*w*.313,y:.568,w:w*.252,h:.517,z:1.102,style:0})),
      {x:x,y:.382,w:w*.264,h:.188,z:1.111,style:3}
    ];
  }
  return [
    {x:x-w*.280,y:.526,w:w*.250,h:.244,z:1.037,style:1},
    {x:x-w*.006,y:.608,w:w*.173,h:.481,z:1.071,style:2}
  ];
}
export function addScreens(body,name,inventory){
  const xs=[],uv=[],idx=[],nor=[];
  for(const [k,x,w] of inventory)if(['L','F','H2'].includes(k)){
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
  const {x,y,w,h,z}=a,ew=.014,eh=.015;
  g.box('vent',x,y,z-.013,w+.018,h+.018,.02,.003);
  for(const s of pm){
    g.box('alum',x+s*(w/2+ew/2),y,z+.002,ew,h+2*eh,.034,.005);
    g.box('edge',x,y+s*(h/2+eh/2),z+.003,w,eh,.032,.003);
    if(g.near)for(const d of pm)g.pin('pin',1,x+s*(w/2+ew*.47),y+d*h*.394,z+.019,.0045,.003,6);
  }
}
