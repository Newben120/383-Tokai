from fit383 import *
P=json.load(open(S+'refs/w/pos383.json'));N={c:n for c,n,_ in PH}
for c,(s,q) in P.items():
    im=np.asarray(Image.open(S+f'refs/t/{N[c]}.jpg').convert('L')).astype(float);x0,y0=q[:2];ys=np.arange(1.03,1.36,.002);acc=np.zeros(len(ys))
    from scipy.ndimage import map_coordinates
    for dx in np.linspace(.75,1.6,60)*s:
        uv=np.array([pr(c,(x0+dx,y,s*zf(y))) for y in ys]);acc+=map_coordinates(im,[uv[:,1]-.5,uv[:,0]-.5],order=1)
    acc/=60;t=np.polyfit(ys,acc,2);d=acc-np.polyval(t,ys)
    def ext(lo,hi):
        k=(ys>lo)&(ys<hi);i=np.argmax(abs(d[k]));return ys[k][i],d[k][i]
    a,b=ext(1.06,1.16),ext(1.24,1.34);print(c,N[c],'ribs',np.round([a[0],b[0]],3),np.round([a[1],b[1]],1),'number y',round(y0,4),'-> between',round(1.1175+(y0-a[0])/(b[0]-a[0])*.1825,4),'H corr',round(q[2]*.1825/(b[0]-a[0]),4),'x',round(x0,3))
