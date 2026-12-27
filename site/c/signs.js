// Lettering, dials and displays of the interior. Everything is drawn here from the wording and proportions read in photographs;
// no photograph is sampled. A plate that cannot be read carries grey strokes, never invented words (docs/phase3/REFERENCES.md).
import * as T from 'three';
export function canvas(w,h){if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
export function texture(ctx,name){
 if(!ctx)return null;const tx=new T.CanvasTexture(ctx.canvas);tx.colorSpace=T.SRGBColorSpace;tx.name='C.'+name;tx.anisotropy=4;return tx
}
const font='"Noto Sans CJK JP","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif',W=2048,H=2048,TAU=Math.PI*2;
/** Passenger pictograms in a box one unit high; x runs from the middle. */
const ICON={
 man(g){g.beginPath();g.arc(0,.10,.072,0,TAU);g.fill();g.beginPath();g.roundRect(-.115,.19,.23,.36,.05);g.fill();g.fillRect(-.155,.21,.055,.33);g.fillRect(.10,.21,.055,.33);g.fillRect(-.095,.5,.083,.45);g.fillRect(.012,.5,.083,.45);},
 woman(g){g.beginPath();g.arc(0,.10,.072,0,TAU);g.fill();g.beginPath();g.moveTo(-.075,.19);g.lineTo(.075,.19);g.lineTo(.165,.62);g.lineTo(-.165,.62);g.fill();for(const s of [-1,1]){g.beginPath();g.moveTo(s*.075,.19);g.lineTo(s*.115,.21);g.lineTo(s*.20,.52);g.lineTo(s*.155,.53);g.fill();g.fillRect(s*.045-.033,.6,.066,.35);}},
 chair(g){g.lineWidth=.062;g.lineCap='round';g.lineJoin='round';g.beginPath();g.arc(-.07,.10,.066,0,TAU);g.fill();g.beginPath();g.moveTo(-.07,.24);g.lineTo(-.05,.55);g.lineTo(.13,.55);g.lineTo(.21,.80);g.lineTo(.29,.77);g.moveTo(-.06,.36);g.lineTo(.12,.36);g.stroke();g.beginPath();g.arc(-.06,.66,.215,.32,4.15);g.stroke();},
 baby(g){g.lineCap='round';g.lineJoin='round';g.lineWidth=.12;g.beginPath();g.arc(.02,.12,.078,0,TAU);g.fill();g.beginPath();g.moveTo(-.22,.90);g.lineTo(-.22,.42);g.quadraticCurveTo(-.20,.27,-.05,.27);g.stroke();g.lineWidth=.055;g.beginPath();g.moveTo(-.02,.27);g.lineTo(.09,.50);g.lineTo(.20,.52);g.stroke();
  g.beginPath();g.arc(.30,.57,.048,0,TAU);g.fill();g.lineWidth=.075;g.beginPath();g.moveTo(.08,.69);g.lineTo(.23,.65);g.stroke();g.lineWidth=.04;g.beginPath();g.moveTo(.07,.68);g.lineTo(.0,.60);g.moveTo(.09,.70);g.lineTo(.03,.70);g.stroke();g.fillRect(-.04,.79,.42,.05);},
 squat(g){g.beginPath();g.roundRect(-.36,.60,.62,.10,.04);g.fill();g.beginPath();g.moveTo(.10,.62);g.quadraticCurveTo(.24,.36,.34,.40);g.quadraticCurveTo(.38,.55,.34,.70);g.lineTo(.10,.70);g.fill();},
 bowl(g){g.beginPath();g.roundRect(-.30,.27,.56,.085,.03);g.fill();g.beginPath();g.moveTo(-.27,.40);g.lineTo(.26,.40);g.lineTo(.26,.58);g.quadraticCurveTo(.20,.66,.17,.80);g.lineTo(-.03,.80);g.quadraticCurveTo(-.03,.66,-.13,.62);g.quadraticCurveTo(-.26,.55,-.27,.40);g.fill();},
};
/** Codes of the order sheet: 29 rows of 29 cells each, the leftmost cell in the highest bit. */
const CODES=[
 '1fc92b7f 1053b941 175f6b5d 174eff5d 1750d05d 105a3f41 1fd5557f 190d00 1a658176 4067849 27dda9e 212c426 f50306b 2150780 126a8d9f 88f9aca ec92aa2 d27b2e9 116d0d63 22a2d93 17f5e9f4 1f8f17 1fd59552 1040a51e 174e3df1 175b477c 1743431d 10538f02 1fd59b82',
 '1fddf67f 105c0741 17561d5d 175a425d 1740325d 1053cb41 1fd5557f 96900 19c39e2f 1f8db0ff 1fd2e161 2165d4b 19646222 ab3947f 673200d 15a26d83 1ea4aa2 11a7907b 4228d5 4ae6b93 1af2bff9 14ab11 1fc6295d 105f3b13 1757aff8 17487883 1742678f 105a1d4b 1fdc9b82',
 '1fd3427f 104c9641 1745e65d 1741135d 174a545d 10455941 1fd5557f 16c000 1b4f6941 619c4b6 3766934 18bf6bd9 186ba2c1 1118227f 12512b35 a084035 a692008 13882616 19c26ac9 1a29966c 18760dfe 1c3118 1fcaf958 104a5f11 175997fb 1750b883 1749e9b7 105570fd 1fd1b128'];
function atlas(mat){
 const g=canvas(W,H),rects={},todo=[];mat.rect=rects;let cx=0,cy=0,row=0;
 /** A cell of w × h pixels; draw(t, w, h, g) works from its upper left corner. Placed row by row at the end, tallest first. */
 const label=(...a)=>{todo.push(a);};
 function place(id,w,h,fill,draw){
  if(cx+w>W){cx=0;cy+=row;row=0;}if(cy+h>H)throw Error('Label sheet is full at '+id);
  const x=cx+3,y=cy+3,l=w-6,k=h-6;cx+=w;row=Math.max(row,h);rects[id]=[x/W,1-(y+k)/H,(x+l)/W,1-y/H];if(!g)return;
  g.save();g.translate(x,y);g.beginPath();g.rect(-2,-2,l+4,k+4);g.clip();g.fillStyle=fill;g.fillRect(-2,-2,l+4,k+4);g.textAlign='center';g.textBaseline='middle';
  const t=(s,f,px=.5,py=.5,c='#24272a',weight='bold',max=.95,align='center')=>{g.textAlign=align;g.fillStyle=c;g.font=weight+' '+Math.floor(f*k)+'px '+font;g.fillText(s,px*l,py*k,l*max);};
  draw(t,l,k,g);g.restore();
 }
 const icon=(id,x,y,s,c,bg)=>{if(bg){g.fillStyle=bg;g.beginPath();g.roundRect(x-s*.5*(bg[7]||1),y,s*(bg[7]||1),s,s*.03);g.fill();}g.save();g.translate(x,y+s*.06);g.scale(s*.88,s*.88);g.fillStyle=g.strokeStyle=c;ICON[id](g);g.restore();};
 /** Lines of print too small to read. */
 const strokes=(x,y,w,n,pitch,size,c,seed=1)=>{g.fillStyle=c;for(let i=0;i<n;i++){let u=0,k=seed*7+i*13;const end=w*(i===n-1?.62:.88+.12*((k*37)%10)/10);while(u<end){k=(k*31+17)%101;const a=size*(.55+.5*(k%7)/7);g.fillRect(x+u,y+i*pitch,Math.min(a,end-u),size*.30);g.fillRect(x+u,y+i*pitch+size*.45,Math.min(a*.8,end-u),size*.28);u+=a+size*.22;}}};
 for(let i=1;i<=17;i++)for(let b=0;b<2;b++)label('row'+i+b,256,72,'#25282c',t=>{
  (b?[['C','通路側','Aisle'],['D','窓 側','Window']]:[['A','窓 側','Window'],['B','通路側','Aisle']]).forEach(([letter,jp,en],j)=>{const u=.245+j*.51;
   t(i+letter,.62,u-.070,.515,'#f8f7ed','bold',.215);t(jp,.235,u+.150,.374,'#f8f7ed','bold',.158);t(en,.175,u+.148,.665,'#f8f7ed','bold',.150);});});
 // ---- Instruments, Kuro 383 cab (Commons 67). Scales run through 240 degrees, the middle value on top.
 const dial=(id,paint)=>label(id,300,300,'#14181b',(t,w,h)=>{
  const c=w/2,R=w*.485,mark=(a,r0,r1,b,ink)=>{g.save();g.translate(c,c);g.rotate(a);g.fillStyle=ink;g.fillRect(-b/2,-R*r1,b,R*(r1-r0));g.restore();},
   hand=(a,l,b,ink,tail=.18)=>{g.save();g.translate(c,c);g.rotate(a);g.fillStyle=ink;g.beginPath();g.moveTo(-b,R*tail);g.lineTo(b,R*tail);g.lineTo(b*.35,-R*l);g.lineTo(-b*.35,-R*l);g.fill();g.restore();};
  const q=g.createRadialGradient(c,c*.8,R*.1,c,c,R);q.addColorStop(0,'#e9ebe6');q.addColorStop(1,'#d5d8d3');g.fillStyle=q;g.beginPath();g.arc(c,c,R,0,TAU);g.fill();paint({t,c,R,mark,hand});});
 const sweep=f=>(f-.5)*TAU*2/3;
 dial('dialP',({t,c,R,mark,hand})=>{for(let k=0;k<=50;k++)mark(sweep(k/50),k%5?.86:.78,.95,k%5?1.6:3.4,'#23272a');for(let k=0;k<=5;k++){const a=sweep(k/5);t(String(k*200),.082,.5+.31*Math.sin(a),.5-.31*Math.cos(a),'#23272a','bold',.2);}
  g.strokeStyle='#c22a26';g.lineWidth=R*.06;g.beginPath();g.arc(c,c,R*.80,sweep(.83)-Math.PI/2,sweep(.93)-Math.PI/2);g.stroke();t('kPa',.07,.66,.70);g.strokeStyle='#3a3e40';g.lineWidth=3;g.beginPath();g.arc(c,c+R*.62,R*.19,0,TAU);g.stroke();
  hand(sweep(.91),.80,8,'#c5302a',.36);hand(sweep(.35),.72,5,'#202326',.30);g.fillStyle='#24282a';g.beginPath();g.arc(c,c,R*.15,0,TAU);g.fill();g.fillStyle='#9a9d99';g.beginPath();g.arc(c,c,R*.055,0,TAU);g.fill();});
 dial('dialS',({t,c,R,mark})=>{for(let k=0;k<=32;k++)mark(sweep(k/32),k%4?.86:.77,.95,k%4?2:4,'#23272a');for(let k=0;k<=8;k++){const a=sweep(k/8);t(String(k*20),.092,.5+.305*Math.sin(a),.5-.305*Math.cos(a),'#23272a','bold',.2);}t('km/h',.085,.5,.74);strokes(c-R*.34,c+R*.68,R*.68,2,10,9,'#5b6062',3);
  g.fillStyle='#8f9492';g.fillRect(c-R*.09,c-R*.36,R*.18,R*.62);});
 // The two dials on the side console: scale values cannot be read in the photograph, so none are printed.
 for(const [i,a,b] of [[0,.62,.5],[1,.70,.4]])dial('dialV'+i,({c,R,mark,hand})=>{for(let k=0;k<=30;k++)mark(sweep(k/30),k%5?.85:.76,.95,k%5?2:4,'#25292b');strokes(c-R*.30,c+R*.55,R*.6,1,10,11,'#4b5052',i+2);hand(sweep(a),.74,5,'#1f2326',.32);g.fillStyle='#aeb2ae';g.fillRect(c-R*.15,c-R*.12,R*.30,R*.24);});
 label('monitor',512,384,'#05070b',(t,w,h)=>{
  g.fillStyle='#1747c4';g.fillRect(0,0,w,h*.085);t('▣ 基 本',.062,.105,.044,'#e6efff','bold',.2);t('しなの',.062,.42,.044,'#e6efff','bold',.3);t('名古屋',.062,.74,.044,'#e6efff','bold',.2);
  const X=w*.335,D=w*.0785;g.strokeStyle='#dfe8ff';g.lineWidth=2;for(let i=0;i<6;i++){g.strokeRect(X+i*D+2,h*.155,D-6,h*.05);t(String(i+1),.05,(X+(i+.5)*D)/w,.245,'#e8edf5');}
  const line=(y,name,c)=>{if(name)t(name,.062,.03,y,'#f0f3f7','bold',.28,'left');else strokes(w*.035,h*(y-.022),w*.24,1,8,17,'#cfd6de',Math.round(y*100));if(c)for(let i=0;i<6;i++){g.fillStyle=c;g.fillRect(X+i*D+1,h*(y-.025),D-4,h*.05);}};
  line(.305,'戸　閉','#d2333f');line(.405,'放　送','#c9d3ea');line(.505,'空調モード','#36c1d8');line(.605,'','#99a6c8');
  for(let i=0;i<6;i++){g.fillStyle='#e6d13a';g.fillRect(X+i*D+4,h*.685,D*.6,6);g.fillStyle='#52cdd8';g.fillRect(X+i*D+4,h*.725,D*.6,6);}strokes(w*.035,h*.675,w*.24,2,16,12,'#c8c08a',5);
  t('室内灯',.062,.03,.805,'#f0f3f7','bold',.2,'left');g.fillStyle='#ead23c';g.fillRect(w*.23,h*.775,w*.16,h*.06);strokes(w*.52,h*.782,w*.24,1,8,18,'#cfd6de',9);g.fillStyle='#aebde6';g.fillRect(w*.80,h*.775,w*.16,h*.06);
  strokes(w*.03,h*.868,w*.90,1,8,12,'#9fb0cf',4);for(let i=0;i<6;i++){g.fillStyle=i===4?'#4d86f0':'#2a55b8';g.fillRect(w*(.02+i*.162),h*.92,w*.15,h*.06);strokes(w*(.045+i*.162),h*.936,w*.10,1,8,11,'#dfe8ff',i+3);}
 });
 label('annun',168,280,'#101315',(t,w,h)=>{g.strokeStyle='#6b6547';g.lineWidth=2.5;g.strokeRect(w*.20,h*.14,w*.40,h*.40);g.strokeRect(w*.18,h*.62,w*.42,h*.30);g.lineWidth=2;for(const y of [.10,.56,.86])g.strokeRect(w*.68,h*y,w*.22,h*.05);});
 label('legend',360,112,'#120d0c',(t,w,h)=>{for(let j=0;j<2;j++)for(let i=0;i<9;i++){const q=g.createLinearGradient(0,h*(.12+j*.48),0,h*(.44+j*.48));q.addColorStop(0,'#5a3426');q.addColorStop(1,'#3c211a');g.fillStyle=q;g.fillRect(w*(.045+i*.103),h*(.12+j*.48),w*.088,h*.32);strokes(w*(.056+i*.103),h*(.24+j*.48),w*.066,1,8,9,'#8d6a58',i+j*5+2);}});
 label('scaleR',96,96,'#e4e5e0',(t,w,h)=>{g.fillStyle='#15181a';g.fillRect(w*.06,h*.10,w*.56,h*.80);g.fillStyle='#2f9b4a';g.fillRect(w*.16,h*.44,w*.40,h*.10);g.fillStyle='#e6e7e2';g.fillRect(w*.16,h*.20,w*.40,h*.08);g.fillRect(w*.16,h*.70,w*.40,h*.08);strokes(w*.70,h*.16,w*.2,3,h*.28,12,'#35393b',4);});
 label('scaleM',120,180,'#e4e5e0',(t,w,h)=>{g.fillStyle='#121517';g.fillRect(w*.06,h*.05,w*.36,h*.90);const bars=['#d7352c','#d7352c','#e09a86','#e09a86','#e5c9bb','#d9dbd6','#5ed24a','#c7cac5','#b9bcb7','#a9ada8','#9a9e99'];bars.forEach((c,i)=>{g.fillStyle=c;g.fillRect(w*.45,h*(.06+i*.082),w*.30,h*.06);});strokes(w*.80,h*.08,w*.14,8,h*.11,11,'#33373a',2);});
 label('ats',96,96,'#d9dbd8',t=>t('ATS',.34,.5,.52,'#5c6163','bold',.8));
 label('down',96,96,'#b3192f',t=>t('下',.62,.5,.52,'#f3dfe0'));
 label('capDark',128,32,'#181b1d',(t,w,h)=>strokes(w*.07,h*.26,w*.86,1,8,20,'#d6d9d6',3));
 label('capTall',32,128,'#181b1d',(t,w,h)=>{for(let i=0;i<6;i++)strokes(w*.22,h*(.07+i*.15),w*.58,1,8,14,'#d6d9d6',i+2);});
 label('capWhite',200,40,'#e3e3da',(t,w,h)=>strokes(w*.05,h*.20,w*.9,2,h*.36,12,'#4b4f51',6));
 for(const [id,s,bg,ink] of [['tagStop','手歯止使用中','#b01f2b','#f6ecec'],['tagATS','ＡＴＳ','#eceee9','#24272a'],['tagRadio','防護無線','#eceee9','#24272a'],['tagEB','ＥＢ','#eceee9','#24272a']])label(id,56,220,bg,t=>{[...s].forEach((c,i)=>t(c,.115,.5,.12+i*.145,ink));});
 label('radio',360,240,'#79828a',(t,w,h)=>{g.fillStyle='#c5252b';g.fillRect(w*.02,h*.20,w*.33,h*.62);g.fillStyle='#e8e0dc';g.beginPath();g.arc(w*.185,h*.52,h*.22,0,TAU);g.fill();g.strokeStyle='#7a3230';g.lineWidth=9;g.beginPath();g.arc(w*.185,h*.52,h*.15,0,TAU);g.stroke();strokes(w*.10,h*.225,w*.17,1,8,12,'#f3e2df',2);
  g.fillStyle='#e9ebe6';g.fillRect(w*.66,h*.06,w*.13,h*.10);g.fillRect(w*.82,h*.06,w*.13,h*.10);g.fillRect(w*.60,h*.22,w*.24,h*.26);strokes(w*.62,h*.26,w*.2,4,14,8,'#5a6064',3);g.fillStyle='#262b2e';for(let j=0;j<4;j++)for(let i=0;i<5;i++)g.fillRect(w*(.44+i*.035),h*(.40+j*.075),w*.022,h*.045);strokes(w*.06,h*.05,w*.45,1,8,12,'#2c3134',7);g.fillStyle='#e9ebe6';g.fillRect(w*.63,h*.60,w*.20,h*.20);});
 label('atsPlate',128,150,'#181b1d',(t,w,h)=>{strokes(w*.12,h*.10,w*.7,2,16,13,'#d8dbd8',5);strokes(w*.2,h*.86,w*.6,1,8,13,'#d8dbd8',8);g.fillStyle='#d8dbd8';for(const a of [-.9,0,.9]){g.save();g.translate(w*.5,h*.52);g.rotate(a);g.fillRect(-2,-h*.33,4,h*.10);g.restore();}});
 label('volume',220,100,'#6d747a',(t,w,h)=>{g.strokeStyle='#30363a';g.lineWidth=2;g.strokeRect(3,3,w-6,h-6);t('放送音量レベル計',.17,.5,.22,'#e8ebe8','bold',.86);const q=g.createLinearGradient(w*.15,0,w*.85,0);q.addColorStop(0,'#4f8f7a');q.addColorStop(.6,'#5f77a8');q.addColorStop(1,'#a84a4a');g.fillStyle=q;g.fillRect(w*.15,h*.42,w*.7,h*.09);t('放送音量は▲印が適量です',.15,.5,.76,'#e8ebe8','bold',.9);});
 label('chime',160,36,'#181b1d',t=>t('チャイム',.62,.5,.53,'#e8ebe8'));
 label('pink',56,150,'#ecd3cf',(t,w,h)=>{g.strokeStyle='#c4433d';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);for(let i=0;i<5;i++)strokes(w*.26,h*(.10+i*.17),w*.5,1,8,18,'#c4433d',i+1);});
 label('yellow',200,46,'#e0c81f',(t,w,h)=>strokes(w*.06,h*.24,w*.88,1,8,26,'#26282a',4));
 label('timetable',190,460,'#1b2226',(t,w,h)=>{g.fillStyle='#24303a';g.fillRect(w*.05,h*.03,w*.90,h*.94);g.fillStyle='#31495c';g.fillRect(w*.05,h*.03,w*.90,h*.06);strokes(w*.10,h*.045,w*.6,1,8,14,'#b9c9d2',5);for(let i=0;i<14;i++){strokes(w*.10,h*(.12+i*.052),w*.34,1,8,15,'#9fb1b9',i+1);strokes(w*.54,h*(.12+i*.052),w*.16,1,8,15,'#9fb1b9',i+4);if(i%3)strokes(w*.76,h*(.12+i*.052),w*.14,1,8,15,'#86b08f',i+9);}g.fillStyle='#2f7ad0';g.fillRect(w*.60,h*.90,w*.28,h*.045);});
 label('walkCaution',90,220,'#eceae4',(t,w,h)=>{g.fillStyle='#e8a21c';g.beginPath();g.moveTo(w*.5,h*.05);g.lineTo(w*.80,h*.28);g.lineTo(w*.20,h*.28);g.fill();t('!',.17,.5,.195,'#2a2622');g.fillStyle='#d4452f';for(let i=0;i<4;i++)g.fillRect(w*(.12+i*.19),h*.35,w*.16,h*.055);strokes(w*.14,h*.46,w*.72,6,h*.085,10,'#55595b',4);});
 label('glassNote',560,72,'#dcded6',t=>{t('緊急時の連絡や運行情報の確認のために',.33,.06,.30,'#3a3e40','bold',.86,'left');t('乗務員が業務用携帯電話を使用する場合があります',.33,.06,.70,'#3a3e40','bold',.88,'left');});
 // ---- Saloon ends, decks and lavatories.
 label('sos',240,120,'#c9142a',(t,w,h)=>{g.fillStyle='#e4e6d4';g.fillRect(0,0,w*.5,h);g.strokeStyle='#4a4e4a';g.lineWidth=w*.034;g.beginPath();g.moveTo(w*.25,h*.88);g.lineTo(w*.25,h*.18);g.moveTo(w*.07,h*.52);g.lineTo(w*.25,h*.16);g.lineTo(w*.43,h*.52);g.stroke();t('SOS',.32,.75,.20,'#fff','bold',.44);
  g.save();g.translate(w*.72,h*.42);g.fillStyle='#fff';g.beginPath();g.roundRect(-5,-2,10,38,5);g.fill();g.beginPath();g.roundRect(-5,20,34,30,7);g.fill();g.beginPath();g.moveTo(-5,34);g.lineTo(-18,24);g.lineTo(-22,30);g.lineTo(-2,50);g.fill();g.strokeStyle='#fff';g.lineWidth=3;for(const a of [-1.1,-.5,.5,1.1]){g.beginPath();g.moveTo(Math.sin(a)*11,-6-Math.cos(a)*2);g.lineTo(Math.sin(a)*20,-6-Math.cos(a)*12);g.stroke();}g.restore();});
 const style=(jp,en,kinds,w)=>(t,l,h)=>{const s=h*.90,y=h*.05;let x=h*.05;for(const k of kinds){const f=k==='pair'?1.0:.80;g.fillStyle='#24272a';g.beginPath();g.roundRect(x,y,s*f,s,s*.03);g.fill();if(k==='pair'){icon('woman',x+s*.27,y+s*.05,s*.88,'#f1efe8');icon('man',x+s*.73,y+s*.05,s*.88,'#f1efe8');}else icon(k,x+s*f*.5,y+s*.05,s*.88,'#f1efe8');x+=s*f+h*.04;}
  t(jp,.17,(x+h*.10)/l,.17,'#2a2d30','bold',.3,'left');t(en,.085,(x+h*.10)/l,.34,'#2a2d30','bold',.2,'left');};
 label('wcJapanese',470,190,'#e9e7de',style('和 式','Japanese Style',['pair','baby','squat']));
 label('wcWestern',470,190,'#e9e7de',style('洋 式','Western Style',['pair','baby','bowl']));
 label('wcAccess',540,170,'#e9e7de',style('洋 式','Western Style',['pair','chair','baby','bowl']));
 label('wcMap',470,360,'#e9e7de',(t,w,h)=>{const ink='#2a2d30';t('長 野',.066,.12,.07,ink);t('Nagano',.044,.12,.135,ink,'normal');t('名古屋',.056,.89,.07,ink);t('Nagoya',.038,.89,.13,ink,'normal');g.strokeStyle=ink;g.lineWidth=2.5;
  for(const [a,e] of [[.32,.22],[.72,.81]]){g.beginPath();g.moveTo(w*a,h*.075);g.lineTo(w*e,h*.075);g.stroke();const s=Math.sign(e-a);g.beginPath();g.moveTo(w*e,h*.075);g.lineTo(w*(e-s*.025),h*.055);g.moveTo(w*e,h*.075);g.lineTo(w*(e-s*.025),h*.095);g.stroke();}
  for(let i=0;i<6;i++){const x=w*(.075+i*.148),q=w*.132,y0=h*.42,y1=h*.76;t((i+1)+'号車',.05,(x+q/2)/w,.255,ink);t('Car.'+(i+1),.042,(x+q/2)/w,.325,ink,'normal');g.beginPath();if(i===0){g.moveTo(x+q*.45,y0);g.lineTo(x+q,y0);g.lineTo(x+q,y1);g.lineTo(x+q*.45,y1);g.lineTo(x-q*.05,(y0+y1)/2);g.closePath();}else if(i===5){g.moveTo(x,y0);g.lineTo(x+q*.62,y0);g.lineTo(x+q*1.02,(y0+y1)/2);g.lineTo(x+q*.62,y1);g.lineTo(x,y1);g.closePath();}else g.rect(x,y0,q,y1-y0);g.stroke();
   const cell=(k,X,Y,s)=>{g.fillStyle=ink;g.fillRect(X,Y,s,s);if(k==='pair'){icon('woman',X+s*.28,Y+s*.06,s*.86,'#f1efe8');icon('man',X+s*.72,Y+s*.06,s*.86,'#f1efe8');}else icon(k,X+s/2,Y+s*.06,s*.86,'#f1efe8');};const s=h*.10;
   if(i===0){cell('pair',x+q*.30,y0+h*.05,s*.86);cell('chair',x+q*.66,y0+h*.05,s*.86);cell('baby',x+q*.30,y0+h*.19,s*.86);cell('bowl',x+q*.66,y0+h*.19,s*.86);}if(i===2||i===4)['pair','baby',i===2?'squat':'bowl'].forEach((k,j)=>cell(k,x+q*.62,y0+h*(.012+j*.107),s));}
  t('洋式トイレは1･5号車にございます。',.060,.5,.845,ink);t('Western-Style Toilets are available in Cars.1 and 5.',.047,.5,.92,ink,'normal',.8);});
 label('private',300,150,'#efeee8',t=>{t('業 務 用',.23,.5,.19);t('Private',.15,.5,.40);t('ご利用の方は車掌にご連絡ください。',.105,.5,.65,'#24272a','bold',.88);t('Ask to the conductor, if necessary.',.10,.5,.84,'#24272a','normal',.88);});
 label('crewOnly',110,80,'#efeee8',(t)=>{t('業 務 用',.34,.5,.34);t('Private',.24,.5,.74);});
 label('waste',210,96,'#eceae2',(t,w,h)=>{g.fillStyle='#2a2d30';g.beginPath();g.roundRect(3,3,h-6,h-6,5);g.fill();g.save();g.translate(h*.60,h*.06);g.scale(h*.84,h*.84);g.fillStyle='#f1efe8';ICON.man(g);g.restore();g.fillStyle='#f1efe8';g.beginPath();g.moveTo(h*.16,h*.52);g.lineTo(h*.42,h*.52);g.lineTo(h*.38,h*.88);g.lineTo(h*.20,h*.88);g.fill();t('くずもの入れ',.19,.52,.19,'#2a2d30','bold',.46,'left');strokes(w*.52,h*.36,w*.42,2,14,9,'#5a5e60',5);t('Trash',.15,.52,.78,'#2a2d30','bold',.4,'left');});
 label('bottle',160,64,'#eceae2',(t,w,h)=>{g.fillStyle='#2a2d30';g.beginPath();g.roundRect(2,2,w*.44,h-4,5);g.fill();g.fillStyle='#f1efe8';for(const [x,r] of [[.14,-.6],[.30,-.6]]){g.save();g.translate(w*x,h*.5);g.rotate(r);g.beginPath();g.roundRect(-7,-17,14,34,5);g.fill();g.restore();}strokes(w*.50,h*.18,w*.44,3,15,9,'#5a5e60',5);});
 label('wcBlue',220,96,'#2f6fb4',(t,w,h)=>{t('WC',.58,.27,.52,'#f4f7fa','bold',.42);g.fillStyle='#e9eef0';g.fillRect(w*.54,0,w*.46,h);strokes(w*.58,h*.12,w*.38,4,h*.21,9,'#55707f',4);});
 label('noSmoke',150,168,'#f3f2ec',(t,w,h)=>{const c=w/2,q=h*.47,R=w*.38;g.fillStyle='#26292b';g.fillRect(c-R*.62,q-R*.02,R*.95,R*.22);g.fillRect(c+R*.40,q-R*.02,R*.10,R*.22);g.fillRect(c+R*.55,q-R*.02,R*.08,R*.22);g.strokeStyle='#26292b';g.lineWidth=R*.07;g.beginPath();g.moveTo(c+R*.50,q-R*.12);g.quadraticCurveTo(c+R*.30,q-R*.36,c+R*.52,q-R*.52);g.stroke();g.strokeStyle='#cc2b2b';g.lineWidth=R*.21;g.beginPath();g.arc(c,q,R,0,TAU);g.stroke();g.beginPath();g.moveTo(c-R*.70,q-R*.70);g.lineTo(c+R*.70,q+R*.70);g.stroke();});
 label('babyNote',200,88,'#eceae2',(t,w,h)=>{icon('baby',h*.5,h*.05,h*.90,'#f1efe8','#2a2d30');strokes(h*1.12,h*.18,w-h*1.25,3,h*.24,11,'#474b4e',8);});
 label('lidNote',128,152,'#f2f1ea',(t,w,h)=>{icon('bowl',w*.5,h*.30,w*.72,'#3b3f42');icon('man',w*.52,h*.02,w*.46,'#3b3f42');g.strokeStyle='#cc2b2b';g.lineWidth=w*.075;g.beginPath();g.moveTo(w*.18,h*.12);g.lineTo(w*.82,h*.70);g.moveTo(w*.82,h*.12);g.lineTo(w*.18,h*.70);g.stroke();strokes(w*.10,h*.84,w*.8,2,h*.07,8,'#53575a',2);});
 label('useSheet',170,240,'#f0efe9',(t,w,h)=>{g.fillStyle='#24272a';g.fillRect(0,0,w,h*.11);strokes(w*.06,h*.04,w*.8,1,8,14,'#e9ebe8',4);for(let i=0;i<3;i++)for(let j=0;j<2;j++){icon(['bowl','man','woman','chair','baby','bowl'][i*2+j],w*(.15+j*.44),h*(.16+i*.28),w*.24,'#33373a');strokes(w*(.29+j*.44),h*(.18+i*.28),w*.18,5,h*.036,6,'#6a6e71',i*2+j+1);}});
 label('menSign',96,96,'#eceae2',(t,w,h)=>icon('man',w*.5,h*.06,h*.88,'#f1efe8','#2a2d30'));
 label('autoTap',120,40,'#e6e4dc',t=>t('自動水栓',.62,.5,.53));
 label('noDrink',200,60,'#e6e4dc',(t,w,h)=>{g.strokeStyle='#c23a35';g.lineWidth=5;g.beginPath();g.arc(h*.5,h*.5,h*.38,0,TAU);g.stroke();g.beginPath();g.moveTo(h*.23,h*.23);g.lineTo(h*.77,h*.77);g.stroke();t('飲み水ではありません。',.27,.32,.32,'#2a2d30','bold',.65,'left');t('Do not drink.',.25,.32,.72,'#2a2d30','bold',.65,'left');});
 label('extinguisher',160,44,'#c02a22',t=>t('消　火　器',.60,.5,.53,'#fff'));
 label('doorNote',180,44,'#f0eee8',(t,w,h)=>{g.fillStyle='#c4342c';g.fillRect(0,0,w,h*.42);strokes(w*.12,h*.10,w*.7,1,8,16,'#f6e6e4',3);strokes(w*.08,h*.55,w*.8,1,8,14,'#4b4f51',7);});
 label('notice',250,180,'#f1f1ec',(t,w,h)=>{for(let k=0;k<3;k++){g.fillStyle='#3d4143';g.beginPath();g.arc(w*.05,h*(.13+k*.29),3,0,TAU);g.fill();strokes(w*.09,h*(.10+k*.29),w*.84,2,15,13,'#3d4143',k+3);strokes(w*.09,h*(.265+k*.29),w*.80,2,11,8,'#6a6e70',k+8);}});
 // Small warning on the pillars: a triangle and a few lines too fine to read in the photographs (Commons 11, 383_41).
 label('baggage',480,392,'#f1f0eb',(t,w,h)=>{let y=.075;for(const [jp,en] of [[['こちらに荷物を置かれた場合には、乗務員が','通りました際にお知らせ下さい。'],['Please inform the crew when leaving your','baggage in this area.']],[['持ち主が確認出来ない荷物は、途中駅で','降ろす場合もあります。'],['Unidentified baggage may be removed from','the train at stations along the way.']],[['荷物の管理は、お客様の責任でお願いします。'],['We are not responsible for the loss of,','or damage to any baggage.']]]){
  t('●',.026,.040,y,'#2b2d2f');for(const a of jp){t(a,.056,.070,y,'#2b2d2f','normal',.90,'left');y+=.079;}for(const a of en){t(a,.052,.070,y,'#2b2d2f','normal',.90,'left');y+=.070;}y+=.018;}});
 label('pillarNote',150,64,'#efeee8',(t,w,h)=>{g.fillStyle='#e8a21c';g.beginPath();g.moveTo(w*.18,h*.16);g.lineTo(w*.32,h*.80);g.lineTo(w*.04,h*.80);g.fill();t('!',.42,.18,.56,'#2a2622');strokes(w*.38,h*.18,w*.56,4,h*.18,9,'#63676a',6);});
 label('note',150,60,'#eeeee8',(t,w,h)=>strokes(w*.07,h*.16,w*.86,3,16,11,'#53575a',5));
 // The order sheet on the tables, at three times the usual fineness so that its codes can be read off the screen. The three codes are a
 // small joke asked for by the owner of the project, drawn cell by cell; the sheets of the real train carry others.
 label('order',528,264,'#f4f3ee',(t,W3,H3)=>{const w=W3/3,h=H3/3;g.save();g.scale(3,3);g.fillStyle='#e8792a';g.fillRect(0,0,w*.61,h*.20);g.strokeStyle='#e8792a';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);strokes(w*.06,h*.05,w*.48,1,8,10,'#fbe9dc',3);strokes(w*.65,h*.07,w*.28,2,4,7,'#6d6f70',9);
  for(let k=0;k<3;k++)strokes(w*(.09+k*.30),h*.84,h*.46,1,8,8,'#55595b',k+1);g.restore();
  g.fillStyle='#3c3f41';CODES.forEach((code,k)=>{const x=Math.round(W3*(.09+k*.30))+1,y=Math.round(H3*.30)+1;code.split(' ').forEach((r,j)=>{const v=parseInt(r,16);for(let i=0;i<29;i++)if(v>>(28-i)&1)g.fillRect(x+i*4,y+j*4,4,4);});});});
 for(let i=1;i<=6;i++)label('carNo'+i,230,56,'#e9e6d9',t=>t(['クロ','モハ','サハ','モハ','サハ','クモハ'][i-1]+'383-'+(i===4||i===5?104:4),.70));
 label('greenmark',128,128,'#8c968c',(t,w,h)=>{g.fillStyle='#17a05c';g.translate(w*.5,h*.5);for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(-2,-4);g.quadraticCurveTo(-16,-35,-5,-54);g.lineTo(-46,-54);g.quadraticCurveTo(-64,-51,-53,-12);g.quadraticCurveTo(-21,-25,-2,-4);g.fill()}});
 label('wheelchairSeat',100,100,'#55574f',(t,w,h)=>{g.strokeStyle='#e8e8e0';g.lineWidth=5;g.beginPath();g.roundRect(4,4,w-8,h-8,8);g.stroke();icon('chair',w*.47,h*.10,h*.78,'#ecece6');});
 label('wheelchair',100,100,'#2d608f',(t,w,h)=>icon('chair',w*.47,h*.03,h*.92,'#fff'));
 // Two framed sheets on the end walls: an information sheet in red and white and a landscape, both our own drawings.
 label('poster0',330,230,'#f1efe8',(t,w,h)=>{g.fillStyle='#c0332e';g.fillRect(0,0,w,h*.16);strokes(w*.05,h*.05,w*.7,1,8,18,'#f7e8e6',3);for(let i=0;i<2;i++)for(let j=0;j<3;j++){g.fillStyle=(i+j)%2?'#e8c9c2':'#d9dcd8';g.fillRect(w*(.05+j*.315),h*(.23+i*.36),w*.28,h*.20);strokes(w*(.05+j*.315),h*(.46+i*.36),w*.27,2,11,9,'#5b5f61',i*3+j+2);}});
 label('poster1',330,230,'#cfdde6',(t,w,h)=>{const q=g.createLinearGradient(0,0,0,h*.6);q.addColorStop(0,'#86aeca');q.addColorStop(1,'#d9e4e6');g.fillStyle=q;g.fillRect(0,0,w,h);const ridge=(y,a,c,s)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=6)g.lineTo(x,h*(y-a*(.5+.5*Math.sin(x*.021+s))-a*.5*Math.abs(Math.sin(x*.053+s*2))));g.lineTo(w,h);g.fill();};ridge(.52,.20,'#93a7b6',1);ridge(.62,.13,'#6d8a80',3);ridge(.76,.10,'#53744f',5);g.fillStyle='#90aeb4';g.beginPath();g.moveTo(w*.42,h);g.quadraticCurveTo(w*.62,h*.84,w*.50,h*.74);g.lineTo(w*.55,h*.74);g.quadraticCurveTo(w*.74,h*.85,w*.62,h);g.fill();g.fillStyle='#f3f1ea';g.fillRect(0,h*.90,w,h*.10);strokes(w*.05,h*.93,w*.5,1,8,12,'#4c5153',3);});
 todo.sort((a,b)=>b[2]-a[2]);for(const a of todo)place(...a);
 return texture(g,'interior-lettering');
}
/** Ends that carry a display: car, end (a: Nagoya side, f: Nagano side), lavatory pictogram, emergency button. Pictures show 1a, 2a, 3f, 4f and 6a
 * (sev 31, sev 14, od 26, 383_52, sev 15); the other six follow the pattern in them: a lavatory next through that door, a button at the Nagano end. */
const ENDS=[[1,'a',1,1],[1,'f',0,0],[2,'f',1,1],[2,'a',0,0],[3,'f',0,1],[3,'a',1,0],[4,'f',1,1],[4,'a',0,0],[5,'f',0,1],[5,'a',1,0],[6,'f',1,1],[6,'a',0,0]];
/** Displays over the saloon doors: a printed panel with dot-matrix windows, one strip per end (おでかけライフ 16, クロ383).
 * Dots are 3.2 mm apart; the long window holds six characters of the running text, two more windows show the car and the class. */
export const STRIP={w:1.145,h:.099,dot:.0032};
const COLS=358,ROWS=31,P=4;
function display(){
 const w=COLS*P,h=ROWS*P,g=canvas(w,h*ENDS.length),mask=canvas(160,24),tx=texture(g,'saloon-information-LED');let last=-1;
 function dots(x0,y0,cols,rows,text,ink,off,squeeze=1){
  mask.clearRect(0,0,160,24);mask.save();mask.scale(squeeze,1);mask.fillStyle='#fff';mask.textAlign='center';mask.textBaseline='middle';mask.font='bold '+rows+'px '+font;mask.fillText(text,cols/2/squeeze,rows*.54,cols/squeeze);mask.restore();
  const p=mask.getImageData(0,0,160,24).data;g.fillStyle='#1d1f1d';g.fillRect((x0-1)*P,y0-P,(cols+2)*P,(rows+2)*P);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const on=p[4*(j*160+i)+3]>112;g.fillStyle=on?ink:off;g.beginPath();g.arc((x0+i+.5)*P,y0+(j+.5)*P,on?1.9:1.45,0,TAU);g.fill();}
 }
 function set(i=0){
  if(!g||i===last)return;last=i;const run=['しなの　長野','しなの名古屋','　回　送　'][i]??'';
  for(let k0=0;k0<ENDS.length;k0++){
   const [n,,wc,stop]=ENDS[k0],y=k0*h,T0=(s,px,py,size,c,align='center')=>{g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.font='bold '+size+'px '+font;g.fillText(s,px*w,y+py*h);},box=(a,e)=>{g.strokeStyle='#e8ebea';g.lineWidth=3;g.beginPath();g.roundRect(a*w,y+h*.17,(e-a)*w,h*.66,9);g.stroke();};
   g.fillStyle='#171c21';g.fillRect(0,y,w,h);
   dots(10,y+3.5*P,13,24,String(n),'#ff8a1c','#4b4238',1);T0('号車',.081,.63,h*.27,'#f2f3f1');
   dots(43,y+3.5*P,24,24,n<5?'指定':'自由','#a9e01c','#5b5f3c',.5);T0('席',.197,.63,h*.27,'#f2f3f1');
   box(.232,.290);g.save();g.translate(.261*w,y+h*.5);g.strokeStyle='#f05a22';g.lineWidth=5;g.beginPath();g.arc(0,0,h*.255,0,TAU);g.stroke();g.fillStyle='#e8ebea';g.fillRect(-h*.17,h*.02,h*.25,h*.055);g.strokeStyle='#e8ebea';g.lineWidth=2;g.beginPath();g.moveTo(h*.14,h*.05);g.quadraticCurveTo(h*.20,-h*.08,h*.08,-h*.10);g.stroke();g.strokeStyle='#f05a22';g.lineWidth=5;g.beginPath();g.moveTo(-h*.18,-h*.18);g.lineTo(h*.18,h*.18);g.stroke();g.restore();
   if(wc){box(.319,.377);for(const [k,u] of [['woman',-.135],['man',.135]]){g.save();g.translate(.348*w+u*h,y+h*.22);g.scale(h*.56,h*.56);g.fillStyle='#e8ebea';ICON[k](g);g.restore();}}
   dots(148,y+3.5*P,144,24,run,'#ff7d18','#57534c',1);
   if(stop){box(.854,.966);g.fillStyle='#b9bdb9';g.beginPath();g.arc(.880*w,y+h*.55,h*.17,0,TAU);g.fill();g.fillStyle='#ff9a1e';g.beginPath();g.arc(.880*w,y+h*.55,h*.115,0,TAU);g.fill();
    T0('非常用',.932,.28,h*.17,'#ff6a2a');T0('Emergency Use Only',.932,.41,h*.062,'#ff6a2a');T0('このボタンを押すと',.932,.52,h*.082,'#e8ebea');T0('列車はとまります。',.932,.62,h*.082,'#e8ebea');g.fillStyle='#aeb3b0';for(let k=0;k<2;k++)g.fillRect(.905*w,y+h*(.70+k*.06),h*.44,2);}
  }
  tx.needsUpdate=true;
 }
 set(0);return {tx,set,emergency:(n,end)=>!!ENDS.find(q=>q[0]===n&&q[1]===end)?.[3],rect:(n,end)=>{const k=ENDS.findIndex(q=>q[0]===n&&q[1]===end),N=ENDS.length;return [0,1-(k+1)/N,1,1-k/N];}};
}
export {atlas,display};
