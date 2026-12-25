"""Revision of C-owned compartment collision geometry, coupled to actual door leaf geometry."""
from pathlib import Path
p=Path('site/c/layout.js');s=p.read_text()
s=s.replace("  out.sanitary=cam(","  const dg=green?1:-1;out.urinal=cam(wc.men+.056,1.424,dg*.272,wc.men+.021,.708,dg*1.189,72);\n  out.sanitary=cam(")
a=s.index("  const {door,width,end,start,side,bulk,wash}=wc;")
b=s.index("\n }\n const openSlots",a)
s=s[:a]+"""  const {door,width,end,start,side,bulk,wash,men}=wc,d=green?1:-1,mlo=green?bulk:end;
  // Main enclosed cubicle and its actual sliding leaf; a separate men's room
  // swings inward. Neither room is an invisible slab across its doorway.
  block(mlo,start,1.151,1.46);
  block(mlo,door-width*.5,side-.035,side+.037);
  block(door+width*.5,start,side-.035,side+.037);
  if(green)block(mlo-.026,mlo+.026,side-.017,1.443);
  block(start-.036,start+.034,side-.018,1.443);
  if(!green)block(mlo,door-.542,side,1.45);
  block(door-.805,door-.269,.716,1.33);
  // Left-side shared washstand remains a niche, not a through-corridor.
  const wa=green?end:bulk,wb=green?bulk:start;
  if(wash-.424>wa)block(wa,wash-.424,-side+.03,-1.45);
  if(wb>wash+.424)block(wash+.424,wb,-side+.03,-1.45);
  block(wash-.424,wash+.424,-.804,-1.46);
  if(green)block(bulk,start,-side+.027,-1.45); // photographed closed service closet
  const h=men-.2925;
  if(h>end)block(end,h,d*(side-.022),d*(side+.026));
  if(bulk>h+.585)block(h+.585,bulk,d*(side-.022),d*(side+.026));
  block(end-.027,end+.027,d*(side-.013),d*1.42);
  block(bulk-.027,bulk+.027,d*(side-.013),d*1.42);
  block(men-.191,men+.191,d*.758,d*1.45); // bowl and back above finished floor
  block(men+.161,men+.398,d*1.061,d*1.43); // small basin
""" +s[b:]
s=s.replace("  const n=Math.min(512","""  const sideG=green?1:-1,gpX=wc?wc.men-.2925:0,gpZ=wc?sideG*wc.side:0,
    ga=1.376*(m.wc??0),gvX=.585*Math.cos(ga),gvZ=sideG*.585*Math.sin(ga);
  const n=Math.min(512""")
s=s.replace("   return true;\n  }\n  for(let i=0","""   if(wc){
    // Circle swept against the same finite hinged segment used by men-door.
    const dx=x-gpX,dz=z-gpZ,t=Math.max(0,Math.min(1,(dx*gvX+dz*gvZ)/(.585*.585)));
    if(Math.hypot(dx-t*gvX,dz-t*gvZ)<r+.021)return false;
   }
   return true;
  }
  for(let i=0""")
p.write_text(s)
