/** Lists every vertex of the interior and running gear that lies outside the skin of the body (site/a/kuro-section.js SHAPE),
 * grouped by mesh and material. Every car is measured selected from inside, with its sliding doors open and shut (the doors of a
 * car that is not near are not moved, which once hid a leaf that stood out of its pocket). node qa/phase21/F/shoot.mjs --js qa/phase25/F/poke.mjs --out DIR   (LIMIT=mm, default 2; ONLY=regexp of material names) */
const r=await page.evaluate(async({lim,only})=>{
 const {SHAPE,EAVES,SILL,sideAt,CAP0,hull1,hull6}=await import('./a/kuro-section.js'),{unstation}=await import('./a/stations.js'),{crown,cabNarrow,tuck6}=await import('./a/profile.js'),T=await import('three'),a=unit,out={};
 for(const open of [true,false])for(const [index,car] of a.cars.entries()){const no=index+1;if(a.ui.rig.switchTo('salon',no,true)===false||a.state.selected!==no)throw Error('car '+no+' could not be selected');Object.assign(a.state,{saloon:open,wc:open});for(let i=0;i<60;i++)a.update(.1);car.body.updateWorldMatrix(true,true);const inv=car.body.matrixWorld.clone().invert(),M=new T.Matrix4(),v=new T.Vector3();
  car.body.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;const mats=[].concat(o.material);if(mats.some(m=>/^[AD]\//.test(m.name||''))||!mats.some(m=>new RegExp(only).test(m.name)))return;
   let p=o,vis=true,name='';while(p&&p!==car.body){if(p.name&&!name)name=p.name;p=p.parent;}
   const pos=o.geometry.attributes.position,col=o.geometry.attributes.color,inst=o.isInstancedMesh?o.count:1,m2=new T.Matrix4();
   for(let k=0;k<inst;k++){M.copy(inv).multiply(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,m2);M.multiply(m2);}
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(M);const x=unstation(no,v.x),y=v.y,z=Math.abs(v.z);
     if(y>EAVES||y<.90||z<1.1||x>10.6||x<(no===1?-10.86:-10.6))continue;
     const w=no===1&&x>CAP0?sideAt(x,y):no===6&&x<-8?SHAPE(y)-cabNarrow(x,y)-tuck6(-x,y):SHAPE(y),over=z-w;if(over<lim/1000)continue;
     const c=col&&!/^B/.test(mats[0].name)?new T.Color().fromBufferAttribute(col,i).getHexString():'',key=[no,name.replace(/^rail_[^_]*__/,''),mats[0].name,c].join('|'),e=out[key]??={n:0,max:0,at:null,x:[9,-9],y:[9,0]};
     e.n++;if(over>e.max){e.max=over;e.at=[x,y,v.z].map(q=>+q.toFixed(3));}e.x=[Math.min(e.x[0],x),Math.max(e.x[1],x)];e.y=[Math.min(e.y[0],y),Math.max(e.y[1],y)];}}
  });}
 a.state.saloon=true;a.state.wc=false;return out;
},{lim:+(process.env.LIMIT||2),only:process.env.ONLY||'.'});
const rows=Object.entries(r).sort((a,b)=>b[1].max-a[1].max);
for(const [k,e] of rows.slice(0,+(process.env.ROWS||60)))console.log((e.max*1000).toFixed(1).padStart(6)+' mm',String(e.n).padStart(5),k,'at',(e.at||[]).join(','),'x',e.x.map(q=>q.toFixed(2)).join('..'),'y',e.y.map(q=>q.toFixed(2)).join('..'));
console.log(rows.length?`${rows.length} groups outside the skin`:'nothing outside the skin');
