import numpy as np,sys
from scipy.optimize import least_squares
k=1860/290
P=[((980,1785),(1.332,3.36,-.905)),((990,1690),(1.332,3.612,-.905)),((1110,1685),(.885,3.526,-.905)),((1185,1655),(.555,3.526,-.905)),((1117,1737),(.885,3.414,-.905)),((1187,1712),(.555,3.414,-.905)),((1445,1560),(-.555,3.526,-.905)),((1517,1532),(-.885,3.526,-.905)),((1452,1612),(-.555,3.414,-.905)),((1520,1585),(-.885,3.414,-.905)),((1612,1465),(-1.332,3.612,-.905)),((1618,1565),(-1.332,3.36,-.905)),((105,1785),(2.32,3.37,.63)),((610,1850),(2.29,3.37,-.63))]
px=np.array([[a/k+940,(b-1090)/k+320] for (a,b),_ in P]);X=np.array([q for _,q in P])
def proj(p,X):
    ex,ey,ez,yaw,pit,rol,f=p
    fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-np.cos(yaw)*np.cos(pit)])*np.array([1,1,-1]);r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,fw);r,u=r*np.cos(rol)+u*np.sin(rol),u*np.cos(rol)-r*np.sin(rol)
    q=X-[ex,ey,ez];d=q@fw;return np.stack([960+f*(q@r)/d,636.5-f*(q@u)/d],1),(fw,r,u)
best=None
for ex in (20,40,60):
  for ey in (12,20,30):
    for f in (2500,5000,9000):
      p0=[ex,ey,-ex*.5,-1.1,-.3,0,f]
      try:r=least_squares(lambda p:np.concatenate([(proj(p,X)[0]-px).ravel()*np.repeat([1]*12+[.4,.4],2),[p[5]*5]]),p0,x_scale=[10,5,10,.3,.2,.1,3000],max_nfev=400)
      except Exception:continue
      if best is None or r.cost<best.cost:best=r
p=best.x
if __name__=='__main__':
    print(best.cost,p.round(3));print((proj(p,X)[0]-px).round(1).tolist())
def inv(a,b,ax,val):
    U,V=a/k+940,(b-1090)/k+320;_,(fw,r,u)=proj(p,X);d=fw*p[6]+r*(U-960)-u*(V-636.5);o=p[:3];t=(val-o[ax])/d[ax];return (o+t*d).round(3)
if __name__=='__main__':
    for n,a,b in [('lid front L',250,1620),('lid front R',560,1682),('groove far a',230,1597),('groove far b',430,1560),('groove near a',665,1665),('groove near b',890,1600),('bar L',475,1545),('bar R',930,1595),('bar2 L',440,1580),('bar2 R',850,1612),('top edge near seam',970,1660),('grey strip start',930,1625),('panel line1 L',710,1480),('panel line1 R',1115,1535),('line2 L',950,1435),('line2 R',1330,1480),('far bar L',940,1345),('far bar R',1500,1395),('far bar3',1250,1380),('far groove a',1500,1390),('far groove b',1615,1350),('far end top',1660,1350),('near front top corner',610,1770),('far front top corner',150,1640),('lamp blob',1040,1570)]:
        print(n,inv(a,b,1,3.735))
