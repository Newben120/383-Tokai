"""D2: original, deterministic elliptical crowns on branched 3D scaffolds.
Eight distinct generic Japanese foothill woodland silhouettes; species/location not asserted.
Rendering original geometry into a texture atlas; no photographic source bits.
"""
from pathlib import Path
import math,random
from PIL import Image,ImageDraw
W=656
OUT=Path(__file__).resolve().parents[2]/'site/d/trees.webp'
def render(n):
 R=random.Random(583148+113*n); broad=n%4<2; pieces=[]
 # x,z,h=coarse geometry, rendering onto a bottom-rooted orthographic sheet
 def vec(x,y,z):return (x,y,z)
 def mix(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
 def add(a,b):return tuple(x+y for x,y in zip(a,b))
 def lerp(a,b):return R.uniform(a,b)
 def tint(col,f,accent=(0,0,0)):
  return tuple(max(0,min(255,round(c*f+k))) for c,k in zip(col,accent))+(255,)
 width=(.40 if n%2 else .52)*(1 if broad else .81);lean=lerp(-.065,.065)
 def stem(h):return (lean*h+.032*math.sin(3.1*h+n)*h,.027*h*math.sin(4*h),h)
 def limb(a,b,w,depth,col=(82,78,64)):
  if w<=.0015:return
  dx,dh=b[0]-a[0],b[2]-a[2];l=math.hypot(dx,dh) or 1
  ux=w*dh/l;uy=-w*dx/l
  poly=[(a[0]-ux,a[2]-uy),(a[0]+ux,a[2]+uy),(b[0]+ux*.64,b[2]+uy*.64),(b[0]-ux*.64,b[2]-uy*.64)]
  pieces.append((depth,poly,tint(col,.73+.43*a[2]),None))
 def foliage(a,rad,col,con=False,orient=0):
  # Leaves/sprays cluster on ellipsoids. Surface normal, sky and occlusion give
  # each group low-frequency depth while keeping edge leaves individually resolved.
  x,z,h=a;rad=max(.006,rad);N=max(12,round(rad*1420)) if not con else max(9,round(rad*1120))
  local=lerp(.85,1.12); inplane=.97 if broad else .73
  for _ in range(N):
   a0=lerp(0,math.tau);u=lerp(-1,1);u2=math.sqrt(max(0,1-u*u))
   rr=math.sqrt(R.random());xn=math.cos(a0)*u2;zn=math.sin(a0)*u2
   xx=x+rad*rr*xn;zz=z+rad*.73*rr*zn;hh=h+rad*rr*u*inplane
   if hh<.024:continue
   if con:
    w=lerp(.0021,.0054)+rad*.046;hhw=lerp(1.6,3.8)*w
    # Fine tapered foliage sprays follow their radial limbs, up-turned at the very tips.
    sx=math.cos(orient)*hhw*lerp(.45,1.1);vy=hhw*lerp(-.4,.45)
    poly=[(xx-w*.7,hh-w*.32),(xx,hh+w*.8),(xx+sx+w,hh+vy),(xx+w*.58,hh-w*.82)]
   else:
    w=lerp(.002,.0064)+rad*.064;hhw=w*lerp(.48,.94);sk=w*lerp(-.72,.65)
    poly=[(xx-w,hh+sk*.13),(xx+sk*.55,hh+hhw),(xx+w,hh-sk*.3),(xx-sk*.55,hh-hhw)]
   light=.73+.23*(.58*u-.54*xn+.34*zn)+.15*(h*.62-.28*x/max(.1,width))+.12*min(1,abs(x)/width)+lerp(-.085,.095)
   pieces.append((zz+.00024,poly,tint(col,local*light,(0,lerp(-2.5,2.5),0)),None))
 # skeleton incl exposed bark collar at root
 T=[stem(h/17) for h in range(18)]
 for j in range(17):limb(T[j],T[j+1],.017*(1-j/18)**.81,T[j][1],(87,84,69) if broad else (85,73,58))
 if broad:
  color=[(112,128,82),(102,121,81),(106,127,78),(104,120,83)][(n//2+n%2)%4]
  for j in range(61):
   f=j/60;u=(.16+.72*f)+lerp(-.025,.025);a=stem(u);ang=j*2.399963+lerp(-.43,.43)
   H=lerp(.16,.30)*(1-.37*f);L=width*(.60+.38*math.sin(math.pi*max(0,min(1,(u-.04)/.95))))*(1-.70*f**2)*lerp(.74,1.07)
   dir=(math.cos(ang),math.sin(ang));mid=add(a,(L*.52*dir[0],L*.52*dir[1],H*.65))
   end=add(a,(L*dir[0],L*dir[1],H))
   limb(a,mid,.0076*(1-.67*f),a[1]);limb(mid,end,.0048*(1-.7*f),mid[1])
   for t in [.53,.74,.92,1]:
    center=mix(mid,end,max(0,min(1,(t-.46)/.54)))
    for sg in [-1,1]:
     tw=ang+sg*lerp(.30,1.36);br=L*lerp(.13,.38)*(1 if t<.98 else .58)
     tip=add(center,(br*math.cos(tw),br*math.sin(tw),lerp(.025,.103)))
     limb(center,tip,.0029,center[1]);rad=lerp(.036,.080)*(1-.20*f)
     foliage(tip,rad,color)
 else:
  color=[(77,101,80),(83,104,78),(73,101,83),(88,107,81)][(n//2+n%2)%4]
  whorls=33; base=.135 if n==3 else .09 if n==6 else .17
  for j in range(whorls):
   u=base+(1-base)*j/(whorls-1);a=stem(u);f=(u-base)/(1-base)
   L=width*((1.-f)**.78)*min(1,.60+f*6)*lerp(.89,1.105)
   for q in range(6 if f<.8 else 4):
    ang=q*math.tau/6+j*2.39996+lerp(-.30,.30);ll=L*lerp(.85,1.09)
    H=-.09*(1.-f)*lerp(.70,1.30);dir=(math.cos(ang),math.sin(ang))
    mid=add(a,(ll*.67*dir[0],ll*.67*dir[1],H*.90));end=add(a,(ll*dir[0],ll*dir[1],H+.017))
    limb(a,mid,.0052*(1-f*.79),a[1],(73,74,54))
    for t in [.25,.49,.69,.86,1]:
     p=mix(a,end,t)
     for sg in [-1,1]:
      w=ll*lerp(.085,.22)*max(.22,1-t*.57);az=ang+sg*lerp(.53,1.04)
      tip=add(p,(w*math.cos(az),w*math.sin(az),lerp(-.018,.018)))
      foliage(tip,(.051-.035*f)*lerp(.58,1.15),color,True,az)
  foliage(stem(.985),.015,color,True)
 pieces.sort(key=lambda t:t[0])
 lo=min(x for _,poly,_,_ in pieces for x,y in poly);hi=max(x for _,poly,_,_ in pieces for x,y in poly)
 bot=min(y for _,poly,_,_ in pieces for x,y in poly);top=max(y for _,poly,_,_ in pieces for x,y in poly)
 im=Image.new('RGBA',(W,W),(68,82,61,0));d=ImageDraw.Draw(im)
 for _,p,c,_ in pieces:
  q=[(int(15+(x-lo)/(hi-lo)*(W-30)),int(W-12-(y-bot)/(top-bot)*(W-26))) for x,y in p];d.polygon(q,fill=c)
 return im
result=Image.new('RGBA',(4*W,2*W),(58,73,56,0))
for n in range(8):result.paste(render(n),((n%4)*W,(n//4)*W))
result=result.resize((1536,768),Image.Resampling.LANCZOS)
result.save(OUT,'WEBP',quality=89,method=6)
print('New branch-and-crown procedural atlas',result.size,OUT.stat().st_size)
