from exterior import *
import sys
with A(sys.argv[1] if len(sys.argv)>1 else 'solid-ids',800,590) as b:
 data=b.page.evaluate("""async()=>{
 const a=unit,T=await import('three'),R=a.renderer,c=a.cars[5],rig=a.ui.rig;
 Object.assign(a.state,{time:'day',reverse:true,solo:true,forceDetail:true});rig.switchTo('front',6);
 rig.eye.fromArray([-20.95,1.79,0]);rig.center.fromArray([-9.92,1.82,0]);
 rig.dir.subVectors(rig.center,rig.eye);rig.radius=rig.dir.length();rig.yaw=Math.atan2(rig.dir.z,rig.dir.x);rig.pitch=Math.atan2(rig.dir.y,Math.hypot(rig.dir.x,rig.dir.z));rig.isPreset=false;rig.angle(22);for(let k=0;k<18;k++)a.update(1/30);a.update(0);
 const old=[],targets=[],black=new T.MeshBasicMaterial({color:0,side:T.DoubleSide});let ix=1;
 a.scene.traverse(o=>{
  if(!o.isMesh)return;const om=o.material,og=o.geometry;old.push([o,om,og]);
  if(!['A/shell_D/iron','C.shell.base'].includes(o.name)||!c.root.getObjectById(o.id)){o.material=black;if(om.transparent)o.visible=false;return;}
  const g=og.index?og.toNonIndexed():og.clone(),p=g.attributes.position,colors=new Float32Array(p.count*3),base=ix;
  for(let hi=0;hi<p.count;hi+=3,ix++)for(let k=0;k<3;k++)colors.set([(ix&255)/255,((ix>>8)&255)/255,((ix>>16)&255)/255],(hi+k)*3);
  g.setAttribute('color',new T.BufferAttribute(colors,3));const m=new T.MeshBasicMaterial({vertexColors:true,side:om.side});m.toneMapped=false;m.fog=false;o.material=m;o.geometry=g;targets.push({o,g,base,end:ix});
 });
 const rt=new T.WebGLRenderTarget(800,590,{samples:0});R.setRenderTarget(rt);R.render(a.scene,a.camera);
 const pixels=new Uint8Array(800*590*4);R.readRenderTargetPixels(rt,0,0,800,590,pixels);
 const samples={};
 for(const [x,y] of [[568,345],[246,376],[248,374],[247,373],[568,342],[570,344],[552,379],[554,379],[231,345]]){
  const i=(589-y)*3200+x*4,v=pixels[i]+(pixels[i+1]<<8)+(pixels[i+2]<<16);const o=targets.find(p=>v>=p.base&&v<p.end);
  if(o){const ii=3*(v-o.base),pts=[0,1,2].map(k=>c.body.worldToLocal(o.o.localToWorld(new T.Vector3().fromBufferAttribute(o.g.attributes.position,ii+k))).toArray().map(x=>+x.toFixed(4)));
  samples[x+','+y]={name:o.o.name,face:v-o.base,pts};}
 }return samples;
 }""")
 dump(b.out/'triangles.json',data)
