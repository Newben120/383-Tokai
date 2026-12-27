// Broken winter cumulus lit by the noon sun: ray-marched to an equirect float map (upper hemisphere + a little below).
#include <cstdio>
#include <cstdint>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
using namespace std;typedef float F;
static uint32_t hs(int a,int b,int c){uint32_t h=(uint32_t)a*374761393u+(uint32_t)b*668265263u+(uint32_t)c*2147483629u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static F vn(F x,F y,F z){int a=floorf(x),b=floorf(y),c=floorf(z);F u=x-a,v=y-b,w=z-c;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);w=w*w*w*(w*(w*6-15)+10);F r=0;for(int q=0;q<8;q++){int i=q&1,j=q>>1&1,k=q>>2;r+=(i?u:1-u)*(j?v:1-v)*(k?w:1-w)*(hs(a+i,b+j,c+k)&0xffff)/65535.f;}return r;}
static F fbm(F x,F y,F z,int o){F s=0,a=.5f;for(int i=0;i<o;i++){s+=a*vn(x,y,z);x=x*2.03f+17;y=y*2.01f+5;z=z*2.05f+9;a*=.52f;}return s;}
static F cover=.50f,SEED=0;static const F B=900,T=2600;
static F dens(F x,F y,F z,int o){F h=(z-B)/(T-B);if(h<0||h>1)return 0;F big=fbm(x/5200+SEED,y/5200,.3f,3);F s=fbm(x/1500+SEED,y/1500,z/1100,o);F v=s*.72f+big*.62f-(1.f-cover)-.32f*fabsf(h-.25f);F e=min(1.f,h*7)*min(1.f,(1-h)*2.4f);return max(0.f,v)*e*9.f;}
int main(int c,char**a){int W=atoi(a[1]),HH=W/2;F az=atof(a[2])*M_PI/180,el=atof(a[3])*M_PI/180;cover=atof(a[4]);SEED=atof(a[5]);const char*out=a[6];
 F S[3]={cosf(el)*cosf(az),cosf(el)*sinf(az),sinf(el)};vector<F> im((size_t)W*HH*3);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<HH;j++){F th=((j+.5f)/HH-.5f)*M_PI;for(int i=0;i<W;i++){ // bottom row first; longitude as Blender: u=.5 -> +X? handled by the caller
   F ph=((i+.5f)/W)*2*M_PI-M_PI;F D[3]={cosf(th)*cosf(ph),cosf(th)*sinf(ph),sinf(th)};F e=max(D[2],0.f);F mu=D[0]*S[0]+D[1]*S[1]+D[2]*S[2];
   // clear winter air
   F g=powf(1-e,5.5f);F sky[3]={.115f+.42f*g,.225f+.44f*g,.43f+.34f*g};F gl=.34f*powf(max(mu,0.f),7)+1.3f*powf(max(mu,0.f),60)+5.f*powf(max(mu,0.f),900);sky[0]+=gl*1.f;sky[1]+=gl*.93f;sky[2]+=gl*.80f;
   F tr=1,L[3]={0,0,0};
   if(D[2]>.012f){F t0=B/D[2],t1=T/D[2];int n=56;F dt=(t1-t0)/n;F jit=(hs(i,j,1)&1023)/1023.f;F ps=.62f*(1-.55f*.55f)/powf(1+.55f*.55f-2*.55f*mu,1.5f)*.5f+.38f*.55f+ .30f*powf(max(mu,0.f),14)*2.4f;
    for(int q=0;q<n&&tr>.01f;q++){F t=t0+(q+jit)*dt;F p[3]={D[0]*t,D[1]*t,D[2]*t};F d=dens(p[0],p[1],p[2],5);if(d<=0)continue;F od=0,st=70;for(int m=0;m<6;m++){F r=st*(m+.5f);od+=dens(p[0]+S[0]*r,p[1]+S[1]*r,p[2]+S[2]*r,4)*st;st*=1.45f;}
      F sg=.0042f;F ext=d*sg*min(dt,160.f);F li=expf(-od*sg)*.78f+expf(-od*sg*.22f)*.22f;F h=(p[2]-B)/(T-B);F am=.24f+.34f*h;
      F sc=1-expf(-ext);F f=tr*sc;L[0]+=f*(li*ps*3.5f*1.f+am*.86f);L[1]+=f*(li*ps*3.5f*.95f+am*.95f);L[2]+=f*(li*ps*3.5f*.86f+am*1.10f);tr*=expf(-ext);}
    F far_=1-expf(-t0/26000.f);F hz[3]={.60f+gl*.5f,.68f+gl*.45f,.78f+gl*.35f};for(int k=0;k<3;k++)L[k]=L[k]*(1-far_)+hz[k]*far_*(1-tr);
   }
   F*o=&im[((size_t)j*W+i)*3];F lo=min(1.f,max(0.f,D[2]/.012f));for(int k=0;k<3;k++){F v=sky[k]*tr+L[k];F hz=(k==0?.60f:k==1?.68f:.78f)+gl*(k==0?.5f:k==1?.45f:.35f);o[k]=D[2]<.012f?hz*(1-lo)+(sky[k])*lo:v;if(D[2]<.05f&&D[2]>=.012f){F m=(D[2]-.012f)/.038f;o[k]=o[k]*m+hz*(1-m);}}
  }}
 FILE*f=fopen(out,"wb");fwrite(im.data(),4,im.size(),f);fclose(f);}
