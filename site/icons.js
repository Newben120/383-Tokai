/** F | original linear pictograms, 383/Nagano to left in the selector. */
const glyph={
 cube:'M12 2 21 7V17L12 22 3 17V7L12 2ZM3 7 12 12 21 7M12 12V22M7.5 4.5 16.5 9.5V14',
 lab:'M8 3H16M10 3V10L3.6 19.6Q3 21 5 21H19Q21 21 20.4 19.6L14 10V3M7.7 14H16.4M10 17H10.1M13 18H13.1',
 camera:'M3 6H7L9 3H15L17 6H21Q22 6 22 8V18Q22 20 20 20H4Q2 20 2 18V8Q2 6 3 6ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13ZM18.7 9H18.8',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 0 1 17 12ZM12 1V4M12 20V23M1 12H4M20 12H23M4 4 6 6M18 18 20 20M4 20 6 18M18 6 20 4',
 moon:'M21 14A9 9 0 0 1 10 3A9.5 9.5 0 1 0 21 14Z',
 sunrise:'M2 17H22M5 21H19M6 17A6 6 0 0 1 18 17M12 2V9M9 5 12 2 15 5M3 9 5 11M21 9 19 11',
 sunset:'M2 17H22M5 21H19M6 17A6 6 0 0 1 18 17M12 2V9M9 6 12 9 15 6M3 9 5 11M21 9 19 11',
 cloud:'M7 19H17A5 5 0 1 0 17.6 9A6.6 6.6 0 0 0 5 10 4.6 4.6 0 0 0 7 19Z',
 muted:'M3 9H7L13 4V20L7 15H3ZM17 10 22 15M17 15 22 10',
 audio:'M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 settings:'M3 6H6M10 6H21M3 12H14M18 12H21M3 18H8M12 18H21M6 6A2 2 0 1 0 10 6A2 2 0 0 0 6 6ZM14 12A2 2 0 1 0 18 12A2 2 0 0 0 14 12ZM8 18A2 2 0 1 0 12 18A2 2 0 0 0 8 18Z',
 expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 shrink:'M3 8H8V3M16 3V8H21M21 16H16V21M8 21V16H3',
 reset:'M3 4V10H9M3 10A9 9 0 1 1 6 18',
 plus:'M12 4V20M4 12H20',minus:'M4 12H20',
 view:'M3 9V6Q3 3 6 3H9M15 3H18Q21 3 21 6V9M21 15V18Q21 21 18 21H15M9 21H6Q3 21 3 18V15M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12Z',
 info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM11.9 7H12.1M12 11V17',
 close:'M5 5 19 19M19 5 5 19',up:'M6 15 12 9 18 15',down:'M6 9 12 15 18 9',next:'M9 6 15 12 9 18',prev:'M15 6 9 12 15 18',
 check:'M4 12 9 17 20 6',focus:'M1.7 12Q12-4 22.3 12Q12 28 1.7 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z',
 eyeOff:'M3 3 21 21M9 5Q17 3 22 12L19 16M5 7 2 12Q8 21 16 18M10 10A3 3 0 0 0 14 14',
 walk:'M16 4A2 2 0 1 1 12 4A2 2 0 1 1 16 4ZM5 13 7 9 12 8 16 12 20 12M12 8 10 15 14 18 15 22M10 15 8 19 4 21',
 fly:'M2 10 22 2 14 22 11 13 2 10ZM11 13 22 2',
 grid:'M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21',
 aperture:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM4 6 10 16M10 2H11L6 12M18 4 7 8M22 10 13 5M20 18 15 8M13 22 18 12M4 17 16 16',
 car:'M3 15V6C3 1 21 1 21 6V15Q21 18 18 18H6Q3 18 3 15ZM3 11H21M12 4V11M7 14H8M16 14H17M8 18 5 22M16 18 19 22',
 play:'M6 3 20 12 6 21Z',stop:'M5 5H19V19H5Z',horn:'M3 10H7L15 5V19L7 14H3ZM7 15 9 21H6L4 15M18 9Q21 12 18 15M20 6Q26 12 20 18',
 roll:'M6 3H18A3 3 0 0 1 21 6V18A3 3 0 0 1 18 21H6A3 3 0 0 1 3 18V6A3 3 0 0 1 6 3ZM3 8H21M3 16H21M7 12H17',
 list:'M4 6H5M4 12H5M4 18H5M9 6H21M9 12H21M9 18H21'
};
export const icon=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.72" aria-hidden="true"><path d="'+(glyph[id]||glyph.info)+'"/></svg>';
export function icons(){for(const e of document.querySelectorAll('[data-i]'))e.innerHTML=icon(e.dataset.i)}
export function silhouette(i){
 const left=i===1, right=i===6, motor=i%2===0;
 const hull=left?'M1 13Q2 9 11 5Q13 4 15 4H75V16H1Z':right?'M1 4H66Q71 4 73 9L75 11V16H1Z':'M1 4H75V16H1Z';
 const first=left?17:9,last=right?61:68,n=left?6:i===4?9:8,w=(last-first)/n;
 const slots=Array.from({length:n},(_,j)=>'<rect x="'+(first+j*w).toFixed(2)+'" y="6.8" width="'+(w-1.4).toFixed(2)+'" height="3.75" rx=".55"/>').join('');
 return '<svg viewBox="0 0 76 21" aria-hidden="true"><path fill="currentColor" d="'+hull+'"/><g fill="#142432">'+slots+
  (left?'<path d="M4 11 11 6H13L11 11Z"/>':'<path d="M4 6H7V11H4Z"/>')+
  (right?'<path d="M66 6H69L72 10.7H66ZM62.4 6H65V11H62.4Z"/>':'<path d="M70 6H73V11H70Z"/>')+
  '<path d="M1 12H75V13.6H1Z"/></g><path fill="currentColor" d="M9 17H19V20H9ZM24 17H52V19.5H24ZM57 17H67V20H57Z"/>'+
  (motor?'<path d="M19 4 13 1H22M13 .8H25" stroke="currentColor" fill="none" stroke-width="1"/>':'')+'</svg>';
}
