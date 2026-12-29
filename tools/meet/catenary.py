"""Overhead line of the Chuo West Line, after photographs of the real one: weathered concrete masts with steel bands and an
orange reflective band, hinged brackets with a cranked top pipe, white rod insulators, a horizontal steady pipe with a drop
fitting and a bowed pull-off arm, and a feeder arm on the mast top with hanging disc insulators.

Laid for tilting trains: a 383 leaning 5 degrees carries its pantograph 0.25 m towards the inside of a curve while a 211 keeps
its own on the centre line, so in a curve the contact wire is centred between the two (`lean`), the masts close up (50 m on the
straight, 30 m at R300) to keep the wire's chord inside both heads, and every arm pulls outwards from a dropped fitting that
clears the leaning head."""
import math,numpy as np,bpy
from env import tube,Bag
from env import box as _box
CO,GA,PO,CU,DK,OR,WH,AL,YE=range(9)  # materials
def stations(w,s0,lo,hi,Lmax=50.,sag=.375):
    """Mast positions from s0 both ways; the span follows the curvature."""
    fit=lambda s,d:next((L for L in range(int(Lmax),15,-5) if L**2*np.mean(w.ease(s+d*np.linspace(0,L,21)))/(8*w.R)<=sag*1.02),20)
    out=[s0];s=s0
    while s>lo:s-=fit(s,-1);out.append(s)
    s=s0
    while s<hi:s+=fit(s,1);out.insert(0,s)
    return np.array(out[::-1],float)
def stack(b,A,B,rs,m,k=12):
    """Turned part along A-B: rs = [(distance from A, radius), ...]."""
    A,B=np.asarray(A,float),np.asarray(B,float);d=(B-A)/np.linalg.norm(B-A);b.add(*tube([A+d*q for q,_ in rs],[r for _,r in rs],k),m)
def rod(b,A,B):
    """White rod insulator with seven sheds, 0.42 m between the steel caps."""
    n=7;stack(b,A,B,[(-.02,.030),(-.015,.044),(.045,.044),(.05,.03)],GA);r=[(.045,.034)]
    for i in range(n):q=.075+i*.046;r+=[(q-.010,.036),(q-.004,.074),(q+.006,.078),(q+.013,.040)]
    stack(b,A,B,r+[(.385,.034)],PO,18);stack(b,A,B,[(.375,.03),(.38,.044),(.44,.044),(.445,.03)],GA)
def discs(b,A,d,n=2):
    """String of suspension discs hanging from A along d; returns its lower end."""
    A=np.asarray(A,float);d=np.asarray(d,float)/np.linalg.norm(d);B=A+d;stack(b,A,B,[(0,.012),(.08,.012)],GA,8);q=.08
    for _ in range(n):stack(b,A,B,[(q,.02),(q+.005,.045),(q+.06,.048),(q+.065,.03)],GA);stack(b,A,B,[(q+.055,.045),(q+.072,.098),(q+.086,.102),(q+.092,.07),(q+.085,.03),(q+.14,.022)],PO,20);q+=.14
    stack(b,A,B,[(q,.012),(q+.05,.012)],GA,8);return A+d*(q+.05)
def mast(land,t,s,sd,wire,mess,near,no,ease,out,pull,ink,H=8.0):
    """pull: +1 when the arm reaches back from beyond the wire, -1 when it reaches out from the mast side. One mast with its bracket in (along, towards the track, up) from the mast's axis at rail level; returns the feeder clamps."""
    a=float(t.w.yaw(s));T=np.array([math.cos(a),math.sin(a),0]);N=np.array([-math.sin(a),math.cos(a),0]);P=np.array([*t.fwd(s,sd*out),0.]);E=-sd*N;zg=float(land(s,sd*out))
    u=lambda q:float((q-P)@E);uw,zw,um,zm=u(wire),wire[2],u(mess),mess[2];b,f=Bag(),Bag();R=lambda z:.128+(H-z)*.0062;box=lambda c,s_,m,R=None:_box(f,c,s_,m,R)
    # mast, bands, tape, plate, earth wire
    zs=np.linspace(zg-1.2,H,14);b.add(*tube([(0,0,z) for z in zs],[R(z) for z in zs],28),CO);b.add(*tube([(0,0,H-.001),(0,0,H+.012),(0,0,H+.02)],[R(H),R(H)*.9,.001],28),CO)
    ring=lambda z,h,m,g=.006:b.add(*tube([(0,0,z-h/2),(0,0,z-h/2+.001),(0,0,z+h/2-.001),(0,0,z+h/2)],[R(z)-.01,R(z)+g,R(z)+g,R(z)-.01],28),m)
    zt=zm-.05;zl=zt-.86;ring(3.95,.12,OR,.003)
    for z in(zt,zl,1.55,2.75):
        ring(z,.055,GA)
        for q in(-1,1):box((q*(R(z)+.03),0,z),(.06,.035,.05),GA)
    for q in(1.95,2.30):ring(q,.018,GA,.004)
    box((R(2.1)+.012,0,2.12),(.006,.15,.30),WH);b.add(*tube([(.06,-R(z)-.012,z) for z in np.linspace(zg,H-.3,8)],[.008]*8,6),DK)
    # cranked bracket: horizontal to the messenger clamp, then down to the steady pipe
    far=.98 if pull>0 else .50;ue=uw+far;zp=zt-.35;A=np.array([0,R(zt)+.06,zt]);b0=np.array([0,A[1]+.44,zt]);uc=um+.20
    for z,y in((zt,R(zt)),(zl,R(zl))):box((0,y+.035,z),(.05,.09,.11),GA);b.add(*tube([(0,y+.055,z-.075),(0,y+.055,z+.075)],[.012,.012],8),GA)
    rod(b,A,b0);b.add(*tube([b0,(0,uc-.06,zt),(0,uc,zt-.008),(0,uc+.06,zt-.03),(0,ue,zp+.045)],[.0303]*5,14),GA)
    C=np.array([0,R(zl)+.06,zl]);D=np.array([0,um-.17,zt-.045]);d=(D-C)/np.linalg.norm(D-C);rod(b,C,D);b.add(*tube([C+d*.44,D],[.0243]*2,12),GA);box(D+(0,0,.03),(.05,.13,.10),GA)
    us=C[1]+(zp-zl)/(D[2]-zl)*(D[1]-C[1]);b.add(*tube([(0,us-.10,zp),(0,ue+.10,zp)],[.0213]*2,12),GA);box((0,us,zp),(.075,.09,.06),GA);box((0,ue-.02,zp+.022),(.06,.07,.09),GA)
    um2=b0[1]+(um-b0[1])*.42;zq=zl+(um2-.05-C[1])/(D[1]-C[1])*(D[2]-zl);b.add(*tube([(0,um2+.05,zt),(0,um2+.02,zt-.05),(0,um2-.05,zq)],[.008]*3,7),GA);b.add(*tube([D+(0,0,-.01),(0,ue-.05,zp+.075)],[.0065]*2,6),GA)
    for q in(-.05,.05):box((q,um,zt+.042),(.035,.085,.055),GA)
    box((0,um,zt+.03),(.15,.055,.02),GA)
    # drop fitting and bowed arm, in tension away from the wire
    ud=uw+pull*.80;box((0,ud,zp-.015),(.062,.075,.075),GA);box((0,ud,zp-.13),(.045,.06,.20),AL);z0=zp-.205;k=np.linspace(0,1,12);dz=z0-(zw+.012)
    b.add(*tube(np.stack([0*k,ud-pull*(.80*k),z0-dz*k**2.1+.035*np.sin(k*math.pi)],1),np.interp(k,[0,.9,1],[.0145,.0145,.009]),9),AL);box((0,uw,zw+.016),(.09,.022,.034),CU)
    # feeder arm: steel angle across the mast top, one string over the track side and two outside
    za=H-.17;box((R(za)+.012,-.05,za),(.007,2.12,.075),GA);box((R(za)+.045,-.05,za+.034),(.072,2.12,.007),GA);ring(za,.05,GA);G=[]
    lean=math.radians(38)*ease*sd # strings lean to the inside of the curve
    for y in(.93,-.56,-1.03):G.append(discs(b,(R(za)+.045,y,za+.02),(0,math.sin(lean),-math.cos(lean))));q=G[-1];box(q,(.16,.035,.045),GA)
    if sd>0 and ease>.35:b.add(*tube([(0,-R(5.2),5.2),(0,-3.1,zg)],[.007]*2,6),GA);b.add(*tube([(0,-3.1+.62*(5.2-zg)*.20,zg+(5.2-zg)*.245),(0,-3.1,zg)],[.022]*2,8),YE) # guy on the outside of the curve
    M=np.stack([T,E,(0,0,1)]);out_=[]
    for q in(b,f):q.V=[v@M+P for v in q.V]
    if near:
        c=bpy.data.curves.new('mast number','FONT');c.body=str(no);c.size=.15;c.materials.append(ink);c.align_x='CENTER';c.align_y='CENTER';o=bpy.data.objects.new('mast number',c);p=P+T*(R(2.1)+.017);o.location=(p[0],p[1],2.12);o.rotation_euler=(math.pi/2,0,a+math.pi/2);bpy.context.scene.collection.objects.link(o);out_=[o]
    return b,f,[g@M+P for g in G],out_
def line(land,t,s0,sd,zc,mats,cam,lean=-.12,lo=-420,hi=70,first=1,out=3.05,stag=.20,H=8.0):
    """One track's line. zc: height of the contact wire above the rail plane."""
    w=t.w;S=stations(w,s0,lo,hi);n=len(S);k=w.ease(S);L=np.diff(S);Lm=np.concatenate([L[:1],(L[1:]+L[:-1])/2,L[-1:]])
    y=lean*k+k*Lm**2/(8*w.R)*.5+(1-np.clip(2*k,0,1))*stag*(-1.)**np.arange(n)*sd # curve: pulled outwards by half the chord's rise; straight: zigzag
    def at(s,y,z):b=w.bank*w.ease(s);yy,zz=y*np.cos(b)-z*np.sin(b),y*np.sin(b)+z*np.cos(b);X,Y=t.fwd(s,yy);return np.stack([X,Y,zz],-1)
    C=at(S,y,np.full(n,zc));M=at(S,np.where(k>.05,y,.35*y),np.full(n,zc));M[:,2]=C[:,2]+.96;a,f,g=Bag(),Bag(),[]
    F=[] # the arm always pulls: outwards in a curve, along the zigzag on the straight
    for i,s in enumerate(S):
        o_=out+(.30 if sd<0 else .05)*k[i];b1,f1,G,_=mast(land,t,s,sd,C[i],M[i],math.hypot(*(C[i][:2]-cam[:2]))<160,first+n-i,k[i],o_,-sd if k[i]>.05 else math.copysign(1,-sd*y[i]),mats[DK],H);F.append(G)
        for A,B in((a,b1),(f,f1)):
            off=A.n
            for v,q,m in zip(B.V,B.Q,B.M):A.V.append(v);A.Q.append(q+off);A.M.append(m)
            A.n+=B.n
    b=Bag()
    for i in range(n-1):
        q=np.linspace(0,1,21)[:,None];sg=.42*(L[i]/50)**2;m=M[i]+(M[i+1]-M[i])*q;m[:,2]-=sg*4*(q*(1-q))[:,0];b.add(*tube(m,[.0070]*21,6),GA);b.add(*tube(C[i]+(C[i+1]-C[i])*q,[.0068]*21,6),CU)
        nh=int(round(L[i]/5));
        for j in range(nh):
            r=(j+.5)/nh;c=C[i]+(C[i+1]-C[i])*r;h=M[i]+(M[i+1]-M[i])*r;h[2]-=sg*4*r*(1-r);b.add(*tube([c,h+(0,0,.012)],[.0032]*2,5),GA);d=(C[i+1]-C[i])/L[i]
            b.add(*tube([h-d*.03,h+d*.03],[.014]*2,7),DK);b.add(*tube([c-d*.02+(0,0,.012),c+d*.02+(0,0,.012)],[.011]*2,6),CU)
        for p0,p1 in zip(F[i],F[i+1]):p=p0+(p1-p0)*q;p[:,2]-=.62*(L[i]/50)**2*4*(q*(1-q))[:,0];b.add(*tube(p,[.0125]*21,7),DK)
    for nm,B,sm in(('catenary masts',a,True),('catenary fittings',f,False),('catenary wires',b,True)):o=bpy.data.objects.new(nm,B.mesh(nm,mats,sm));bpy.context.scene.collection.objects.link(o)
    return S,C
