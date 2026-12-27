/** Counts what belongs to the interior and can still be seen from outside. Every material of the body, the glass included, is drawn as a solid black
 * surface and every material of the interior (names "C.…") in red, so that a red pixel is a part that stands out of the skin.
 *   node qa/phase21/F/shoot.mjs --site site --js qa/phase3/F/outside.mjs --out DIR --size 1200x900   (exit 1 when anything shows) */
import {writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const dir=resolve(process.argv[process.argv.indexOf('--out')+1]);
const r=await page.evaluate(async()=>{
 const T=await import('three'),a=unit,s=a.state,R=a.renderer,black=new T.MeshBasicMaterial({color:0,side:T.DoubleSide,fog:false,toneMapped:false}),red=new T.MeshBasicMaterial({color:0xff0000,side:T.DoubleSide,fog:false,toneMapped:false}),none=new T.MeshBasicMaterial({visible:false});
 a.setQuality('standard');Object.assign(s,{solo:false,forceDetail:true,exportAll:true,direction:0,speed:0,saloon:true,wc:false,door:0});for(let i=0;i<30;i++)a.update(1/15);a.update(0);
 const W=1200,H=900,target=new T.WebGLRenderTarget(W,H),px=new Uint8Array(W*H*4),out=[];
 const old=new Map();a.scene.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite)return;old.set(o,o.material);const list=[o.material].flat(),pick=m=>/^C\./.test(m.name)?red:/ao|shadow|contact|sky|cloud|dust|rain/i.test(m.name)?none:black;let q=o,train=false;while(q){if(/^A4-|rail_A4/.test(q.name||'')||a.cars.some(c=>c.root===q))train=true;q=q.parent}
  o.material=!train||!o.isMesh?(Array.isArray(o.material)?list.map(()=>none):none):Array.isArray(o.material)?list.map(pick):pick(o.material);});
 const bg=a.scene.background,env=a.scene.environment;a.scene.background=new T.Color(0x000000);a.scene.environment=null;
 for(const car of a.cars){const no=car.car.no,m=car.body.matrixWorld,views=[];
  for(const d of [-1,1]){views.push(['side'+d,[0,2.2,d*16],[0,2.2,0],70]);views.push(['low'+d,[0,.5,d*9],[0,1.5,0],100]);views.push(['top'+d,[0,11,d*7],[0,2.6,0],95]);views.push(['panes'+d,[d*3.2,2.3,d*3.6],[d*3.0,2.2,0],75]);views.push(['panesB'+d,[-d*3.2,2.3,d*3.6],[-d*3.0,2.2,0],75]);}
  const e=no===1?1:no===6?-1:0;if(e)for(const [n,p,t,f] of [['nose',[21,2,0],[9,2,0],22],['noseR',[17,2.2,6],[9.2,2.2,0],26],['noseL',[17,2.2,-6],[9.2,2.2,0],26],['noseTop',[14,8.5,0],[8.6,2.6,0],34],['noseUp',[15,4.2,3.5],[9.2,3.0,0],24],['noseUpL',[15,4.2,-3.5],[9.2,3.0,0],24],['crewR',[8.8,2.6,5.5],[8.8,2.4,0],50],['crewL',[8.8,2.6,-5.5],[8.8,2.4,0],50]])views.push([n,[e*p[0],p[1],p[2]],[e*t[0],t[1],t[2]],f]);
  for(const [n,p,t,f] of views){const cam=new T.PerspectiveCamera(f,W/H,.1,200);cam.position.set(...p).applyMatrix4(m);cam.lookAt(new T.Vector3(...t).applyMatrix4(m));cam.updateMatrixWorld();cam.updateProjectionMatrix();
   R.setRenderTarget(target);R.clear();R.render(a.scene,cam);R.readRenderTargetPixels(target,0,0,W,H,px);let c=0,x0=W,x1=0,y0=H,y1=0;const hit=i=>px[i]>120&&px[i+1]<60;
   // Only solid spots count: hairlines one pixel wide are joints between panels, where the lining behind shines through the rounding of the depth buffer.
   for(let i=4*W+4;i<px.length-4*W-4;i+=4)if(hit(i)&&hit(i-4)&&hit(i+4)&&hit(i-4*W)&&hit(i+4*W)&&hit(i-4*W-4)&&hit(i-4*W+4)&&hit(i+4*W-4)&&hit(i+4*W+4)){c++;const x=i/4%W,y=H-1-Math.floor(i/4/W);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
   if(c){const k=document.createElement('canvas');k.width=W;k.height=H;const g=k.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);g.putImageData(im,0,0);out.push({no,view:n,pixels:c,box:[x0,y0,x1,y1],png:c>0?k.toDataURL().split(',')[1]:''});}
  }}
 R.setRenderTarget(null);for(const [o,m] of old)o.material=m;a.scene.background=bg;a.scene.environment=env;target.dispose();return out;
});
for(const q of r){writeFileSync(join(dir,`outside-${q.no}-${q.view}.png`),Buffer.from(q.png,'base64'));console.log('car',q.no,q.view,q.pixels,'px',q.box.join());}
// Allowed: a few points where joints meet, and on car 6 the tread plate under the passenger door, which is meant to be seen.
const bad=r.filter(q=>q.pixels>(q.no===6&&/^crew/.test(q.view)?360:12));
console.log(bad.length?`FAIL ${bad.length} views show parts of the interior outside the skin`:'OK nothing of the interior stands outside the skin');if(bad.length)process.exitCode=1;
