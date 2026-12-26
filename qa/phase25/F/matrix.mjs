/** Prints the tables of docs/phase25/VEHICLE_MATRIX.md from the values the model itself uses.
 *   node --import ./qa/phase25/F/three.mjs qa/phase25/F/matrix.mjs */
const at=p=>import(new URL('../../../site/'+p,import.meta.url).href);
const {UNITS}=await at('b/units.js'),{layout}=await at('a/layout.js'),{DEST_X,RULE_X,LAMP_X}=await at('a/register.js'),{LOUVRE,lampRows}=await at('a/side-fittings.js');
const NAME={box:'機器箱',duct:'長い箱（羽根窓つき）',slim:'羽根窓の細い箱',inverter:'補助電源装置（SIV）とみられる長い箱',hitch:'汚物タンクとみられる箱（丸い蓋）',air:'空気圧縮機まわり',tank:'横置き元空気だめ',cover:'大型カバー',bay:'奥まった区画',stirrup:'扉下の踏段',valves:'弁まわり',blower:'送風機まわり',reactors:'リアクトル3基と碍子',fans:'吸気口・冷却ファン部',cooler:'主変換装置（VVVF）の吸気口部',desk:'車端の箱',vessel:'円筒の水タンク',waste:'汚物処理装置とみられる箱',cock:'コック',brakepipe:'配管'};
const f=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(2),out=[];
out.push('| 号車 | 側 | 客用扉の中心（戸袋の向き・有効幅） | 小窓・乗務員扉 | 通風口 | 方向幕 | 座席表示 | 側灯 |','|---|---|---|---|---|---|---|---|');
for(let n=1;n<=6;n++)for(const s of [-1,1]){const l=layout(n,s),w=k=>l.windows.filter(p=>p.kind===k).map(p=>f(p.x)),v=LOUVRE[n]?.[s];
 out.push(`| ${n} | ${s>0?'右':'左'} | ${l.doors.map(d=>`${f(d.x)}（${d.slide>0?'長野':'名古屋'}側へ開く・${d.w.toFixed(3)}）`).join('<br>')} | ${[...w('service').map(x=>'小窓 '+x),...w('cab').map(x=>'運転室小窓 '+x),...w('crew').map(x=>'乗務員扉 '+x)].join('<br>')||'—'} | ${v?`${f(v[0])}（${v[2].toFixed(2)}×${v[3].toFixed(2)}）`:'—'} | ${f(DEST_X[n])} | ${RULE_X[n].map(f).join('<br>')} | ${lampRows(n).length}灯 ${f(LAMP_X[n])} |`);}
out.push('','## 客室窓','','| 号車 | 窓の枚数（左右同じ） | 各窓の座席列数（長野側から） | 座席の間隔 |','|---|---:|---|---:|');
for(let n=1;n<=6;n++){const w=layout(n,1).windows.filter(p=>p.kind==='saloon');out.push(`| ${n} | ${w.length} | ${w.map(p=>p.count).join('・')} | ${layout(n).pitch.toFixed(2)} m |`);}
out.push('','## 床下機器（長野側から名古屋側の順）');
for(const n in UNITS){out.push('',`### ${n}号車`,'','| 側 | 種類 | 範囲 x（m） | 高さ y（m） |','|---|---|---|---|');
 UNITS[n].forEach((l,i)=>{for(const u of [...l].sort((a,b)=>b.a-a.a))out.push(`| ${i?'右':'左'} | ${NAME[u.kind]??u.kind} | ${f(u.a)} 〜 ${f(u.b)} | ${u.lo.toFixed(2)}〜${u.hi.toFixed(2)} |`);});}
console.log(out.join('\n'));
