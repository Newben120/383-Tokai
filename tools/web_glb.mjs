/** Web-sized GLB from a high-detail one: weld, gentle simplification of parts away from the
 * face, 16-bit quantisation (KHR_mesh_quantization, no decoder needed), 1K WebP textures.
 *   npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
 *   node tools/web_glb.mjs in.glb out.glb */
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
const req=createRequire(join(process.cwd(),'x.js')),load=n=>import(pathToFileURL(req.resolve(n)).href);
const {NodeIO}=await load('@gltf-transform/core'),{ALL_EXTENSIONS}=await load('@gltf-transform/extensions');
const {dedup,prune,weld,quantize,textureCompress,simplifyPrimitive,join:joinMeshes,flatten}=await load('@gltf-transform/functions');
const {MeshoptSimplifier}=await load('meshoptimizer');const sharp=(await load('sharp')).default;
await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),doc=await io.read(process.argv[2]),root=doc.getRoot();
const count=()=>{let n=0;for(const node of root.listNodes()){const m=node.getMesh();if(m)for(const p of m.listPrimitives())n+=(p.getIndices()?.getCount()??p.getAttribute('POSITION').getCount())/3}return Math.round(n)};
const before=count();await doc.transform(dedup(),weld());
// The shell, lamps and coupler keep their shape to 0.3 mm, the interior to 1.5 mm; bogies and underfloor to 3 mm.
for(const mesh of root.listMeshes()){const users=root.listNodes().filter(n=>n.getMesh()===mesh),name=users[0]?.getName()||'',face=/^A\/|coupler|P21/.test(name);
 for(const prim of mesh.listPrimitives()){const p=prim.getAttribute('POSITION'),lo=p.getMin([]),hi=p.getMax([]),size=Math.max(...hi.map((v,i)=>v-lo[i]))||1;
  simplifyPrimitive(prim,{simplifier:MeshoptSimplifier,ratio:face?.45:/^C\./.test(name)?.30:.15,error:(face?.0003:/^C\./.test(name)?.0015:.003)/size,lockBorder:false});}}
// Repeated parts (seats, louvres) stay shared; only single parts are merged by material.
const scene=root.listScenes()[0],car=scene.listChildren()[0],uses=new Map();
for(const n of root.listNodes()){const m=n.getMesh();if(m)uses.set(m,(uses.get(m)||0)+1)}
const shared=root.listNodes().filter(n=>n.getMesh()&&uses.get(n.getMesh())>1),keep=doc.createNode('repeated-parts');
for(const n of shared)keep.addChild(n);
await doc.transform(joinMeshes({keepNamed:false,cleanup:false}));
(car.isDisposed()?scene:car).addChild(keep);console.log('repeated parts',shared.length);
await doc.transform(prune(),dedup(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:86}),quantize({quantizePosition:16,quantizeNormal:10,quantizeTexcoord:14}),prune());
await io.write(process.argv[3],doc);console.log(JSON.stringify({before,after:count(),meshes:root.listMeshes().length,nodes:root.listNodes().length,textures:root.listTextures().length,extensions:root.listExtensionsUsed().map(e=>e.extensionName)}));
