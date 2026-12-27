// Snow thrown and drawn up by the train: tens of millions of tracer grains in a kinematic wake
// (ballistic burst -> drag -> train wind + multi-scale curl turbulence -> settling), splatted to density grids.
// usage: plume2 seed nMillion out   axes: s = metres behind the nose, y lateral, z up
#include <cstdio>
#include <cstdint>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
#include <omp.h>
using namespace std;typedef float F;
struct R{uint64_t s;R(uint64_t a){s=a*0x9E3779B97F4A7C15ull+0x1234567;n();n();}uint64_t n(){s^=s<<13;s^=s>>7;s^=s<<17;return s;}F u(){return (n()>>40)*(1.f/16777216.f);}F g(){F a=0;for(int i=0;i<4;i++)a+=u();return (a-2)*1.732f;}};
static uint32_t hs(int a,int b,int c){uint32_t h=(uint32_t)a*374761393u+(uint32_t)b*668265263u+(uint32_t)c*2147483629u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static F n1(F x,int c){int a=floorf(x);F u=x-a;u=u*u*(3-2*u);return ((hs(a,c,0)&0xffff)*(1-u)+(hs(a+1,c,0)&0xffff)*u)/65535.f;}
static const int K=96;static vector<F> C; // periodic curl noise, unit rms
static void curl(uint64_t seed){vector<F> q(3*K*K*K),t(3*K*K*K);R r(seed);const int P=12;vector<F> l(3*P*P*P);for(auto&x:l)x=r.g();
 #pragma omp parallel for
 for(int i=0;i<K;i++)for(int j=0;j<K;j++)for(int k=0;k<K;k++){F x=i*(F)P/K,y=j*(F)P/K,z=k*(F)P/K;int a=x,b=y,c=z;F u=x-a,v=y-b,w=z-c;auto sm=[](F t){return t*t*t*(t*(t*6-15)+10);};u=sm(u);v=sm(v);w=sm(w);for(int m=0;m<3;m++){F s=0;for(int e=0;e<8;e++){int I=(a+(e&1))%P,J=(b+(e>>1&1))%P,Q=(c+(e>>2))%P;s+=((e&1)?u:1-u)*((e>>1&1)?v:1-v)*((e>>2)?w:1-w)*l[3*((I*P+J)*P+Q)+m];}q[3*((i*K+j)*K+k)+m]=s;}}
 auto I=[&](int i,int j,int k,int m){return q[3*((((i+K)%K)*K+(j+K)%K)*K+(k+K)%K)+m];};double e=0;C.assign(3*K*K*K,0);
 for(int i=0;i<K;i++)for(int j=0;j<K;j++)for(int k=0;k<K;k++){F*o=&C[3*((i*K+j)*K+k)];o[0]=I(i,j+1,k,2)-I(i,j-1,k,2)-I(i,j,k+1,1)+I(i,j,k-1,1);o[1]=I(i,j,k+1,0)-I(i,j,k-1,0)-I(i+1,j,k,2)+I(i-1,j,k,2);o[2]=I(i+1,j,k,1)-I(i-1,j,k,1)-I(i,j+1,k,0)+I(i,j-1,k,0);e+=o[0]*o[0]+o[1]*o[1]+o[2]*o[2];}
 F s=1/sqrtf(e/(3.0*K*K*K));for(auto&x:C)x*=s;}
static inline void cs(F x,F y,F z,F*o){x-=floorf(x);y-=floorf(y);z-=floorf(z);x*=K;y*=K;z*=K;int i=x,j=y,k=z;F a=x-i,b=y-j,c=z-k;i%=K;j%=K;k%=K;int I=(i+1)%K,J=(j+1)%K,Q=(k+1)%K;o[0]=o[1]=o[2]=0;
 for(int e=0;e<8;e++){F w=((e&1)?a:1-a)*((e&2)?b:1-b)*((e&4)?c:1-c);const F*p=&C[3*((((e&1)?I:i)*K+((e&2)?J:j))*K+((e&4)?Q:k))];o[0]+=w*p[0];o[1]+=w*p[1];o[2]+=w*p[2];}}
struct G{F h,s0;int nx,ny,nz;vector<F> d;void init(F H,F a,F b,F yw,F zt){h=H;s0=a;nx=(b-a)/H;ny=2*(int)(yw/H);nz=zt/H;d.assign((size_t)nx*ny*nz,0);}
 void add(F s,F y,F z,F m){F a=(s-s0)/h-.5f,b=y/h+ny/2-.5f,c=z/h-.5f;int i=floorf(a),j=floorf(b),k=floorf(c);if(i<0||j<0||i>=nx-1||j>=ny-1||k>=nz-1)return;if(k<0){k=0;c=0;}a-=i;b-=j;c-=k;m/=h*h*h;for(int e=0;e<8;e++){F w=((e&1)?a:1-a)*((e&2)?b:1-b)*((e&4)?c:1-c)*m;
   F&q=d[((size_t)(i+(e&1))*ny+j+(e>>1&1))*nz+k+(e>>2)];
   #pragma omp atomic
   q+=w;}}
 void save(const char*f){FILE*o=fopen(f,"wb");int hd[3]={nx,ny,nz};F fl[2]={h,s0};fwrite(hd,4,3,o);fwrite(fl,4,2,o);fwrite(d.data(),4,d.size(),o);fclose(o);}};
static F bank(F y){F t=min(1.f,max(0.f,(fabsf(y)-1.9f)/1.6f));return .52f*t*t*(3-2*t);}
static const F LN[6]={22.215,21.3,21.3,21.3,21.3,21.45},U=31.f,WIND=1.3f,LEN=128.9f;
static F halfw(F s){if(s<0||s>LEN)return 0;F n=min(1.f,s/3.f);return 1.45f*sqrtf(max(0.f,1-powf(1-n,2.4f)));}
int main(int c,char**a){int seed=atoi(a[1]);F M=atof(a[2]);const char*out=a[3];curl(seed*77+5);
 G near_,far_;near_.init(.055f,-1.5f,30.f,8.f,6.2f);far_.init(.12f,24.f,170.f,10.f,8.f);
 long N=(long)(M*1e6);const int BL=65536;vector<vector<F>> chunk(omp_get_max_threads());double T0=omp_get_wtime();
 #pragma omp parallel for schedule(dynamic,4)
 for(long b=0;b<N/BL;b++){R r(b*7919+seed*1000003ull);auto&ck=chunk[omp_get_thread_num()];for(int q=0;q<BL;q++){
  F pick=r.u();bool bow=pick<.46f;int sd=r.u()<.5f?-1:1;F s,y,z,vs,vy,vz,tau,age;F cls=r.u();bool big=cls<.0040f; // grains kept as solid lumps
  // time since this grain left the ground, spread so that s covers the train and the wake
  F D=165.f;F xg=r.u()*D; // where on the ground (metres behind the nose now)
  if(!big&&r.u()<.42f)xg=r.u()*34.f; // more tracers where the camera looks
  F wt=(xg<34.f)?1.f/(1+.42f*(D/34-1)):1.f/(1-.42f);wt*=(big?0:1);
  F g=xg+seed*13.7f;
  if(bow){F s0=r.u()*r.u()*2.3f;age=(xg-s0)/U;if(age<0)continue;
    // bursts: the apron meets the drifts in gulps
    F B=.30f*n1(g*.22f,11+sd)+.34f*n1(g*.62f,21+sd)+.36f*n1(g*1.9f,31+sd);B=max(0.f,(B-.17f)/.56f);if(r.u()>.10f+1.1f*B*B)continue;
    F fine=n1(g*5.5f,41+sd),el=n1(g*1.1f,51+sd);F sp=(4.6f+14.5f*B)*(.35f+.65f*powf(r.u(),.6f))*(.75f+.5f*fine);F ang=(.30f+.62f*el)*(.55f+.75f*r.u()); // elevation of the sheet
    y=sd*(halfw(s0+.05f)*.93f+.04f+.10f*r.u());z=.06f+.34f*r.u();vy=sd*sp*cosf(ang);vz=sp*sinf(ang)*1.35f;vs=-U*(.16f+.30f*r.u());tau=big?.5f+.7f*r.u():.17f+.36f*r.u()*r.u();
    wt*=1.f;s=s0;
  }else{ // wheels and underfloor blast, anywhere under the train
    F s0=2.6f+r.u()*(LEN-2.6f);if(s0>xg)s0=2.6f+r.u()*max(0.f,min(xg,LEN)-2.6f);if(xg<2.6f)continue;age=(xg-s0)/U;if(age<0)continue;
    F e=0;int cc=0;for(;cc<5;cc++){if(s0<e+LN[cc])break;e+=LN[cc];}F wq=fabsf(fabsf(s0-e-LN[cc]*.5f)-7.2f);F wh=wq<1.6f?1.f:.42f;
    F B=.35f*n1(g*.30f+7,61+sd)+.35f*n1(g*.9f,71+sd)+.30f*n1(g*2.7f,81+sd);B=max(0.f,(B-.22f)/.62f);if(r.u()>wh*(.18f+1.f*B*B))continue;wt*=min(1.f,(min(xg,LEN)-2.6f)/40.f)*2.1f;
    F sp=(1.6f+7.5f*B)*(.3f+.7f*r.u());F ang=.25f+.85f*r.u();y=sd*(.95f+.45f*r.u());z=.05f+.35f*r.u();vy=sd*sp*cosf(ang);vz=sp*sinf(ang)*1.1f;vs=-U*(.10f+.35f*r.u());tau=big?.4f+.6f*r.u():.12f+.25f*r.u();s=s0;
  }
  // march to the present; s grows at U minus the forward drift
  F t=0;F tg=age;F px=0;F fall=big?2.2f:.42f+.25f*r.u();F gx=g; // ground position used for turbulence lookup
  bool dead=false;while(t<tg){F dt=min(.045f,tg-t);t+=dt;F S0=s;F ay=fabsf(y),hw=halfw(s),gap=max(0.f,ay-hw);F blow=expf(-gap/.75f)*((s<LEN)?1.f:max(0.f,1-(s-LEN)/30.f));
   F fw=-U*.30f*blow*(z<3.6f?1:.3f);F grow=min(1.f,.35f+s/26.f);F am=(3.1f*blow*.55f+3.0f*expf(-t*.38f)+.6f)*(.55f+.45f*grow);F q1[3],q2[3],q3[3];F gp=gx+px;
   cs(gp/19.f+.13f,y/19.f+t*.030f,z/19.f,q1);cs(gp/7.6f+.41f,y/7.6f+.3f,z/7.6f+t*.05f,q2);cs(gp/3.1f+.77f,y/3.1f,z/3.1f+t*.09f,q3);
   F as=fw+am*(.55f*q1[0]+.60f*q2[0]+.42f*q3[0]),ayv=WIND+am*(.55f*q1[1]+.60f*q2[1]+.42f*q3[1])+(y>0?1:-1)*.9f*blow,az=am*(.55f*q1[2]+.60f*q2[2]+.42f*q3[2])+2.9f*blow*grow*(z<3.8f?1.f:.35f)+.55f*expf(-t*.4f);
   if(z<.8f)az*=.35f+z*.8f;
   F k=1-expf(-dt/tau);vs+=(as-vs)*k;vy+=(ayv-vy)*k;vz+=(az-fall-vz)*k;if(big)vz-=0*dt;
   F dsx=vs*dt;px+=dsx;s+=(U+vs)*dt;y+=vy*dt;z+=vz*dt; // ground-frame drift + train motion
   hw=halfw(s);if(s<LEN&&z>(s<2.8f?.18f:1.02f)&&z<3.45f&&fabsf(y)<hw+.02f){if(z>3.2f)z=3.46f;else if(s>2.8f&&z<1.3f&&vz>0){z=.55f+.46f*r.u();vz=-.3f;vy+=(y>0?1:-1)*2.5f*r.u();}else{y=(y>0?1:-1)*(hw+.03f+.22f*r.u()*r.u());vy=(y>0?1:-1)*(.4f+2.8f*r.u()*r.u());}}
   F gd=bank(y);if(z<gd){if(big||r.u()<.35f){dead=true;break;}z=gd+.02f*r.u();vz=fabsf(vz)*.35f;}
  }
  if(dead)continue;
  if(big){if(s<60&&ck.size()<4000000){ck.push_back(s);ck.push_back(y);ck.push_back(z);F q=r.u();ck.push_back(.004f+.020f*q*q*q*q);ck.push_back(vs+0);ck.push_back(vy);ck.push_back(vz);}continue;}
  F m=wt/M;if(tau>.3f)m*=1.2f;F wn=min(1.f,max(0.f,(30.f-s-.2f)/5.f));if(wn>=1||r.u()<wn)near_.add(s,y,z,m);else far_.add(s,y,z,m);
 }}
 char f[300];snprintf(f,300,"%s_near.bin",out);near_.save(f);snprintf(f,300,"%s_far.bin",out);far_.save(f);snprintf(f,300,"%s_big.bin",out);FILE*o=fopen(f,"wb");size_t nb=0;for(auto&v:chunk){fwrite(v.data(),4,v.size(),o);nb+=v.size()/7;}fclose(o);
 double mm=0;F mx=0;for(F x:near_.d){mm+=x;mx=max(mx,x);}printf("t %.0f near %d %d %d mean %.4g max %.3g big %zu\n",omp_get_wtime()-T0,near_.nx,near_.ny,near_.nz,mm/near_.d.size(),mx,nb);}
