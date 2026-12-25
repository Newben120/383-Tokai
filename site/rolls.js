/** A4 exhibit. User-supplied catalogue, not a claim all prints were installed
 * on A4 simultaneously. Keep holes and duplicate しなの frames, 1-based.
 * The attachment informs the inventory only. No reproductions of the image. */
function program(s) {
 return Object.freeze([null,...s.split('|').map((line,i)=>{
  const [service,destination='']=line.split(':');
  return Object.freeze({no:i+1,service,destination,label:line.replace(':','　')||'記載なし',unknown:!line});
 })]);
}
export const FRONT=program('回送|試運転|臨時|団体|しなの|しなの|しなの|ホームライナー|ちくま|シュプール|シュプールつがいけ|シュプール栂池八方|つがいけ||セントラルライナー||||');
export const SIDE=program('回送|試運転|臨時|団体||しなの:大阪|しなの:名古屋|しなの:長野|しなの:松本|ちくま:大阪|しなの:白馬|しなの:妙高高原|しなの:南小谷|ホームライナー|ちくま:長野|シュプール|シュプールつがいけ|シュプール栂池八方|つがいけ:名古屋|つがいけ:信濃森上||しなの:木曽福島|||セントラルライナー:名古屋|セントラルライナー:中津川||||');
