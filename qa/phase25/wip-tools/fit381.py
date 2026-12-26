import sys,json;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
from glyf import *
R=.8;out={};tiles=[]
def go(name,make,q0,box):
    q,a,b=fit(name,make,q0,box);out[name]=q.tolist();tiles.append((a,b))
zero=lambda q:soft(pen(np.vstack([ring(*q[:4],q[4]),ring(*q[:4],q[4])[:2]]),q[5],q[6]),0)
go('0a',zero,[293,23.5,15.5,15.8,2.1,8.5,6.3],(268,318));go('0b',zero,[386,23,15.5,15.8,2.1,8.5,6.3],(361,412))
one=lambda q:soft(pen(np.array([[q[0],q[1]],[q[0],q[2]]]),q[3],q[3]),R)
go('1a',one,[203,5,42,8.5],(193,212));go('1b',one,[256,5,42.5,8.5],(246,266))
hy=lambda q:soft(pen(np.array([[q[0],q[1]],[q[2],q[1]]]),q[3],q[3]),.5)
go('-',hy,[219.5,24,238.5,4.5],(214,244))
# 3: end, upper bowl, waist, lower bowl, end; short bar into the waist
def three(q):
    x=q[0];p=[q[1],q[2], q[3],q[4],q[5],q[6], q[7],q[6], q[8],q[6],q[9],q[10], q[9],q[11], q[9],q[12],q[13],q[14],q[15],q[14]]
    a=path(np.array(p).reshape(-1,2)+[x,0]);w=q[15];y=q[14]
    b=path(np.array([w,y,q[16],y,q[17],q[18],q[17],q[19], q[17],q[20],q[21],q[22],q[23],q[22], q[24],q[22],q[25],q[26],q[27],q[28]]).reshape(-1,2)+[x,0])
    bar=np.array([[x+q[29],y],[x+w+1,y]]);tv,th=q[30],q[31]
    return soft([pen(a,tv,th),pen(b,tv,th),pen(bar,th,th)],R)
t0=[120,-16.5,13.2,-12,9.5,-7,8.2,-1.5,6,12.5,11.5,15,18.5,9,22,4,11,15.5,26,31,36.5,11,39.3,1,-7,-13,37,-17,32.5,-.5,8,6.3]
go('3a',three,t0,(96,143));t1=list(t0);t1[0]=340;go('3b',three,t1,(316,362))
# 8: two rings
eight=lambda q:soft([pen(np.vstack([ring(q[0],q[1],q[2],q[3],q[4]),ring(q[0],q[1],q[2],q[3],q[4])[:2]]),q[9],q[10]),pen(np.vstack([ring(q[0]+q[11],q[5],q[6],q[7],q[8]),ring(q[0]+q[11],q[5],q[6],q[7],q[8])[:2]]),q[9],q[10])],0)
go('8',eight,[167,15,12.5,7.5,2.2,31,15.5,8.5,2.2,8,6,0],(144,191))
def mo(q):
    t=q[-1];return soft([pen(np.array([[q[0],q[1]],[q[2],q[1]]]),q[-2],q[-2]),pen(np.array([[q[3],q[4]],[q[5],q[6]]]),t,t),pen(path([q[7],q[1],q[7],q[8],q[7],q[8],q[7]+q[9],q[10], q[7]+q[9],q[11],q[12],q[13],q[14],q[13], q[15],q[13],q[16],q[17],q[18],q[19]]),q[20],q[-1])],R)
go('mo',mo,[12.5,14.3,36,5,26.7,44,23.8,22,20,.5,27,33,26,35.5,31,36,39,34.5,41.5,32.8,7.5,6.5,5.8],(0,50))
ha=lambda q:soft([pen(path([q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7]]),q[8],q[8]),pen(path([q[9],q[10],q[11],q[12],q[13],q[14],q[15],q[16]]),q[17],q[17])],R*1.4)
go('ha',ha,[62.5,14.5,62.5,21,59,28,55,33,7.5,80,15.5,83,20,86,26,89.5,33,7.5],(49,98))
json.dump(out,open(S+'refs/w/g381.json','w'))
W=sum(a.shape[1] for a,b in tiles[:6])+30;k=6
row=lambda T:np.concatenate([np.concatenate([a,b,abs(a-b)*2],0) for a,b in T],1)
A,B=row(tiles[:5]),row(tiles[5:]);w=max(A.shape[1],B.shape[1]);pad=lambda M:np.pad(M,((0,4),(0,w-M.shape[1])))
o=np.concatenate([pad(A),pad(B)]).clip(0,255).astype('uint8');Image.fromarray(o).resize((o.shape[1]*k,o.shape[0]*k),3).save(S+'shots/x.png')
