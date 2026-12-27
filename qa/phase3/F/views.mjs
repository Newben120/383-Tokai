/** The same set of interior views for every car, for the before/after sheets of docs/phase3/renders.
 *   CAR=1,2 [TIME=day|night] [CAMS=file.json] node qa/phase21/F/shoot.mjs --site site --js qa/phase3/F/views.mjs --out DIR --size 640x480
 * Cameras are in car coordinates (x toward Nagano, y above the rail, z) and written to DIR/cams-N.json; with CAMS the cameras of
 * another run are used again, so that an older version is seen from exactly the same places. qa/phase3/tools/viewsheet.py joins them. */
import {writeFileSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const out=resolve(process.argv[process.argv.indexOf('--out')+1]),old=process.env.CAMS?JSON.parse(readFileSync(process.env.CAMS)):null,time=process.env.TIME||'day';
const all=old??await page.evaluate(async()=>{
 const {positions}=await import('/c/layout.js'),out={},F=1.12;
 for(const n of [1,2,3,4,5,6]){const s=positions({no:n,floor:F}),{no,row1,last,pitch,green,aft,fore}=s,r=row1-pitch*4,za=green?.50:.542,zw=green?.98:1.002,L=[];
  const v=(id,label,e,t,fov,set={},view='salon')=>L.push({id,label,view,fov,set,eye:[e[0],e[1]+F,e[2]],target:[t[0],t[1]+F,t[2]]});
  v('fore','通路・長野方を見る',[aft+.32,1.43,.02],[fore-.7,1.05,-.01],66);v('aft','通路・名古屋方を見る',[fore-.24,1.43,-.02],[aft+.3,1.15,.02],68);
  v('aisleSeat','着席の目線・通路側',[r-.05,1.18,za],[r+3,1.02,.25],64);v('windowSeat','着席の目線・窓側',[r-.05,1.18,zw],[r+1.5,1.02,1.50],66);
  v('front','座席の正面',[r+1.02*pitch+.35,1.38,.05],[r-.05,.72,.85],58);v('back','座席の背面',[r-.95*pitch,1.30,.45],[r,.72,.85],58);
  v('shoulder','座席の肩と取手',[r+.55,1.42,.30],[r-.12,1.10,.62],44);v('feet','足もと',[r-.80,.62,.30],[r-.20,.14,.78],62);
  v('ceiling','天井灯と荷棚',[r-1.2,1.15,-.35],[r+1.5,2.02,.45],70);v('rack','荷棚の下',[r+.45,1.28,.25],[r-.2,1.66,1.05],60);
  v('cloth','モケット',[r+.38,.98,.40],[r-.10,.89,.66],40);v('arm','肘掛けと壁',[r+.62,1.02,.12],[r+.05,.55,.95],56);
  const d=s.doors[0].x;v('deck','デッキ・乗降扉',[d-.27,1.46,-.25],[d+.09,1.0,1.30],78,{},'deck');v('deckOpen','デッキ・乗降扉を開く',[d-.27,1.46,-.25],[d+.09,1.0,1.30],78,{door:true},'deck');
  if(no!==1)v('endF','長野方の車端と連結通路',[s.hi-1.15,1.52,.05],[s.hi+.6,1.12,0],74,{saloon:true},'deck');if(no!==6)v('endA','名古屋方の車端と連結通路',[s.lo+1.15,1.52,.05],[s.lo-.6,1.12,0],74,{saloon:true},'deck');
  if(s.wc){const w=s.wc,g=green?1:-1;
   v('wc','便所',[w.front-.30,1.56,w.side+.115],[w.back+.26,.62,1.0],80,{wc:true},'toilet');v('wash','洗面所',[w.wash+.07,1.45,.244],[w.wash,1.078,-1.274],74,{wc:true},'washroom');
   v('men','男子用小便所',[w.men+.26,1.52,g*(w.side+.115)],[w.men-(green?.10:.02),.80,g*1.24],84,{wc:true},'urinal');}
  if(no===1){v('pano','展望席・着席の目線',[row1-.05,1.18,.50],[11.08,1.22,.30],63,{},'panorama');v('panoD','展望席 1D・着席の目線',[row1-.05,1.18,.98],[11.08,1.22,.78],63,{},'panorama');
   v('part','展望仕切',[row1-2.36,1.49,.03],[7.53,1.27,.01],62);v('cab','乗務員室・運転席の後ろから',[7.6083,1.6121,-.6064],[8.5122,1.1842,-.5999],54.8,{},'cab');v('driver','乗務員室・運転士の目線',[8.95,1.43,-.35],[10.2,1.08,-.45],70,{},'cab');
   v('assist','乗務員室・助士側',[8.1,1.48,.2],[9.9,.68,.7],70,{},'cab');v('switch','乗務員扉と車掌スイッチ（D側）',[8.55,1.5,-.15],[7.86,1.10,1.30],58,{},'cab');v('switchL','乗務員扉と車掌スイッチ（A側）',[8.55,1.5,.15],[7.86,1.10,-1.30],58,{},'cab');}
  if(no===2){v('single','1列目・車いす対応席',[row1-1.15,1.42,-.15],[row1+.1,.72,.95],62);v('counter','デッキ・元の販売窓口',[7.68,1.385,.08],[8.9,1.12,-.73],68,{},'serviceCounter');}
  if(no===6){v('row15','15列目と仕切',[last+1.66,1.39,.02],[aft-.2,1.11,0],62);v('gang','貫通路から乗務員室',[-8.45,1.50,-.05],[-10.2,1.33,0],66,{saloon:true},'cab');v('driver','乗務員室・運転士の目線',[-8.9,1.43,.80],[-9.75,.83,1.0],60,{},'cab');
   v('desk','乗務員室・運転台の全体',[-8.95,1.60,.10],[-10.1,1.0,.72],70,{},'cab');v('assist','乗務員室・助士側',[-8.75,1.43,-.75],[-10.0,.78,-.9],66,{},'cab');v('switch','乗務員扉と車掌スイッチ・運転席側（推定）',[-9.0,1.48,.05],[-9.05,1.08,1.30],70,{},'cab');v('switchL','乗務員扉と車掌スイッチ・助士側（推定）',[-9.0,1.48,-.05],[-9.05,1.08,-1.30],70,{},'cab');}
  out[no]=L;}
 return out;});
for(const no of (process.env.CAR||'1,2,3,4,5,6').split(',').map(Number)){
 for(const v of all[no]){if(process.env.IDS&&!process.env.IDS.split(',').includes(v.id))continue;
  const b=await page.evaluate(async({v,no,time})=>{const a=unit,s=a.state,T=await import('three'),c=a.camera;a.setQuality('high');
   Object.assign(s,{time,cabin:true,head:true,tail:false,reverse:false,solo:false,forceDetail:true,door:false,saloon:false,wc:false,rotate:false,table:false,recline:0});a.ui.rig.switchTo(v.view,no);
   Object.assign(s,{saloon:false,wc:false,...v.set});for(let i=0;i<90;i++)a.update(1/15);a.update(0);
   const m=a.cars[no-1].root.matrixWorld;c.matrixAutoUpdate=true;c.up.set(0,1,0);c.clearViewOffset();c.position.set(...v.eye).applyMatrix4(m);c.lookAt(new T.Vector3(...v.target).applyMatrix4(m));c.aspect=4/3;c.fov=v.fov;c.near=.05;c.updateProjectionMatrix();c.updateMatrixWorld(true);
   a.renderer.setDrawingBufferSize(800,600,1);a.renderer.shadowMap.needsUpdate=true;a.renderer.render(a.scene,c);return a.renderer.domElement.toDataURL('image/png').split(',')[1];},{v,no,time});
  writeFileSync(join(out,`${no}-${v.id}.png`),Buffer.from(b,'base64'));}
 console.log(no,all[no].length);}
writeFileSync(join(out,`cams-${(process.env.CAR||'all').replace(/,/g,'')}.json`),JSON.stringify(all));
