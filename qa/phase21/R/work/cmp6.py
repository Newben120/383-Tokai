"""photo with model edges | photo | model.  cmp6.py dir name photo x0,y0,x1,y1"""
import sys,cv2,numpy as np
P='/tmp/claude-0/s/271313613283/scratchpad/';d,k,n,b=sys.argv[1:5];x0,y0,x1,y1=map(int,b.split(','))
m=cv2.imread(P+d+'/%s.png'%k);p=cv2.resize(cv2.imread(P+'refs/img/%s.jpg'%n)[y0:y1,x0:x1],(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC)
e=cv2.Canny(cv2.GaussianBlur(m,(5,5),0),24,60);o=p.copy();o[e>0]=(255,255,0);cv2.imwrite(P+d+'/ov-%s.png'%k,np.hstack([o,m]));cv2.imwrite(P+d+'/pm-%s.png'%k,np.hstack([p,m]))
