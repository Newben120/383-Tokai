"""Canonical letters in units of the height of the figures: centre x=0, foot y=0, head y=1 (y up)."""
import sys,json;sys.path.insert(0,'/tmp/claude-0/s/801663201691/scratchpad/tools')
from glyf import *
G=json.load(open(S+'refs/w/g381.json'));TOP,FOOT=5.12,42.88;U=FOOT-TOP
def norm(g,cx):return affinity.affine_transform(g,[1/U,0,0,-1/U,-cx/U,FOOT/U])
def P3():
    a,b=np.array(G['3a']),np.array(G['3b']);q=(a+b)/2;q[0]=0;return q
def three_line():
    q=P3();x=0
    p=[q[1],q[2], q[3],q[4],q[5],q[6], q[7],q[6], q[8],q[6],q[9],q[10], q[9],q[11], q[9],q[12],q[13],q[14],q[15],q[14]]
    b=[q[15],q[14],q[16],q[14],q[17],q[18],q[17],q[19], q[17],q[20],q[21],q[22],q[23],q[22], q[24],q[22],q[25],q[26],q[27],q[28]]
    return path(p),path(b),np.array([[q[29],q[14]],[q[15]+1,q[14]]])
TV,TH=8.6,6.05
def make(ch,sv=1.,sh=1.,r=.9):
    tv,th=TV*sv,TH*sh;M=(TOP+FOOT)/2
    if ch=='0':
        c=ring(0,M,19.8-TV/2,U/2-TH/2,2.08);return norm(soft(pen(np.vstack([c,c[:2]]),tv,th),0),0)
    if ch=='1':return norm(soft(pen(np.array([[0,TOP],[0,FOOT]]),tv*.97,tv*.97),r),0)
    if ch=='3':
        a,b,c=three_line();l,h=-19.8,19.8
        g=soft([pen(a,tv,th),pen(b,tv,th),pen(c,th*1.05,th*1.05)],r);x0,y0,x1,y1=g.bounds;g=affinity.translate(g,-(x0+x1)/2,TOP-y0);return norm(affinity.scale(g,1,U/(y1-y0),origin=(0,TOP)),0)
    if ch=='8':
        q=G['8'];g=[]
        for cy,rx,ry,n in ((q[1],q[2],q[3],q[4]),(q[5],q[6],q[7],q[8])):
            c=ring(0,cy,rx,ry,n);g.append(pen(np.vstack([c,c[:2]]),tv,th))
        g=soft(g,0);x0,y0,x1,y1=g.bounds;g=affinity.translate(g,0,TOP-y0);return norm(affinity.scale(g,1,U/(y1-y0),origin=(0,TOP)),0)
KANA_R=2.0
def kana(ch,sv=1.,q=None):
    """in the pixel frame of the photograph, x from the middle of the letter"""
    t=lambda v:v*sv
    if ch=='モ':
        q=G['mo'];o=24.5;P=lambda a:np.array(a,float).reshape(-1,2)-[o,0]
        return soft([pen(P([13,14.6,36.5,14.6]),t(7),t(7)),pen(P([5,26.4,44,23.8]),t(6.2),t(6.2)),pen(path(P([22.4,14.6,22.4,20,22.4,20,22.7,27, 23,33, 26,35.2,31,35.2, 36,35.2,39,34.6,42,33.2])),t(7.2),t(5.6))],1.8)
    if ch=='ハ':
        P=lambda a:np.array(a,float).reshape(-1,2)-[71.5,0]
        return soft([pen(path(P([63.2,13.8,62.6,21,59.4,28,54.6,34])),t(7.9),t(7.9)),pen(path(P([80.6,14.6,83.4,20,86,26.5,88.6,34])),t(7.9),t(7.9))],3.0)
    if ch=='サ':
        return soft([pen(np.array([[-19.5,19.8],[19.5,19.0]]),t(6.2),t(6.2)),pen(np.array([[-8.5,11.5],[-8.2,27.5]]),t(7),t(7)),pen(path([8.6,10.6,8.8,18,9,28,-4.5,37]),t(7),t(6.4))],1.8)
    if ch=='ク':
        return soft([pen(path([-5.5,10.5,-8,15.5,-12,20.5,-17.5,24.5]),t(7),t(6.4)),pen(path([-9,15.4,0,15.4,10,15.4,14.6,15.4, 13.4,24,6,33,-10,37.8]),t(7),t(6.2))],1.8)
    if ch=='ロ':
        a=Polygon([(-18,12.5),(18,12.5),(16.4,36.8),(-16.4,36.8)]);b=Polygon([(-11,18.4),(11,18.4),(9.9,30.9),(-9.9,30.9)]);return soft(a.buffer(0).difference(b),1.2)
    if ch=='4':
        tv,th=TV*sv,TH*sv
        g=soft([pen(np.array([[7.6,TOP],[7.6,FOOT]]),tv*.97,tv*.97),pen(np.array([[-19.8,33],[19.8,33]]),th*1.04,th*1.04),pen(np.array([[4.2,TOP],[-16.2,33]]),tv*.86,th*1.12)],.9)
        return g.intersection(Polygon([(-20,TOP),(20,TOP),(20,FOOT),(-20,FOOT)]))
def glyph(ch,st=1.):
    if ch in '0138':return make(ch,st,st)
    return norm(kana(ch,st),0)
