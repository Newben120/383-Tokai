"""One-time revision documented as script; not used at run time."""
from pathlib import Path
p=Path('site/c/cab.js');s=p.read_text()
def sub(a,b):
 global s
 if a not in s:raise ValueError(a[:50])
 s=s.replace(a,b,1)
sub("shell=0x3e4648,panel=0x676b6c","shell=0x656c6d,panel=0x909395")
sub("const pano=front-.056;","const pano=front-.219;")
sub("hi.box('cabTop',0x41494a,pano-.043,1.16,-.115,.021,.504,.132,0,.02,-.123);","""hi.box('cabTop',0x454c4b,pano-.043,1.145,-.123,.066,.493,.157,0,.16,-.151);
 hi.box('metal',0x6b7270,pano-.086,1.134,-.119,.008,.438,.129,0,.16,-.151);""")
sub("for(let k=0;k<3;k++){\n  hi.rod('base',0x252a29,pano-.046,.99+k*.118,-.14,pano-.073,.99+k*.118,-.14,.018,11);","""for(let k=0;k<3;k++){
  const Y=1.025+k*.126,px=pano-.095+(Y-1.14)*.15;
  hi.rod('base',0x282a29,px,Y,-.123,px-.012,Y,-.123,.026,13);
  hi.rod('base',0x3c4140,px-.013,Y+.001,-.123,px-.022,Y+.002,-.123,.020,13);""")
sub("[[.59,seat-.159,.106,.548,.035],[.667,seat-.202,.115,.546,.047],","[[.40,seat-.156,.108,.491,.035],[.508,seat-.163,.114,.512,.037],[.667,seat-.202,.115,.543,.047],")
sub("for(const z0 of [-.215,.215])hi.wire('base',0x6d7172,[[seat-.223,.612,zz+z0],[seat-.26,.753,zz+z0],[seat-.277,.921,zz+z0],[seat-.263,.946,zz+z0]],.0026,5);","""for(const sign of [-1,1])hi.wire('velour',0xa1a6a4,[[seat-.214,.43,zz+sign*.198],[seat-.222,.529,zz+sign*.197],[seat-.262,.67,zz+sign*.195],[seat-.28,.86,zz+sign*.192],[seat-.302,.943,zz+sign*.193],[seat-.28,.959,zz+sign*.194]],.0025,6);
  hi.box('base',0x353b3d,seat-.209,.372,zz,.074,.059,.506);""")
sub("b.round('base',0x2d363a,x(.193),.797","b.round('cabTop',g?0x797b79:0x444a4a,x(.193),.797")
sub("hi.box('base',0x4a5352,x(.032),.858,center,.38,.041,width-.026);","""hi.box('cabTop',g?0x909491:0x575f5c,x(.032),.851,g?-.661:center,.38,.061,g?.858:width-.026);
 if(g){
  for(const u of [-.396,.397])hi.box('metal',0xb1b3a9,x(.025),.881,z(u-.036),.352,.007,.011);
  hi.box('base',0x383d3e,x(-.16),.817,-.661,.018,.098,.838);
  hi.rod('base',0x882e3e,x(-.168),.813,z(-.038),x(-.179),.813,z(-.038),.015,11);
 }""")
sub("b.round('base',0x252d30,x(.303),1.188,center,.441,.057,width+.032,.024,2);","""if(g){
  // Narrow rounded metal brow continuous with the two side wraps, not a thick hanging visor.
  b.round('cabTop',0x666c6b,x(.322),1.179,center,.316,.029,width+.012,.012,3);
  for(const k of [-1,1])hi.box('cabTop',0x696d69,x(.262),1.117,center+width*.495*k,.193,.133,.021);
 }else b.round('base',0x252d30,x(.303),1.188,center,.441,.057,width+.032,.024,2);""")
sub("b.box('base',0x545955,x(.162)","b.box('cabTop',g?0x838582:0x545955,x(.162)")
sub("  hi.tag('buzzer',x(.139),1.143,z(-.083),.124,.041,-1,0);","""  // The tiny dark telltale high between the gauges is not a large white placard.
  hi.box('base',0x353736,x(.139),1.11,z(-.119),.018,.038,.052);
  hi.box('base',0x542c32,x(.127),1.11,z(-.119),.003,.022,.026);
  hi.box('base',0x3e4140,x(.138),1.057,z(-.355),.013,.127,.068);
  hi.box('base',0x2e3031,x(.13),1.056,z(-.354),.003,.105,.051);""")
sub("  hi.box('base',0x3c3b35,x(.131),1.1,z(-.085),.038,.056,.079);\n  hi.box('warm',0xd59842,x(.11),1.098,z(-.085),.005,.03,.051);","")
sub("hi.rod('base',0x34483c,x(.126),1.001,z(-.145),x(.109),1.001,z(-.145),.026,14);","""hi.rod('metal',0x94958c,x(.126),1.001,z(-.145),x(.11),1.001,z(-.145),.03,16);
  hi.rod('cabTop',0x2c6947,x(.108),1.001,z(-.145),x(.103),1.001,z(-.145),.025,16);
  // Short left-hand return of the wraparound desk at the window, unlike the long right cabinet.
  b.loft('cabTop',0x757a78,-1.096,[[.818,9.293,.509,.146,.031],[.858,9.29,.536,.148,.032],[.972,9.30,.513,.145,.039],[1.122,9.358,.413,.151,.043],[1.172,9.406,.29,.146,.047]],4);
  hi.box('cabTop',0x606664,9.282,.883,-1.013,.444,.081,.011);
  for(let k=0;k<4;k++){const ux=9.178+k*.047;
   hi.box('base',0x343a3c,ux,.979,-1.015,.031,.057,.016);
   hi.rod('metal',0xa5a69e,ux,.979,-1.005,ux+.006,.995,-.994,.004,6);
  }""")
sub(" for(const k of [-1,1]){\n  const u=k*(g?.331:.252);",""" if(g){
  // Distinct shapes: a short longitudinal hand control on the left and a low
  // horizontal black grip on the right. They are display geometry, not driving instructions.
  hi.round('metal',0x9e9e91,x(-.018),.887,z(-.285),.166,.014,.111,.006,2);
  hi.box('base',0x343938,x(-.018),.896,z(-.285),.141,.008,.075);
  hi.box('base',0x68716a,x(-.017),.901,z(-.283),.117,.005,.014);
  hi.rod('metal',0x888c84,x(-.048),.902,z(-.283),x(.001),.954,z(-.283),.014,10);
  hi.round('base',0x3b4241,x(.003),.956,z(-.283),.041,.026,.055,.012,4);
  hi.round('metal',0xb4b5a8,x(-.013),.888,z(.248),.147,.014,.21,.006,2);
  hi.box('base',0x323738,x(-.012),.898,z(.249),.118,.011,.169);
  hi.rod('metal',0x767b75,x(.008),.9,z(.255),x(.014),.932,z(.262),.016,11);
  hi.round('base',0x303736,x(.007),.938,z(.24),.055,.034,.172,.015,4);
  for(const [u,y,q] of [[-.395,.915,.017],[-.362,.895,.009],[-.128,.907,.014],[.042,.922,.023],[.14,.905,.013]]){
   hi.rod('metal',0xa9aca1,x(.042),.882,z(u),x(.044),y,z(u),q,10);
   hi.rod('base',u<0?0x404340:0xc4b66a,x(.044),y,z(u),x(.044),y+.006,z(u),q*.74,10);
  }
  for(let j=0;j<5;j++)hi.box('base',j===2?0xf5ecbb:0xc1c5bb,x(-.043+j*.013),.902,z(-.218),.009,.002,.032);
 }else for(const k of [-1,1]){
  const u=k*.252;""")
sub(" for(let k=0;k<9;k++){\n  const u=.038*(k-4);"," for(let k=0;k<(g?5:9);k++){\n  const u=g?(-.157+.071*k):.038*(k-4);")
sub("hi.box('base',0x282a29,x(.057),.888,z(u),.046,.019,.031);","hi.box('base',g?0x6e7371:0x282a29,x(.074),.886,z(u),.037,.013,.028);")
p.write_text(s)
p=Path('site/c/finish.js');s=p.read_text()
sub("  g.fillStyle='#315097';g.fillRect(6,8,w-12,h*.147);g.fillStyle='#647378';g.fillRect(12,h*.29,w-24,1);\n  for(let i=0;i<4;i++)for(let j=0;j<5;j++){g.fillStyle=i===2&&j===2?'#829977':'#bac3c2';g.fillRect(11+j*65,62+i*27,17+(i+j)%3*5,3)}","""  g.fillStyle='#193868';g.fillRect(4,4,w-8,h-8);g.fillStyle='#2959a2';g.fillRect(8,6,w-16,15);g.fillStyle='#222c32';g.fillRect(8,23,w-16,h-44);
  for(let j=0;j<6;j++)for(let i=0;i<9;i++){
   const y=29+i*16,x=12+j*58;
   g.fillStyle=i===2&&j===4?'#a95a50':i===3&&j===4?'#7c9a70':i===6&&j>2?'#dbb76b':'#c2ccc6';
   const words=(i+j)%3+1;
   for(let n=0;n<words;n++){
    g.fillRect(x+n*8,y,5,5);g.fillRect(x+n*8,y+7,4+(n%2),2);
   }
   if(j>2){g.fillStyle=i===0?'#80adba':i===2?'#984c4b':'#6e8b87';g.fillRect(x+words*8+2,y+1,45-words*8,6)}
  }
  g.fillStyle='#b4c3c7';for(let i=0;i<9;i++)g.fillRect(13+i*31,11,15,3);
  g.fillStyle='#315ba1';g.fillRect(10,h-24,w-20,13);g.fillStyle='#dbd1ad';g.fillRect(w*.49,h-21,w*.23,6);
  // Marks suggest the observed coloured status matrix; operational text is not inferred.""")
p.write_text(s)
