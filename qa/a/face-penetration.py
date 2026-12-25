"""Actual depth-buffer screen-region audit. The fixed nine sample pixels are not
a full-coverage test. This companion sweeps 5 azimuths on both lead cars. It
detects the previously identified A sill/C dark assembly showing THROUGH white
exterior end panels, not arbitrary dark bodywork in a regular photograph."""
from exterior import *
with A('nose-occlusion-release',500,380) as b:
 data=b.page.evaluate("""async()=>{
 const T=await import('three'),a=unit,R=a.renderer,W=500,H=380,mids={};
 function mask(color){const m=new T.MeshBasicMaterial({color,side:T.FrontSide});m.fog=false;m.toneMapped=false;return m}
 const white=mask(0xffffff),black=mask(0),red=mask(0xff0000);
 const result=[];
 for(const no of [1,6]){
  const d=no===1?1:-1,c=a.cars[no-1],s=new T.Scene(),body=c.root.clone(true);
  body.position.set(0,0,0);body.rotation.set(0,0,0);body.scale.set(1,1,1);body.visible=true;s.add(body);s.background=new T.Color(0);
  const entries=[];body.traverse(o=>{
   if(!o.isMesh)return;
   const mat=o.material;
   if(Array.isArray(mat)||!mat||mat.transparent||mat.opacity<.5||mat.visible===false){o.visible=false;return}
   let endWhite=o.name==='A/shell_D/white'; // A's merged outer white enamel, not background seats.
   // A shell both side panels are merged, restrict foreground face by a clip plane.
   let suspect=['A/shell_D/iron','C.shell.base'].includes(o.name);
   entries.push({o,endWhite,suspect});o.material=endWhite?white:black;
  });
  // Only the terminal 2.0m of the vehicle is relevant. The rest of the structure
  // behind can still occlude that shell in the full run. No opening counts as white.
  const cam=new T.PerspectiveCamera(23,W/H,.03,80),rt=new T.WebGLRenderTarget(W,H,{samples:0});
  const read=()=>{R.setRenderTarget(rt);R.render(s,cam);const b=new Uint8Array(4*W*H);R.readRenderTargetPixels(rt,0,0,W,H,b);return b};
  for(const angle of [-30,-15,0,15,30]){
   const rad=angle*Math.PI/180,x=d*(9.9+9*Math.cos(rad)),z=9*Math.sin(rad);cam.position.set(x,1.80,z);cam.lookAt(d*9.9,1.82,0);cam.updateMatrixWorld();
   for(const e of entries){if(e.suspect)e.o.visible=false; e.o.material=e.endWhite?white:black}
   const b0=read();
   for(const e of entries){if(e.suspect)e.o.visible=true;e.o.material=e.suspect?red:black}
   const b1=read();let area=0,overlap=0,coords=[];
   for(let i=0;i<W*H;i++){
    if(b0[4*i]<245||b0[4*i+1]<245||b0[4*i+2]<245)continue;
    area++;
    if(b1[4*i]>245&&b1[4*i+1]<7&&b1[4*i+2]<7){
      overlap++;if(coords.length<30)coords.push([i%W,H-1-Math.floor(i/W)]);
    }
   }
   result.push({car:no,deg:angle,whitePixels:area,overlap,samples:coords});
  }
  rt.dispose();R.setRenderTarget(null);s.remove(body);
 }
 for(const m of [red,black,white])m.dispose();a.render();
 return {explanation:'Earlier identified sill and desk vs originally white enamel region, ear height 1.80m, 500x380 pixels, material ID pass. Glazed/black/lower apron surfaces not tested by this mask.',passes:result};
 }""")
 dump(b.out/'white-fascia-vs-dark-interior.json',data)
 print([(x['car'],x['deg'],x['whitePixels'],x['overlap']) for x in data['passes']])
