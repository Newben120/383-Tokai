// A4: local X to Nagano; Y up; Z to the right of an observer facing Nagano.
// Recovered from the 17 Dec 00:42 JST aperture register; see docs/A.md.
// Saloon glass 1.80-2.64 m above rail: Kuro383-2 broadside, checked on Kuro383-7.
// Passenger doors: clear .755 x 1.825 m (.960 wide on the wheelchair side of car 2), from the joints of the door frame,
// .86 m apart on cars 3, 4 and 6 and 1.065 m on car 2, and from the lower edge of the head (A5 2026, A7 2010, Kumoha383-10
// 2008 through solved cameras, about 2 cm). Phase 2.1 had .82 and 1.06 clear, 1.90 high.
export const WINDOW_BOTTOM=1.772,WINDOW_HEIGHT=.895,INNER_Z=1.325;
// The glazed screen stands 0.35 m ahead of the last pane (383_7, solved from pane, shelf and wall corner; docs/phase3/SPEC.md).
export const CAB1={partition:7.335,desk:9.38,front:10.29,driver:8.95,door:8.33};
export const CAB6={partition:-8.52,desk:-9.73,front:-10.31,driver:-9.43,door:-9.20};
const all=[
 null,
 [6.50,1.2,11,[-10.8575,11.0575],[[-7.28,.755,1]],'222221',CAB1],
 [6.37,1,15,[-10.4,10.4],[[7.77,.96,1],[-9.59,.755,1]],'22222221'],
 [7.65,1,16,[-10.4,10.4],[[9.61,.755,-1]],'22222222'],
 [7.75,1,17,[-10.4,10.4],[[9.61,.755,-1]],'122222222'],
 [7.75,1,15,[-10.4,10.4],[[9.61,.755,-1],[-7.65,.755,-1]],'12222222'],
 [7.75,1,15,[-10.525,10.475],[[9.685,.755,-1],[-7.52,.755,-1]],'12222222',CAB6]
];
export function layout(no,side=0){
 const [row1,pitch,rows,ends,dx,panes,cab=null]=all[no];
 const doors=dx.map(([x,w,slide])=>({x,w,slide,y:1.12,h:1.825}));
 const windows=[];
 let row=0;
 for(const count of panes){
    const n=Number(count);
    windows.push({x:row1-(row+(n-1)*.5)*pitch,w:n*pitch-(n===1?.16:.335),y:WINDOW_BOTTOM+WINDOW_HEIGHT*.5,h:WINDOW_HEIGHT,kind:'saloon',row:row+1,count:n});
    row+=n;
 }
 if(no===1 && side<=0) windows.push({x:-8.94,w:.54,y:2.3125,h:.685,kind:'service',side:-1});
 if(no===2 && side<=0) windows.push({x:9.585,w:.39,y:2.3125,h:.685,kind:'service',side:-1});
 // Small light on the driver's side only (A2, A7); the other side has one long pane (A2, A5, A8, A9).
 if(no===1 && side<=0) windows.push({x:8.957,w:.342,y:2.360,h:.600,kind:'cab'});
 if(cab) windows.push({x:cab.door,w:.334,y:2.4215,h:.737,kind:'crew'});
 return {no,row1,pitch,rows,doors,windows,ends,cab};
}
