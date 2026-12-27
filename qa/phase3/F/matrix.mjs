// Positions of rooms, doors and seats that the interior uses, for docs/phase3/EQUIPMENT.md.
//   node --import ./qa/phase25/F/three.mjs qa/phase3/F/matrix.mjs
import {positions} from '../../../site/c/layout.js';
import {station} from '../../../site/a/stations.js';
const r=v=>v===null||v===undefined?'-':(+v).toFixed(3);
for(let no=1;no<=6;no++){
 const s=positions({no,floor:1.12,length:no===1?22.215:no===6?21.45:21.3}),q=x=>r(station(no,x));
 console.log(`car ${no} rows ${s.rows} pitch ${s.pitch} row1 ${q(s.row1)} last ${q(s.last)} | seating ${s.seating.map(q)} | windows ${s.windows.filter(w=>w.kind==='saloon'&&(w.side??1)>=0).map(w=>w.count).join()}`);
 console.log('  portals',s.portals.map(p=>`${q(p.x)} w${p.w}${p.end?' end':''}`).join(' ; '),'| doors',s.doors.map(d=>`${q(d.x)} w${d.w??'-'}`).join(' ; '));
 console.log('  baggage',q(s.baggage.at),s.baggage.in>0?'+':'-',s.baggage.l,'| other windows',s.windows.filter(w=>w.kind!=='saloon').map(w=>w.kind+' '+q(w.x)+(w.side?' side '+w.side:'')).join(' ; '));
 if(s.wc)console.log('  lavatory door',q(s.wc.door),'w',s.wc.width,'| closet',q(s.wc.back),q(s.wc.front),'| wash',q(s.wc.wash),'| men',q(s.wc.men));
}
