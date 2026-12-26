const drawMaterial=m=>!!m?.visible&&(!m.transparent||m.opacity>.001);
/** F | independent small CPU triangle rasterizer, not WebGL emulation.
 * Reuses actual Three r183 geometry, instances, animations, camera, UVs and
 * procedural prints. Lambert light / glass tint are approximations without HDR.
 * No source models, reference photos or browser plugins are fetched.
 */
import {Matrix4,Vector3,Frustum,Sphere,Color,BackSide,DoubleSide,RepeatWrapping,MirroredRepeatWrapping} from 'three';
const CM=new Matrix4(),PV=new Matrix4(),M=new Matrix4(),W=new Matrix4(),I=new Matrix4(),UV=new Matrix4(),fr=new Frustum(),sp=new Sphere();
const sun=new Vector3(),v=new Vector3(),hvec=new Vector3(),white=new Color(1,1,1),bw=new Color();
const MAX=(x,a,b)=>Math.max(a,Math.min(b,x));
const srgb=x=>Math.min(255,Math.max(0,x<=.0031308?3294.6*x:269.03*Math.pow(Math.max(0,x),.4166667)-14.03));
const tbl=new Float32Array(4097);for(let i=0;i<tbl.length;i++)tbl[i]=srgb(i/4096);
const cv=x=>tbl[Math.min(4096,Math.max(0,x*4096|0))];
const RGB={day:[.68,.58,1.03,1.00,.97],morning:[.59,.67,1.09,1.00,.88],evening:[.39,.72,1.13,.87,.70],night:[.22,.16,.63,.74,.99],overcast:[.83,.23,.91,.98,1.06]};
/** Without a tone curve a strong deep-coloured lamp clips channel by channel and red turns
 * yellow: hold saturated emitters at full level of their strongest channel instead. */
function glow(m){const e=m.emissive,v=m.emissiveIntensity??1;if(!e)return v;const hi=Math.max(e.r,e.g,e.b),lo=Math.min(e.r,e.g,e.b),peak=hi*v;return peak<=1||lo>hi*.12?v:v/peak;}
const TX=new WeakMap(), empty={};const DATA=new WeakMap();
const SF=10; // clipX clipY clipZ clipW / screenX screenY / ndcZ,1/W / U/W,V/W
function winding(u,mode){return mode===RepeatWrapping?u-Math.floor(u):mode===MirroredRepeatWrapping?1-Math.abs(((u%2)+2)%2-1):MAX(u,0,.999999)}
function pixels(t){
 const im=t?.image;if(!im)return null;const cached=TX.get(t);
 if(cached?.image===im&&cached.version===t.version)return cached;
 let w=im.width||im.naturalWidth,h=im.height||im.naturalHeight,b;
 if(!(w&&h))return null;
 try{
  if(im.data instanceof Uint8Array||im.data instanceof Uint8ClampedArray){if(im.data.length!==w*h*4)return null;b=im.data}
  else{const c=document.createElement('canvas'),frac=Math.min(1,2048/Math.max(w,h));c.width=w=Math.max(1,Math.round(w*frac));c.height=h=Math.max(1,Math.round(h*frac));
   const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);b=g.getImageData(0,0,w,h).data;}
 }catch{return null}
 const q={image:im,version:t.version,w,h,b,levels:[{w,h,b}]};
 // Mips are calculated from the original procedural train artwork. They prevent
 // minified moquette, stainless joints and printed glyphs shimmering in a pan.
 let cw=w,ch=h,prev=b;
 while(cw>2||ch>2){
  const nw=Math.max(1,cw>>1),nh=Math.max(1,ch>>1),pix=new Uint8ClampedArray(nw*nh*4);
  for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){
   const a=(Math.min(ch-1,y*2)*cw+Math.min(cw-1,x*2))*4,c=(Math.min(ch-1,y*2+1)*cw+Math.min(cw-1,x*2))*4,k=(y*nw+x)*4;
   const b=a+(cw>1?4:0),d=c+(cw>1?4:0);
   for(let z=0;z<4;z++)pix[k+z]=(prev[a+z]+prev[b+z]+prev[c+z]+prev[d+z]+2)>>2;
  }
  q.levels.push({w:nw,h:nh,b:pix});prev=pix;cw=nw;ch=nh;
 }
 TX.set(t,q);return q;
}
function info(geo){
 const a=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv,c=geo.attributes.color;
 if(!a||a.itemSize!==3)return null;
 const cache=DATA.get(geo);if(cache&&cache.a===a&&cache.n===n&&cache.c===c&&cache.uv===uv)return cache;
 const item={a,n,uv,c,index:geo.index?.array,pa:a.array,na:n?.array,ua:uv?.array,ca:c?.array,count:a.count,groups:geo.groups};
 if(a.isInterleavedBufferAttribute)return null;
 DATA.set(geo,item);return item;
}
const subA=new Float64Array(6*SF),subB=new Float64Array(6*SF),instC=new Color();
export class SoftwareRenderer{
 constructor({canvas,state}){
  this.isSoftwareRenderer=true;this.domElement=canvas;this.gl2d=canvas.getContext('2d',{alpha:false,willReadFrequently:false});
  if(!this.gl2d)throw new Error('canvas2d');this.occlusion=true;this.earlyFace=true;this.state=state;this.glassRGBA=new Float32Array(4);this.info={render:{calls:0,triangles:0},memory:{textures:0,geometries:0},programs:[]};
  this.shadowMap={enabled:false,needsUpdate:false};this.TEXT=new Set();this.GEOS=new Set();this.available={};
 }
 setIdleDetail(enabled){this.idleDetail=!!enabled}
 setDrawingBufferSize(w,h,ratio){const cap=this.idleDetail?(this.state?.quality==='ultra'?1850000:this.state?.quality==='high'?1350000:this.state?.quality==='low'?640000:960000):this.state?.quality==='ultra'?490000:this.state?.quality==='high'?390000:this.state?.quality==='low'?126000:246000;
  const f=Math.min(ratio,Math.sqrt(cap/Math.max(1,w*h))),x=Math.max(1,Math.floor(w*f)),y=Math.max(1,Math.floor(h*f));
  if(x===this.w&&y===this.h)return;this.domElement.width=this.w=x;this.domElement.height=this.h=y;this.image=this.gl2d.createImageData(x,y);this.out=this.image.data;this.depth=new Float32Array(x*y);this.tw=(x+7)>>3;this.th=(y+7)>>3;this.tiles=new Float32Array(this.tw*this.th);
 }
 getContext(){return this.gl2d}
 dispose(){this.GEOS.clear();this.TEXT.clear();this.image=this.out=this.depth=null}
 clear(bg){
  this.depth.fill(2);this.tiles.fill(2);const {out,w,h,g}=this;
  const c=bg?.isColor?bg:bw.setHex(0x90aec6),rr=cv(c.r),gg=cv(c.g),bb=cv(c.b);let k=0;
  for(let y=0;y<h;y++){const t=y/h,f=.82+.18*Math.min(1,t*2.2),d=t<.5?Math.max(0,t*2)*11:11;
   const r=Math.min(255,rr*f+d)|0,g=Math.min(255,gg*f+d*.77)|0,b=Math.min(255,bb*f+d*.45)|0;
   for(let x=0;x<w;x++){out[k++]=r;out[k++]=g;out[k++]=b;out[k++]=255}}
 }
 render(scene,camera){
  const st=this.state||{};this.light=RGB[st.time]||RGB.day;
  if(st.inside){const power=st.motion?.cabin??Number(st.cabin!==false);this.light=[(st.time==='night'?.18:.48)+power*.37,.24,1.02,.99,.96]}
  this.clear(scene.background);const inf=this.info.render;inf.calls=0;inf.triangles=0;this.scanned=0;this.omitted=0;
  scene.updateMatrixWorld();camera.updateMatrixWorld();PV.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fr.setFromProjectionMatrix(PV);
  const cam=camera.position,sky=st.time;
  sun.set(sky==='evening'?-.70:.51,sky==='evening'?.27:.76,sky==='morning'?-.55:.36).normalize();
  const opaque=[],glass=[];
  scene.traverseVisible(o=>{
   if(!o.isMesh||!o.visible||!o.geometry?.attributes.position||o.userData?.skipSoftware)return;
   const geo=o.geometry;if(!geo.boundingSphere)geo.computeBoundingSphere();if(!geo.boundingSphere||geo.boundingSphere.radius<.0005)return;
   const add=(matrix,color)=>{
    sp.copy(geo.boundingSphere).applyMatrix4(matrix);if(!fr.intersectsSphere(sp))return;
    const dist=sp.center.distanceTo(cam),radiusPx=sp.radius*this.h/(camera.isOrthographicCamera?Math.max(1.1,2/Math.abs(camera.projectionMatrix.elements[5])):Math.max(.2,dist)*2*Math.tan(camera.fov*Math.PI/360));
    if(radiusPx<.45)return;
    const entry={o,geo,matrix:o.isInstancedMesh?matrix.clone():matrix,color:color?.clone?.(),dist,pass:0};
    // Conservative screen-space bound. If a sphere crosses the eye/near
    // plane it stays visible; this is never a substitute for clipping.
    if(this.occlusion&&!camera.isOrthographicCamera){
     v.copy(sp.center).applyMatrix4(camera.matrixWorldInverse);const range=sp.radius,z=-v.z,z0=z-range,z1=z+range;
     if(z0>camera.near){const p=camera.projectionMatrix.elements;
      const xa=v.x-range,xb=v.x+range,ya=v.y-range,yb=v.y+range;
      const sx0=((xa/(xa<0?z0:z1)*p[0]-p[8])*.5+.5)*this.w-1,sx1=((xb/(xb>0?z0:z1)*p[0]-p[8])*.5+.5)*this.w+1;
      const sy0=(.5-(yb/(yb>0?z0:z1)*p[5]-p[9])*.5)*this.h-1,sy1=(.5-(ya/(ya<0?z0:z1)*p[5]-p[9])*.5)*this.h+1;
      if(sx1>=0&&sx0<this.w&&sy1>=0&&sy0<this.h){entry.x0=Math.max(0,sx0>>3);entry.x1=Math.min(this.tw-1,sx1>>3);entry.y0=Math.max(0,sy0>>3);entry.y1=Math.min(this.th-1,sy1>>3);entry.minNDC=-p[10]+p[14]/z0-3e-5}
     }
    }
    const mats=[o.material].flat();
    if(mats.some(m=>drawMaterial(m)&&!m.transparent&&!(m.transmission>.1)))opaque.push(entry);
    if(mats.some(m=>drawMaterial(m)&&(m.transparent||m.transmission>.1)))glass.push(entry);
   };
   if(o.isInstancedMesh){const gbound=o.boundingSphere;if(gbound&&!fr.intersectsSphere(sp.copy(gbound).applyMatrix4(o.matrixWorld)))return;
    for(let j=0;j<o.count;j++){o.getMatrixAt(j,I);W.multiplyMatrices(o.matrixWorld,I);if(o.instanceColor)o.getColorAt(j,instC);add(W,o.instanceColor?instC:null)}
   }else add(o.matrixWorld,null);
  });
  opaque.sort((a,b)=>a.dist-b.dist);glass.sort((a,b)=>b.dist-a.dist);
  let i=0,n=opaque.length,refresh=this.occlusion?Math.floor(n*.14):n+1;this.culled=0;
  const cover=q=>{if(q.minNDC===undefined||i<=1)return false;
   const {x0,x1,y0,y1,minNDC}=q;
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(this.tiles[y*this.tw+x]>=minNDC)return false;
   return true;};
  for(const q of opaque){if(i===refresh){this.computeTiles();refresh=i===Math.floor(n*.14)?Math.floor(n*.42):i===Math.floor(n*.42)?Math.floor(n*.75):n+1}
   if(this.occlusion&&cover(q))this.culled++;else this.draw(q,camera,false);i++}
  if(this.occlusion&&glass.length)this.computeTiles();
  for(const q of glass)if(this.occlusion&&cover(q))this.culled++;else this.draw(q,camera,true);
  this.info.memory.geometries=this.GEOS.size;this.info.memory.textures=this.TEXT.size;this.gl2d.putImageData(this.image,0,0);
 }
 computeTiles(){
  // Farthest committed depth in every 8×8 tile. Empty/incompletely covered
  // tiles retain 2, so a conservative sphere can NEVER vanish behind a hole.
  const {w,h,depth,tiles,tw,th}=this;
  for(let ty=0,cell=0;ty<th;ty++)for(let tx=0;tx<tw;tx++,cell++){
   const mx=Math.min(w,tx*8+8),my=Math.min(h,ty*8+8);let far=-2;
   for(let y=ty*8;y<my&&far<2;y++){let at=y*w+tx*8;for(let x=tx*8;x<mx;x++,at++){const z=depth[at];if(z>far){far=z;if(z>=2)break}}}
   tiles[cell]=far;
  }
 }
 draw(entry,camera,trans){
  const {o,geo,matrix,color}=entry,g=info(geo);if(!g)return;this.GEOS.add(geo.id);
  const mats=Array.isArray(o.material)?o.material:[o.material];const groups=Array.isArray(o.material)?geo.groups:[{start:0,count:g.index?.length??g.count,materialIndex:0}];
  if(!groups.some(group=>{const m=mats[group.materialIndex];return drawMaterial(m)&&(!!(m.transparent||m.transmission>.1))===trans}))return;
  if((this.pCap||0)<g.count){
   this.pCap=2**Math.ceil(Math.log2(Math.max(4,g.count)));
   this.projected=new Float64Array(this.pCap*SF);this.diffuse=new Float32Array(this.pCap);
  }
  this.info.render.calls++;this.info.render.triangles+=((g.index?.length??g.count)/3)|0;
  M.multiplyMatrices(PV,matrix);const m=M.elements,me=matrix.elements,{pa,na,ua,count}=g,A=this.projected,L=this.diffuse,ww=this.w*.5,hh=this.h*.5;
  const xx=1/(Math.hypot(me[0],me[1],me[2])||1),yy=1/(Math.hypot(me[4],me[5],me[6])||1),zz=1/(Math.hypot(me[8],me[9],me[10])||1);
  const sx=(sun.x*me[0]+sun.y*me[1]+sun.z*me[2])*xx, sy=(sun.x*me[4]+sun.y*me[5]+sun.z*me[6])*yy,sz=(sun.x*me[8]+sun.y*me[9]+sun.z*me[10])*zz;
  for(let i=0,j=0,k=0;i<count;i++,j+=3,k+=SF){
   const px=pa[j],py=pa[j+1],pz=pa[j+2];
   const a=m[0]*px+m[4]*py+m[8]*pz+m[12],b=m[1]*px+m[5]*py+m[9]*pz+m[13],c=m[2]*px+m[6]*py+m[10]*pz+m[14],d=m[3]*px+m[7]*py+m[11]*pz+m[15],iw=1/d;
   A[k]=a;A[k+1]=b;A[k+2]=c;A[k+3]=d;A[k+4]=(a*iw+1)*ww;A[k+5]=(1-b*iw)*hh;A[k+6]=c*iw;A[k+7]=iw;
   A[k+8]=ua?ua[i*2]*iw:0;A[k+9]=ua?ua[i*2+1]*iw:0;
   L[i]=na?Math.max(0,na[j]*sx+na[j+1]*sy+na[j+2]*sz):.68;
  }
  const base=geo.drawRange?.start||0,stop=base+(geo.drawRange?.count??Infinity);
  for(const gr of groups){const m=mats[gr.materialIndex||0];if(!drawMaterial(m)||!!(m.transparent||m.transmission>.1)!==trans)continue;
   const tx=m.map,img=tx?pixels(tx):null;if(img)this.TEXT.add(tx.id);if(img&&tx.matrixAutoUpdate)tx.updateMatrix();
   const cfg={m,img,tm:tx?.matrix?.elements,wu:tx?.wrapS,wv:tx?.wrapT,flipY:tx?.flipY,alpha:trans?MAX(m.opacity<.99?m.opacity:.40,0,1):1,alphaTest:m.alphaTest||0,side:m.side,transparent:trans,zwrite:m.depthWrite!==false&&!trans,
    factor:color||white,metal:m.userData?.cpuMetal??m.metalness??0,em:m.emissive||null,ev:glow(m),vert:!!(m.vertexColors&&g.ca),mcolor:m.color||white,basic:m.isMeshBasicMaterial,display:m.userData?.cpuDisplayMapped===true,poly:m.polygonOffset?m.polygonOffsetUnits*(1/1e6):0};
   const end=Math.min(gr.start+gr.count,stop,g.index?.length??g.count);
   for(let t=Math.max(base,gr.start);t+2<end;t+=3){
    const a=g.index?.[t]??t,b=g.index?.[t+1]??t+1,c=g.index?.[t+2]??t+2,ak=a*SF,bk=b*SF,ck=c*SF;
    if((A[ak+2]>A[ak+3]&&A[bk+2]>A[bk+3]&&A[ck+2]>A[ck+3])||(A[ak]<-A[ak+3]&&A[bk]<-A[bk+3]&&A[ck]<-A[ck+3])||(A[ak]>A[ak+3]&&A[bk]>A[bk+3]&&A[ck]>A[ck+3])||(A[ak+1]<-A[ak+3]&&A[bk+1]<-A[bk+3]&&A[ck+1]<-A[ck+3])||(A[ak+1]>A[ak+3]&&A[bk+1]>A[bk+3]&&A[ck+1]>A[ck+3]))continue;
    const d0=A[ak+2]+A[ak+3],d1=A[bk+2]+A[bk+3],d2=A[ck+2]+A[ck+3];if(d0<0&&d1<0&&d2<0)continue;
    if(this.earlyFace&&d0>=0&&d1>=0&&d2>=0){
     const area=(A[bk+4]-A[ak+4])*(A[ck+5]-A[ak+5])-(A[bk+5]-A[ak+5])*(A[ck+4]-A[ak+4]);
     if(!Number.isFinite(area)||Math.abs(area)<1e-7||(cfg.side!==DoubleSide&&((area<0)===(cfg.side===BackSide))))continue;
    }
    const R=this.light,shade=cfg.basic?1:R[0]+R[1]*(L[a]+L[b]+L[c])/3,vc=cfg.vert?g.ca:null;
    const f=cfg.factor,f0=cfg.mcolor,em=cfg.em,ev=cfg.ev,metal=cfg.metal;
    // Material colours are linear; image maps are already sRGB. A tiny metal
    // fill models reflected skylight; it is not a realtime reflection.
    const v0=vc?(vc[a*3]+vc[b*3]+vc[c*3])/3:1,v1=vc?(vc[a*3+1]+vc[b*3+1]+vc[c*3+1])/3:1,v2=vc?(vc[a*3+2]+vc[b*3+2]+vc[c*3+2])/3:1;
    cfg.r=cv(f0.r*f.r*shade*(cfg.display?1:R[2])*v0+((em?.r||0)*ev)+.028*metal);
    cfg.g=cv(f0.g*f.g*shade*(cfg.display?1:R[3])*v1+((em?.g||0)*ev)+.031*metal);
    cfg.b=cv(f0.b*f.b*shade*(cfg.display?1:R[4])*v2+((em?.b||0)*ev)+.035*metal);
    if(cfg.transparent&&m.userData?.cpuGlassSample){
     const ia=a*3,ib=b*3,ic=c*3,px=(pa[ia]+pa[ib]+pa[ic])/3,py=(pa[ia+1]+pa[ib+1]+pa[ic+1])/3,pz=(pa[ia+2]+pa[ib+2]+pa[ic+2])/3;
     let lx=na?(na[ia]+na[ib]+na[ic])/3:0,ly=na?(na[ia+1]+na[ib+1]+na[ic+1])/3:1,lz=na?(na[ia+2]+na[ib+2]+na[ic+2])/3:0;
     const nx=me[0]*lx*xx+me[4]*ly*yy+me[8]*lz*zz,ny=me[1]*lx*xx+me[5]*ly*yy+me[9]*lz*zz,nz=me[2]*lx*xx+me[6]*ly*yy+me[10]*lz*zz,nn=1/(Math.hypot(nx,ny,nz)||1);
     const vx=camera.position.x-(me[0]*px+me[4]*py+me[8]*pz+me[12]),vy=camera.position.y-(me[1]*px+me[5]*py+me[9]*pz+me[13]),vz=camera.position.z-(me[2]*px+me[6]*py+me[10]*pz+me[14]),vn=1/(Math.hypot(vx,vy,vz)||1),o=this.glassRGBA;
     m.userData.cpuGlassSample(nx*nn,ny*nn,nz*nn,vx*vn,vy*vn,vz*vn,this.state?.time||'day',o);cfg.r=o[0];cfg.g=o[1];cfg.b=o[2];cfg.alpha=o[3];
    }
    if(d0<0||d1<0||d2<0)this.clipTri(A,ak,bk,ck,cfg);else this.tri(A,ak,bk,ck,cfg);
   }
  }
 }
 clipTri(ar,a,b,c,mat){
  // The near plane may cut a cabin wall while walking. Interpolate homogeneous
  // coordinates and unprojected UV through the clipping point, not across infinity.
  const order=[a,b,c];let n=0,prev=c;
  for(const now of order){const dp=ar[prev+2]+ar[prev+3],dc=ar[now+2]+ar[now+3];if((dc>=0)!==(dp>=0)){
    const k=n++*SF,t=dp/(dp-dc);for(let j=0;j<4;j++)subA[k+j]=ar[prev+j]+(ar[now+j]-ar[prev+j])*t;
    const iw=1/subA[k+3];subA[k+4]=(subA[k]*iw+1)*this.w*.5;subA[k+5]=(1-subA[k+1]*iw)*this.h*.5;subA[k+6]=subA[k+2]*iw;subA[k+7]=iw;
    for(let j=8;j<=9;j++){const vp=ar[prev+j]*ar[prev+3],vn=ar[now+j]*ar[now+3];subA[k+j]=(vp+(vn-vp)*t)*iw}
   }
   if(dc>=0){const k=n++*SF;for(let j=0;j<SF;j++)subA[k+j]=ar[now+j]}
   prev=now;
  }
  for(let j=1;j<n-1;j++)this.tri(subA,0,j*SF,(j+1)*SF,mat);
 }
 tri(A,a,b,c,m){
  const ax=A[a+4],ay=A[a+5],bx=A[b+4],by=A[b+5],cx=A[c+4],cy=A[c+5],abx=bx-ax,aby=by-ay,acx=cx-ax,acy=cy-ay,area=abx*acy-aby*acx;
  if(!Number.isFinite(area)||Math.abs(area)<1e-7||(m.side!==DoubleSide&&((area<0)===(m.side===BackSide))))return;
  // Reject by pixel centres, never by area: a sliver of a finely divided skin can
  // still own a centre, and dropping it left dark pinholes in the white cab.
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.501)),x1=Math.min(this.w-1,Math.floor(Math.max(ax,bx,cx)-.499)),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.501)),y1=Math.min(this.h-1,Math.floor(Math.max(ay,by,cy)-.499));if(x0>x1||y0>y1)return;
  const xB=acy/area,xC=-aby/area,yB=-acx/area,yC=abx/area,zz=A[a+6]+m.poly,zb=A[b+6]-A[a+6],zc=A[c+6]-A[a+6],iw=A[a+7],ib=A[b+7]-iw,ic=A[c+7]-iw,
   uu=A[a+8],ub=A[b+8]-uu,uc=A[c+8]-uu,vv=A[a+9],vb=A[b+9]-vv,vc=A[c+9]-vv;
  const {out,depth,w}=this,tm=m.tm;let im=m.img;
  if(im){
   const u0=A[a+8]/A[a+7],u1=A[b+8]/A[b+7]-u0,u2=A[c+8]/A[c+7]-u0,v0=A[a+9]/A[a+7],v1=A[b+9]/A[b+7]-v0,v2=A[c+9]/A[c+7]-v0;
   const U1=tm[0]*u1+tm[3]*v1,U2=tm[0]*u2+tm[3]*v2,V1=tm[1]*u1+tm[4]*v1,V2=tm[1]*u2+tm[4]*v2;
   const rho=Math.max(Math.abs(U1*xB+U2*xC)*im.w,Math.abs(U1*yB+U2*yC)*im.w,Math.abs(V1*xB+V2*xC)*im.h,Math.abs(V1*yB+V2*yC)*im.h,.5);
   const level=Math.max(0,Math.min(im.levels.length-1,Math.floor(Math.log2(rho)-.25)));
   im=im.levels[level];
  }
  const tx=im?.b,tw=im?.w||1,th=im?.h||1;
  let rowB=(x0+.5-ax)*xB+(y0+.5-ay)*yB,rowC=(x0+.5-ax)*xC+(y0+.5-ay)*yC;this.scanned++;
  for(let y=y0;y<=y1;y++,rowB+=yB,rowC+=yC){
   let B=rowB,C=rowC,j=y*w+x0;
   for(let x=x0;x<=x1;x++,B+=xB,C+=xC,j++){
    if(B<-.00001||C<-.00001||B+C>1.00001)continue;
    const Z=zz+B*zb+C*zc;if(Z>depth[j]+1e-8)continue;
    let r=m.r,g=m.g,b=m.b,alpha=m.alpha;
    if(tx){const q=1/(iw+ib*B+ic*C),u=(uu+B*ub+C*uc)*q,vv0=(vv+B*vb+C*vc)*q;
     const U=winding(tm[0]*u+tm[3]*vv0+tm[6],m.wu),V=winding(tm[1]*u+tm[4]*vv0+tm[7],m.wv);
     const X=U*(tw-1),Y=(m.flipY?1-V:V)*(th-1),ix=X|0,iy=Y|0,p=(ix+iy*tw)*4;
     const p1=p+(ix<tw-1?4:0),p2=p+(iy<th-1?tw*4:0),p3=p2+(p1-p);
     const sx=X-ix,sy=Y-iy,f1=sx*(1-sy)/255,f2=(1-sx)*sy/255,f3=sx*sy/255,f0=(1-sx)*(1-sy)/255;
     alpha*=tx[p+3]*f0+tx[p1+3]*f1+tx[p2+3]*f2+tx[p3+3]*f3;if(alpha<m.alphaTest||alpha<.004)continue;
     r*=tx[p]*f0+tx[p1]*f1+tx[p2]*f2+tx[p3]*f3;g*=tx[p+1]*f0+tx[p1+1]*f1+tx[p2+1]*f2+tx[p3+1]*f3;b*=tx[p+2]*f0+tx[p1+2]*f1+tx[p2+2]*f2+tx[p3+2]*f3;
    }
    if(m.zwrite)depth[j]=Z;
    const k=j*4;
    if(alpha<.998){out[k]=r*alpha+out[k]*(1-alpha);out[k+1]=g*alpha+out[k+1]*(1-alpha);out[k+2]=b*alpha+out[k+2]*(1-alpha)}
    else{out[k]=r;out[k+1]=g;out[k+2]=b}
   }
  }
 }
}
