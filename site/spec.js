/** Agent F. Working dimensions in m; see docs/CONTRACT.md and supporting evidence. */
export const EPOCH = '2026-08-20';
const ids=['クロ383-4','モハ383-4','サハ383-4','モハ383-104','サハ383-104','クモハ383-4'];
const lengthMM=[22215,21300,21300,21300,21300,21450];
export const TOTAL=lengthMM.reduce((x,y)=>x+y,0)/1000;
export const FORMATION=Object.freeze(ids.map((name,i)=>{
  const no=i+1, length=lengthMM[i]/1000, x=TOTAL/2-lengthMM.slice(0,i).reduce((x,y)=>x+y,0)/1000-length/2;
  const bogies=Object.freeze(no===1?[6.7425,-7.6575]:no===6?[7.275,-7.125]:[7.2,-7.2]);
  return Object.freeze({id:'A4-'+no,name,no,x,length,shellLength:no===1?21.915:no===6?21:20.8,width:2.852,roof:3.37,floor:1.12,pivotY:2,bogies,powered:no%2===0});
}));
