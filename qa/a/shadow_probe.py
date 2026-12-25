from exterior import *
if __name__=='__main__':
 with A('head-facets',800,590) as b:
  ref=json.load(open(ROOT/'qa/a/heads-v3/session.json'));op=next(x for x in ref['captures'] if x['file']=='front-gang.png')['input']
  b.shoot('normal',op)
  rs=b.page.evaluate("""async ()=>{
    const T=await import('three'),a=unit,R=a.renderer;
    const ro=R.getRenderTarget(),rt=new T.WebGLRenderTarget(800,590,{samples:0}),map={},saved=[];
    R.setRenderTarget(rt);
    for(let k=0;k<2;k++){
     const tmp=[];let id=0;
     a.scene.traverse(o=>{
       if(!o.isMesh)return;
       const old=o.material,mt=Array.isArray(old)?old:[old];
       const n=mt.map(m=>{
        const idx=id++ +1;map[idx]={name:o.name,mat:m.name};
        const t=k===0?new T.MeshBasicMaterial({color:new T.Color((idx&255)/255,((idx>>8)&255)/255,((idx>>16)&255)/255),side:m.side,depthTest:m.depthTest}):new T.MeshNormalMaterial({side:m.side});
        t.toneMapped=false;t.fog=false;if(m.transparent&&m.opacity<.75){t.visible=false;}
        tmp.push(t);return t;
       });saved.push([o,old]);o.material=Array.isArray(old)?n:n[0];
     });
     R.render(a.scene,a.camera);
     const pixels=new Uint8Array(800*590*4);R.readRenderTargetPixels(rt,0,0,800,590,pixels);
     const spots=[];for(const ys of [342,345,362,367,370,373,375,378,381,383,387])for(const x of [239,242,244,246,247,248,250,252,253,254,258,266,548,552,553,554,557,561,568,570]){
       const i=((589-ys)*800+x)*4,rr=pixels[i],g=pixels[i+1],b=pixels[i+2],idx=rr+(g<<8)+(b<<16);
       spots.push({x,y:ys,rgb:[rr,g,b],hit:k?null:map[idx]||null});
     }
     a['debug'+k]=spots;
     if(k===1){
        const cv=document.createElement('canvas');cv.width=800;cv.height=590;const c=cv.getContext('2d'),im=c.createImageData(800,590);
        for(let y=0;y<590;y++)im.data.set(pixels.subarray((589-y)*3200,(590-y)*3200),y*3200);
        c.putImageData(im,0,0);a.debugImage=cv.toDataURL('image/png').split(',')[1];
     }
     for(const [o,m] of saved)o.material=m;saved.length=0;for(const m of tmp)m.dispose();
    }
    R.setRenderTarget(ro);rt.dispose();return {id:a.debug0,normal:a.debug1,img:a.debugImage};
  }""")
  (b.out/'normals.png').write_bytes(base64.b64decode(rs.pop('img')));dump(b.out/'pixels.json',rs)
  b.page.evaluate("""()=>{for(const o of unit.scene.children)o.traverse(t=>{if(t.isMesh)t.receiveShadow=false})}""")
  b.shoot('no-receive',op)
