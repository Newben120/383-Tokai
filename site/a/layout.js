// A4: local X to Nagano; Y up; Z to the right of an observer facing Nagano.
// Recovered from the 17 Dec 00:42 JST aperture register; see docs/A.md.
export const WINDOW_BOTTOM=1.85,WINDOW_HEIGHT=.85,INNER_Z=1.325;
export const CAB1={partition:7.17,desk:9.38,front:10.29,driver:8.95,door:8.35};
export const CAB6={partition:-8.52,desk:-9.73,front:-10.31,driver:-9.43,door:-9.30};
const all=[
 null,
 [6.50,1.2,11,[-10.8575,11.0575],[[-7.28,.82,1]],'222221',CAB1],
 [6.37,1,15,[-10.4,10.4],[[7.77,1.06,1],[-9.59,.82,1]],'22222221'],
 [7.65,1,16,[-10.4,10.4],[[9.61,.82,-1]],'22222222'],
 [7.75,1,17,[-10.4,10.4],[[9.61,.82,-1]],'122222222'],
 [7.75,1,15,[-10.4,10.4],[[9.61,.82,-1],[-7.65,.82,-1]],'12222222'],
 [7.75,1,15,[-10.525,10.475],[[9.685,.82,-1],[-7.55,.82,-1]],'12222222',CAB6]
];
export function layout(no,side=0){
 const [row1,pitch,rows,ends,dx,panes,cab=null]=all[no];
 const doors=dx.map(([x,w,slide])=>({x,w,slide,y:1.12,h:1.9}));
 const windows=[];
 let row=0;
 for(const count of panes){
    const n=Number(count);
    windows.push({x:row1-(row+(n-1)*.5)*pitch,w:n*pitch-(n===1?.16:.335),y:WINDOW_BOTTOM+WINDOW_HEIGHT*.5,h:WINDOW_HEIGHT,kind:'saloon',row:row+1,count:n});
    row+=n;
 }
 if(no===1 && side<=0) windows.push({x:-8.85,w:.56,y:2.37,h:.63,kind:'service',side:-1});
 if(no===2 && side<=0) windows.push({x:9.55,w:.37,y:2.37,h:.63,kind:'service',side:-1});
 if(no===1) windows.push(side>0?{x:9.023,w:.549,y:2.333,h:1.149,kind:'cab'}:{x:9.00,w:.31,y:2.40,h:.57,kind:'cab'});
 if(cab) windows.push({x:cab.door,w:.32,y:2.46,h:.73,kind:'crew'});
 return {no,row1,pitch,rows,doors,windows,ends,cab};
}
