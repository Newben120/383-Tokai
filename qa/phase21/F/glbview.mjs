/** Loads finished GLB files in a plain three.js scene and photographs the driving end.
 *   GLB=a.glb,b.glb node qa/phase21/F/shoot.mjs --js qa/phase21/F/glbview.mjs --out DIR
 * One picture per file, plus the triangle count, size and any missing texture. */
import {readFileSync,writeFileSync} from 'node:fs';
import {basename,join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]),VIEWS={left:[[18.6,2.5,6.3],[8.7,1.75,.05],24],front:[[24,1.9,0],[9.5,1.72,0],15],side:[[8.4,1.9,16],[8.4,1.78,0],18.5]};
for(const file of process.env.GLB.split(','))for(const k of (process.env.VIEW||'left').split(',')){
 const sg=/kuro/.test(file)?1:-1,[e,t,f]=VIEWS[k];
 const r=await page.evaluate(async({b,e,t,f,sg})=>{
  const T=await import('three'),{GLTFLoader}=await import('/vendor/addons/loaders/GLTFLoader.js');
  const bin=Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer,g=await new GLTFLoader().parseAsync(bin,'');
  const cv=document.createElement('canvas'),R=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setSize(1200,800,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
  const s=new T.Scene();s.background=new T.Color(0x9fb0ba);
  // A sky-and-ground gradient, so that glass and steel have something to reflect.
  const sky=new T.Scene(),dome=new T.Mesh(new T.SphereGeometry(50,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(h>0.?mix(vec3(.95,.97,1.),vec3(.35,.52,.85),pow(h,.6)):vec3(.20,.19,.17),1.);}'}));sky.add(dome);
  s.environment=new T.PMREMGenerator(R).fromScene(sky,.02).texture;const sun=new T.DirectionalLight(0xfff2e0,2.6);sun.position.set(sg*8,10,7);s.add(sun,g.scene);
  let tri=0,meshes=0,blank=0;g.scene.traverse(o=>{if(!o.isMesh)return;meshes++;tri+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;for(const m of [o.material].flat())for(const q of ['map','normalMap','roughnessMap','emissiveMap'])if(m[q]&&!m[q].image?.width)blank++});
  const box=new T.Box3().setFromObject(g.scene,true),c=new T.PerspectiveCamera(f,1.5,.1,200);c.position.set(sg*e[0],e[1],sg*e[2]);c.lookAt(sg*t[0],t[1],sg*t[2]);R.render(s,c);
  const u=cv.toDataURL('image/png');R.dispose();return {u,info:{tri,meshes,blankTextures:blank,min:box.min.toArray().map(v=>+v.toFixed(3)),max:box.max.toArray().map(v=>+v.toFixed(3)),glError:R.getContext().getError()}};
 },{b:readFileSync(file).toString('base64'),e,t,f,sg});
 writeFileSync(join(out,basename(file,'.glb')+'_'+k+'.png'),Buffer.from(r.u.split(',')[1],'base64'));console.log(basename(file),k,JSON.stringify(r.info));
}
