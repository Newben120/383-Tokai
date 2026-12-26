import numpy as np
from scipy.optimize import least_squares
P=(7.5948,3.7182);T=(8.0801,3.6431);a,u,c,ph,D=1.0381,1.1063,.1837,2.947,.7404
def link(al):
    K=np.array([P[0]+a*np.cos(al),P[1]+a*np.sin(al)]);d=np.array(T)-K;L=np.hypot(*d);g=np.arctan2(d[1],d[0])+np.arccos((c*c+L*L-D*D)/(2*c*L));b=g-ph
    return K,K+u*np.array([np.cos(b),np.sin(b)])
A=np.linspace(.06,.72,20);R=lambda t:np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]])
def L(v):return np.array([np.hypot(*(link(al)[1]+v[2:4]-link(al)[0]-R(al)@v[:2])) for al in A])
for x0 in ([.03,-.03,-.06,-.05],[.05,.0,-.09,-.04],[-.03,-.04,.0,-.08],[.04,-.04,.05,-.07]):
    r=least_squares(lambda v:np.concatenate([(L(v)-L(v).mean())*60,(np.hypot(v[0],v[1])-.05)[None]*4,(v-x0)*.5]),x0);print(r.x.round(4),'spread mm',round((L(r.x).max()-L(r.x).min())*1000,2),L(r.x).mean().round(4))
