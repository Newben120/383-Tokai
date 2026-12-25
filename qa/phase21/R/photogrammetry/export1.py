from face2_fit import *
v=np.array(json.load(open('fit2.json'))['v']);m=Mod(v);C=json.load(open('cams1c.json'))
for k in K:
    p=cam(v,k);M=Ro.from_rotvec(p[3:6]).as_matrix()@R0[k];C[k].update(no=1,eye=p[:3].tolist(),right=M[0].tolist(),down=M[1].tolist(),ahead=M[2].tolist(),f=float(np.exp(p[6])),vfov=float(np.degrees(2*np.arctan(C[k]['size'][1]/2/np.exp(p[6])))))
json.dump(C,open('cams1f.json','w'))
f=lambda a,b:'['+','.join('[%g,%g]'%(round(x,3),round(y,3)) for x,y in zip(a,b))+']'
print('X',f(YX,v[IX['X']]));print('M',f(YM,v[IX['M']]));print('N',f(YM,v[IX['N']]));print('R',f(YR0,np.r_[J,v[IX['R']]]));print('W',f(YW,np.r_[1.376,v[IX['W']],0]))
for n in LN:print(n,f(XL,np.r_[L0[n][0],v[IX[n]]]))
print('P',f(YP,v[IX['P']]))
t=np.array([[.3,1.2],[1.0,2.0],[1.2,2.6],[.8,2.9],[1.1,3.0]]);print([(a,b,float(m.planX(np.array(a),np.array(b)).round(4))) for a,b in t])
