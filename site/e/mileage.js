/**
 * E | distance-indexed preview memory for an anchored inspection stand.
 * A trailing car samples the curvature and cant previously requested at
 * the *same integrated mileage*, not a delay inferred from current speed.
 * No object allocation in advance/read. All values are display approximations.
 */
export function createMileage(span,initialK,initialBank){
  const spacing=.25, count=Math.ceil(span/spacing)+4;
  const curve=new Float64Array(count),bank=new Float64Array(count),time=new Float64Array(count);
  curve[0]=initialK;bank[0]=initialBank;
  let lastS=0,lastT=0,lastK=initialK,lastB=initialBank,bin=0;
  function push(s,t,k,b){
    // v is non-negative (reverse switches exhibition lighting, not mileage).
    // Simulation maximum 130 km/h @ 120 Hz: no more than two new bins/step.
    const next=Math.floor(s/spacing),ds=s-lastS;
    for(let i=bin+1;i<=next;i++){
      const f=Math.max(0,Math.min(1,(i*spacing-lastS)/ds)),j=i%count;
      curve[j]=lastK+(k-lastK)*f;bank[j]=lastB+(b-lastB)*f;time[j]=lastT+(t-lastT)*f;
    }
    // At rest we preserve elapsed time while updating a newly set curvature
    // precisely at the current mileage, so no control message travels down
    // a motionless consist. Lead's current position is sampled separately.
    if(s===next*spacing){
      const j=next%count;curve[j]=k;bank[j]=b;time[j]=t;
    }
    bin=next;lastS=s;lastT=t;lastK=k;lastB=b;
  }
  function read(distanceBehind,pose){
    const s=lastS-distanceBehind;
    if(distanceBehind<=1e-9){pose.pathK=lastK;pose.pathBank=lastB;pose.lagSeconds=0;return;}
    if(s<0){
      pose.pathK=initialK;pose.pathBank=initialBank;pose.lagSeconds=null;return;
    }
    const i=Math.floor(s/spacing),j=i%count,right=(i+1)%count;
    const end=i===bin?lastS:(i+1)*spacing,den=end-i*spacing;
    const f=den>0?Math.min(1,Math.max(0,(s-i*spacing)/den)):0;
    pose.pathK=curve[j]+((i===bin?lastK:curve[right])-curve[j])*f;
    pose.pathBank=bank[j]+((i===bin?lastB:bank[right])-bank[j])*f;
    pose.lagSeconds=Math.max(0,lastT-(time[j]+((i===bin?lastT:time[right])-time[j])*f));
  }
  return {push,read,spacing,count};
}
