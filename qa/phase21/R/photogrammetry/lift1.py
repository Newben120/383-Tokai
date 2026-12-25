"""Intersect image points with the fitted skin: mm coordinates (x, y, s) with s>0 to the viewer's right."""
from face2_fit import *
C=json.load(open('cams1f.json'));M_=Mod(np.array(json.load(open('fit2.json'))['v']))
def inside(P):
    x,y,z=P[...,0],np.clip(P[...,1],.62,TOP-1e-4),np.abs(P[...,2]);e=eta(y);R=M_.R(e);X=M_.X(e);W=M_.half(y)
    return np.clip((x-R)/(X-R),0,None)**M_.N(e)+(z/np.maximum(W,1e-4))**M_.M(e)<1
def lift(k,uv,raw=False):
    c=C[k];uv=np.array(uv,float)
    if raw:uv=und(k,uv)[0]
    e=np.array(c['eye']);d=np.array([c['right'],c['down'],c['ahead']]).T@np.r_[(uv-c['c'])/c['f'],1];d/=np.linalg.norm(d);D=np.linalg.norm(e-[9.6,2,0]);t=np.linspace(max(.5,D-4),D+4,2500);I=inside(e+t[:,None]*d)
    if not I.any():return np.full(3,np.nan)
    j=I.argmax();a,b=t[max(j-1,0)],t[j]
    for _ in range(25):
        q=(a+b)/2
        if inside(e+q*d):b=q
        else:a=q
    p=e+b*d;return np.array([p[0],p[1],-p[2]])
def show(n,L):
    print(n)
    for k,pts,*r in L:print('  %-3s'%k,'  '.join('(%.3f %.3f %+.3f)'%tuple(lift(k,p,bool(r))) for p in pts))
if __name__=='__main__':
    show('side pane foot x y s',[('a8',[(550.4,868.9),(624.4,867.4),(698.5,887.4),(772.6,917),(846.7,946.7),(920.7,976.3),(994.8,1002.2)]),('s7',[(561.7,785.8),(528.3,799.2),(486.7,815.8),(445,831.7),(403.3,847.1),(361.7,861.7)],1),('s2',[(793.3,740),(733.3,756.7),(666.7,775.3),(600,796.7),(500,830),(400,856.7),(360,866.7)])])
    show('screen lower edge',[('a8',[(1035.6,848.9),(1300,842),(1561,835.6)]),('a7',[(1250.8,677.9),(1490,677.9),(1719,677.9)]),('h9',[(937.5,731.8),(1118,731.8),(1296,731.8)])])
    show('panel joint',[('a8',[(1017,883.7),(1587,876.3)]),('a7',[(1255,702),(1490,702),(1720,702)]),('h9',[(941,751),(1118,751),(1294.6,751)])])
    show('fascia foot',[('a8',[(1113,1023),(1217,1030),(1402,1029.6),(1602,1009.6)]),('a7',[(1271.7,786.3),(1371.7,792.5),(1496.7,791),(1621.7,787.5),(1721.7,777.9)]),('h9',[(957,817.5),(1025,820.7),(1100,821.8),(1175,820.7),(1250,817.5),(1293,812.9)])])
    show('sign window TL TR BR BL',[('a7',[(1440.4,732),(1557,733.3),(1561.3,780),(1446.7,780)]),('h9',[(1074.3,773.6),(1162.5,772.9),(1166.8,809.3),(1076.8,810)]),('a5',[(1533,747),(1637,738),(1652,783),(1545,787)]),('a9',[(1088,818),(1295,783),(1335,898),(1145,942)],1)])
    show('hatch TL TR BR BL',[('a7',[(1382,841),(1628,840.5),(1614.6,928.8),(1368.8,928.8)]),('h9',[(1028,856),(1218.5,854.5),(1216,926.4),(1026.8,928.9)]),('a5',[(1503,853),(1721.5,845),(1696.4,938.8),(1458,949)]),('a8',[(1293,1107),(1565,1096)])])
    show('locks L R',[(k,[OBS[k]['pts']['lockL'],OBS[k]['pts']['lockR']],1) for k in('a5','a9','a7','h9','a8','s7')])
    show('pivots L R nozzle',[(k,[OBS[k]['pts'][n] for n in('pivL','pivR','nozzle') if n in OBS[k]['pts']],1) for k in('a5','a9','a7','h9','a8','s7')])
    show('lamps headL tailL headR tailR',[(k,[OBS[k]['pts'][n] for n in('headL','tailL','headR','tailR') if n in OBS[k]['pts']],1) for k in('a5','a9','a7','h9','a8','s7')])
    for k,g in UPL.items():show('upper '+k,[(k,g['L']),(k,g['R'])])
    show('screen top / pane top',[('h9',[(937,562.5),(1118,561),(1285,560)]),('a7',[(1246,467),(1490,461),(1650,463)]),('a5',[(1085,478),(1205,469.5)])])
    show('windscreen inner side edge',[('h9',[(937,565),(937,650),(938,731),(1281.5,561),(1294.6,620),(1296,731)]),('a7',[(1241,470),(1243,560),(1250.8,677)])])
