"""F | static A4 vehicle extraction (not environment or engine shader export).
To preserve GPU instances Blender 4 needs EXT_mesh_gpu_instancing. The GLB is
only the straight parked daytime default view. The web module is authoritative.
"""
from rig import *
import struct,zipfile,re
def export(tag="383-A4",stage=False,per_car=0):
 tag=tag+('-'+str(per_car) if per_car else '')
 dst=(QA if stage else ROOT/'exports')/(tag+'.glb')
 dst.parent.mkdir(exist_ok=True,parents=True)
 with Bench('export-'+tag,640,360,staging=stage) as b:
    with b.page.expect_download(timeout=300000) as ev:
      rec=b.page.evaluate("""async number=>{
       const {GLTFExporter}=await import('./vendor/addons/exporters/GLTFExporter.js');
       const {GLTFLoader}=await import('./vendor/addons/loaders/GLTFLoader.js');
       const T=await import('three'),u=unit,s=u.state;
       Object.assign(s,{solo:!!number,selected:number||1,exportAll:true,forceDetail:true,quality:'ultra',direction:0,time:'day'});
       u.lab.update(s,0); s.lodByCar.fill(0);
       const roots=u.cars.filter(({car})=>!number||car.no===number).map(c=>{
        c.root.visible=true; c.a.update?.(s,0);c.b.update?.(s,0);c.c.update?.(s,0);
        c.root.updateMatrixWorld(true);return c.root;
       });
       const geometry=new Map(),unsupported=[],colors=new Set();let meshes=0,triangles=0,explicitInstances=0;
       for(const root of roots)root.traverseVisible(o=>{
        if(!o.isMesh)return;
        meshes++;if(o.isInstancedMesh)explicitInstances+=o.count;
        triangles+=(o.geometry.index?.count||o.geometry.getAttribute('position').count)/3*(o.count||1);
        for(const mat of [o.material].flat()){
         if(mat.isShaderMaterial)unsupported.push(mat.name);
         colors.add(mat);
        }
        geometry.set(o.geometry.uuid,o.geometry);
       });
       const fixedGlass={'D/glass':.42,'D/windshield':.56,'D/rollGlass':.065,'D/lens':.14};const corrected={};
       for (const mat of colors){if(Object.hasOwn(fixedGlass,mat.name)){mat.transparent=true;mat.opacity=fixedGlass[mat.name];mat.depthWrite=false;corrected[mat.name]=mat.opacity;}}
       if(Object.keys(corrected).length!==4)throw Error('glass export mapping incomplete:'+JSON.stringify(corrected));
       const exporter=new GLTFExporter(), data=await exporter.parseAsync(roots,{binary:true,onlyVisible:true,maxTextureSize:2048,trs:true});
       const reloaded=await new GLTFLoader().parseAsync(data,'');
       const extent=new T.Box3().setFromObject(reloaded.scene,true),size=extent.getSize(new T.Vector3()).toArray();
       let meshCheck=0,triCheck=0,bad=0;
       reloaded.scene.traverse(o=>{
        if(o.isMesh){meshCheck++;triCheck+=(o.geometry.index?.count||o.geometry.getAttribute('position').count)/3*(o.count||1);
        if(!o.matrixWorld.elements.every(Number.isFinite))bad++;}
       });
       const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
       const a=document.createElement('a');a.href=url;a.download='A4.glb';document.body.append(a);a.click();a.remove();
       setTimeout(()=>URL.revokeObjectURL(url),30000);
       return {exportGlassOpacity:corrected,lod:s.lodByCar,objects:meshes,materials:colors.size,geometries:geometry.size,instances:explicitInstances,triangles,unsupported,
          glb:{bytes:data.byteLength,carRoots:reloaded.scene.children.map(c=>c.name),size,min:extent.min.toArray(),max:extent.max.toArray(),meshCheck,triCheck,bad}};
      }""",per_car)
    ev.value.save_as(dst)
    b.meta['glb']=rec;b.store()
    print('Exported',dst.name,rec,flush=True)
    b.check('All exported roots reload',len(rec['glb']['carRoots'])==(1 if per_car else 6))
    b.check('No non-finite matrices',not rec['glb']['bad'])
    b.check('Triangle count preserved',abs(rec['glb']['triCheck']-rec['triangles'])<1)
    b.check('No raw shader materials',not rec['unsupported'])
 data=dst.read_bytes()
 assert struct.unpack_from('<4sII',data,0)==(b'glTF',2,len(data))
 n,k=struct.unpack_from('<II',data,12)
 js=json.loads(data[20:20+n])
 assert js['asset']['version']=='2.0' and not any('uri' in ob for ob in js['images'])
 rec['sha256']=sha(data);rec['extensions']=js.get('extensionsUsed',[]);rec['images']=len(js['images'])
 if not stage:
    t=dst.with_suffix('.textures.zip')
    binData=data[20+n+8:]
    index=[]
    with zipfile.ZipFile(t,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
      for i,im in enumerate(js['images']):
        v=js['bufferViews'][im['bufferView']];offset=v.get('byteOffset',0);d=binData[offset:offset+v['byteLength']]
        tex=next((q for q in js['textures'] if q.get('source')==i),{})
        name=str(i).zfill(3)+'_'+re.sub(r'[^-a-zA-Z0-9_.一-龥ぁ-んァ-ン]+','_',tex.get('name') or im.get('name') or 'A4')
        ext=mimetypes.guess_extension(im['mimeType']);key='maps/'+name[:100]+ext
        pic=Image.open(io.BytesIO(d));pic.verify()
        z.writestr(key,d);index.append({'path':key,'dimensions':pic.size,'source':i,'sha256':sha(d)})
      z.writestr('index.json',json.dumps(index,ensure_ascii=False,indent=2))
      for path in sorted((SITE/'d').glob('*.webp')):z.write(path,'scene/'+path.name)
      for key in ['a/OFL.txt','vendor/LICENSE']:
        if (SITE/key).is_file():z.write(SITE/key,key)
      z.writestr('README.txt','383系 A4｜Agent F書き出し。maps＝静止GLBの埋込テクスチャ。scene＝Dの環境テクスチャ。Web版の手続き生成・反射・幕回転は別途ソース参照。権利：OFL.txt、D資料参照。')
    print('Extracted',t.name,len(index),flush=True)
 dump(dst.with_suffix('.checks.json'),rec)
if __name__=='__main__':export(sys.argv[1],'--stage' in sys.argv,int(os.getenv('CAR','0')))

